package socket

import (
	"fmt"
	"net/http"
	"net/url"
	"social/pkg/utils"

	"github.com/gorilla/websocket"
)

var (
	websocketUpgrader = websocket.Upgrader{
		CheckOrigin:     checkOrigin,
		ReadBufferSize:  1024,
		WriteBufferSize: 1024,
	}
)

func checkOrigin(r *http.Request) bool {
	origin := r.Header.Get("Origin")
	u, err := url.Parse(origin)
	if err != nil {
		return false
	}
	switch u.Hostname() {
	case "localhost":
		return true
	default:
		return false
	}
}

func UpgradeProtocol(w http.ResponseWriter, r *http.Request) {
	var user UserData
	userId := utils.GetUserIdFromContext(r)
	if r.Header.Get("Upgrade") != "websocket" {
		utils.BadRequest(w, "not a websocket upgrade request", "redirect")
		return
	}

	sessionCookie, err := utils.GetUserSession(w, r)
	if err != nil {
		fmt.Println("=-=-=-=-> ", 1)
		utils.BackendErrorTarget(err, "no session")
		utils.Unauthorized(w, "session_token unavialable")
		return
	}

	conn, err := websocketUpgrader.Upgrade(w, r, nil)
	if err != nil {
		fmt.Println("=-=-=-=-> ", 2)
		utils.BackendErrorTarget(err, "upgrade")
		utils.BadRequest(w, "failed to upgrade", "redirect")
		return
	}

	// create the client sturuct
	if user, err = SelectUserData(userId); err != nil {
		fmt.Println("=-=-=-=-> ", 3)
		utils.BackendErrorTarget(err, "enable to get user data")
		utils.IdentifySqlError(w, err)
		return
	}

	c := NewClient(WSManger, conn, userId, sessionCookie, user)
	fmt.Println("go api => client", c)
	c.getClientChats()
	c.updateSentMessages()
	WSManger.add <- c

	go c.readMessages()
	go c.writeMessages()
}
