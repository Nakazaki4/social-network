package media

import (
	"net/http"

	"social/pkg/config"
	"social/pkg/utils"
)

func MediaMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, ok := r.Context().Value(config.USER_ID_KEY).(int64)
		if !ok {
			utils.Unauthorized(w, "Invalid user")
			return
		}

		mediaID := utils.GetWildCardValue(w, r, "media_id")
		if mediaID == -1 {
			return
		}

		if r.Method == http.MethodGet {
			if ok := canGetMedia(userID, mediaID); !ok {
				utils.MethodNotAllowed(w, "You don't have permission to access this media.")
				return
			}
		}
		if r.Method == http.MethodDelete {
			if ok := canDeleteMedia(userID, mediaID); !ok {
				utils.ForbiddenError(w, "You don't have permission to delete this media.")
				return
			}
		}
		next(w, r)
	}
}
