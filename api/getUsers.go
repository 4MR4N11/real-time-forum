package api

import (
	"net/http"

	"forum/config"
	"forum/utils"
)

type User struct {
	ID              int    `json:"id"`
	Username        string `json:"username"`
	LastMessageTime any    `json:"last_message_time,omitempty"`
}

func GetUsersQuery(userId int64) ([]User, error) {
	row, err := config.DB.Query(`SELECT 
    u.id, 
    u.username, 
    (SELECT createdAt 
     FROM messages 
     WHERE (senderId = u.id AND receiverId = ?) OR (senderId = ? AND receiverId = u.id) 
     ORDER BY createdAt DESC 
     LIMIT 1) AS lastMessageTime
FROM users u
WHERE u.id != ?`, userId, userId, userId)
	if err != nil {
		return nil, err
	}
	defer row.Close()
	var users []User
	for row.Next() {
		var user User
		err = row.Scan(&user.ID, &user.Username, &user.LastMessageTime)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	return users, nil
}

func GetUsers(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSON(w, http.StatusUnauthorized, "The HTTP method used in the request is invalid. Please ensure you're using the correct method.", nil)
		return
	}
	sessionId := utils.GetSessionCookie(r)
	session := config.IsAuth(sessionId)
	if session == nil {
		utils.WriteJSON(w, http.StatusUnauthorized, "You don't have the necessary permissions to access this. Please log in or check your access rights.", nil)
		return
	}
	users, err := GetUsersQuery(session.UserId)
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, err.Error(), nil)
		return
	}
	utils.WriteJSON(w, http.StatusOK, "Users retrieved successfully", users)
}
