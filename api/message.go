package api

import (
	"database/sql"
	"net/http"
	"strconv"

	"forum/config"
	"forum/utils"
)

type Msg struct {
	MsgId      int    `json:"msg_id"`
	SenderId   int    `json:"sender_id"`
	ReceiverId int    `json:"receiver_id"`
	Data       string `json:"data"`
	Timestamp  string `json:"timestamp"`
}

func MessageApi(w http.ResponseWriter, r *http.Request) {
	sessionId := utils.GetSessionCookie(r)
	session := config.IsAuth(sessionId)

	if session == nil {
		utils.WriteJSON(w, http.StatusUnauthorized, "Unauthorized", nil)
		return
	}
	senderID, err := strconv.Atoi(r.URL.Query().Get("user_id"))
	if err != nil {
		utils.WriteJSON(w, http.StatusBadRequest, "Invalid user ID", nil)
		return
	}

	var exists bool
	err = config.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE id=?)", senderID).Scan(&exists)
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, "Database error", nil)
		return
	}
	if !exists {
		utils.WriteJSON(w, http.StatusNotFound, "User not found", nil)
		return
	}
	UserId := session.UserId
	// if UserId != int64(senderID) {
	// 	utils.WriteJSON(w, http.StatusUnauthorized, "Unauthorized", nil)
	// 	return
	// }

	messageID := r.URL.Query().Get("msg_id")
	var row *sql.Rows
	if messageID == "" {
		row, err = config.DB.Query(`SELECT * FROM messages WHERE (senderId = ? AND receiverId = ?) 
								  OR (senderId = ? AND receiverId = ?) 
								  ORDER BY id DESC LIMIT 10`, senderID, UserId, UserId, senderID)
	} else {
		row, err = config.DB.Query(`SELECT * FROM messages WHERE ((senderId = ? AND receiverId = ?) 
								  OR (senderId = ? AND receiverId = ?))
								  AND id < ? ORDER BY id DESC LIMIT 10`, senderID, UserId, UserId, senderID, messageID)
	}
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, err.Error(), nil)
		return
	}
	defer row.Close()
	var messages []Msg
	for row.Next() {
		var msg Msg
		err = row.Scan(&msg.MsgId, &msg.SenderId, &msg.ReceiverId, &msg.Data, &msg.Timestamp)
		if err != nil {
			utils.WriteJSON(w, http.StatusInternalServerError, "Database error", nil)
			return
		}
		messages = append(messages, msg)
	}
	utils.WriteJSON(w, http.StatusOK, "Success", messages)
}
