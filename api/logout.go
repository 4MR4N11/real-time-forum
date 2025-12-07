package api

import (
	"net/http"
	"time"

	"forum/config"
	"forum/utils"
)

type LogoutResponse struct {
	Token string `json:"token"`
}

func deleteCookie(w http.ResponseWriter) {
	cookie := http.Cookie{
		Name:     "session",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		Expires:  time.Now().Add(-1 * time.Hour),
		HttpOnly: true,
	}
	http.SetCookie(w, &cookie)
}

func LogoutApi(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSON(w, http.StatusUnauthorized, "The HTTP method used in the request is invalid. Please ensure you're using the correct method.", nil)
		return
	}
	var token LogoutResponse
	if err := utils.ReadJSON(r, &token); err != nil {
		utils.WriteJSON(w, http.StatusBadRequest, "Invalid JSON format.", nil)
		return
	}

	session, err := config.SESSION.GetSession(token.Token)
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, "Session error", nil)
		return
	}
	if session != nil {
		CloseUserConnections(int(session.UserId))
	}
	// sessionId := utils.GetSessionCookie(r)
	config.SESSION.DeleteSession(token.Token)
	// deleteCookie(w)
	utils.WriteJSON(w, http.StatusOK, "You have successfully logged out.", nil)
}
