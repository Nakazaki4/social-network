package notifications

import (
	"net/http"
	"social/pkg/utils"
)

func NotifMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ok, err := canMarkNotifAsRead(r)
		if err != nil {
			utils.BadRequest(w, err.Error(), utils.ErrorTypeAlert)
			return
		}
		if !ok {
			utils.ForbiddenError(w, "You don't have permission to mark this notification as read.")
			return
		}
		next(w, r)
	}
}
