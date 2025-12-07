package api

import (
	"encoding/json"
	"log"
	"net/http"
	"strings"
	"sync"
	"time"

	"forum/config"
	"forum/utils"

	"github.com/gorilla/websocket"
)

var NC *ConnectionMap

type Response struct {
	Type string         `json:"type"`
	Data map[string]any `json:"data"`
}

func init() {
	NC = NewConnectionMap()
}

type ConnectionMap struct {
	connections map[int][]*websocket.Conn // Store a slice of connections per user ID
	mu          sync.Mutex
}

func NewConnectionMap() *ConnectionMap {
	return &ConnectionMap{
		connections: make(map[int][]*websocket.Conn),
	}
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func NewResponse(event string, data map[string]any) []byte {
	response := Response{
		Type: event,
		Data: data,
	}
	jsonData, err := json.Marshal(response)
	if err != nil {
		log.Println(err)
		return []byte{}
	}
	return jsonData
}

func (NC *ConnectionMap) SendToConn(conn *websocket.Conn, msg []byte, messagetype int) error {
	if err := conn.WriteMessage(messagetype, msg); err != nil {
		return err
	}
	return nil
}

func (NC *ConnectionMap) AddConnection(userID int, conn *websocket.Conn) {
	Response := NewResponse("online", map[string]any{"id": []int{userID}})

	if _, ok := NC.connections[userID]; !ok {
		for key := range NC.connections {
			NC.BroadcastMessage(key, Response, websocket.TextMessage)
		}
	}
	NC.mu.Lock()
	NC.connections[userID] = append(NC.connections[userID], conn)
	connectedUsersIds := []int{}
	for user := range NC.connections {
		if user != userID {
			connectedUsersIds = append(connectedUsersIds, user)
		}
	}
	NC.mu.Unlock()
	Response = NewResponse("online", map[string]any{"id": connectedUsersIds})
	NC.SendToConn(conn, Response, websocket.TextMessage)
}

func (NC *ConnectionMap) RemoveConnection(userID int, conn *websocket.Conn) {
	Response := NewResponse("offline", map[string]any{"id": userID})
	if _, ok := NC.connections[userID]; ok {
		NC.mu.Lock()
		for i, c := range NC.connections[userID] {
			if c == conn {
				NC.connections[userID] = append(NC.connections[userID][:i], NC.connections[userID][i+1:]...)
				break
			}
		}
		if len(NC.connections[userID]) == 0 {
			delete(NC.connections, userID)
		}
		NC.mu.Unlock()
		if len(NC.connections[userID]) == 0 {
			for key := range NC.connections {
				NC.BroadcastMessage(key, Response, websocket.TextMessage)
			}
		}
	}
}

func (NC *ConnectionMap) GetConnections(userID int) ([]*websocket.Conn, bool) {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	conns, ok := NC.connections[userID]
	return conns, ok
}

func (NC *ConnectionMap) BroadcastToAll(msg []byte, messagetype int) error {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	for _, connections := range NC.connections {
		for _, connection := range connections {
			if err := connection.WriteMessage(messagetype, msg); err != nil {
				return err
			}
		}
	}
	return nil
}

func (NC *ConnectionMap) BroadcastMessage(userID int, msg []byte, messagetype int) error {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	if connections, exists := NC.connections[userID]; exists {
		for _, connection := range connections {
			if err := connection.WriteMessage(messagetype, msg); err != nil {
				return err
			}
		}
	}
	return nil
}

func WsEndpoint(w http.ResponseWriter, r *http.Request) {
	sessionID := ""
	token := r.URL.Query().Get("token")
	if token != "" {
		sessionID = token
	} else {
		sessionID = utils.GetSessionCookie(r)
	}
	session, err := config.SESSION.GetSession(sessionID)
	if err != nil {
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}
	if session == nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		http.Error(w, "Could not upgrade connection", http.StatusInternalServerError)
		return
	}
	defer conn.Close()
	NC.AddConnection(int(session.UserId), conn)
	for {
		messagetype, msg, err := conn.ReadMessage()
		if err != nil {
			log.Println(err)
			break
		}
		var readData Response
		if err := json.Unmarshal(msg, &readData); err != nil {
			log.Println(err)
			continue
		}
		if readData.Type == "typing" {
			readData.Data["typer"] = session.Username
			readData.Data["typerId"] = int(session.UserId)
			typingMessage, _ := json.Marshal(readData)
			receiver_id, ok := readData.Data["receiver"].(float64)
			if !ok {
				log.Println("receiver id not found")
				continue
			}
			if err := NC.BroadcastMessage(int(receiver_id), typingMessage, messagetype); err != nil {
				log.Println(err)
			}
			continue
		} else if readData.Type == "message" {
			sender_id := int(session.UserId)
			receiver_id, ok := readData.Data["receiver"].(float64)
			if !ok {
				log.Println("receiver id invalid")
				continue
			}
			readData.Data["sender"] = session.UserId
			message, ok := readData.Data["message"]
			if !ok {
				log.Println("message not found")
				continue
			}
			if len(strings.TrimSpace(message.(string))) == 0 {
				log.Println("message empty")
				continue
			}
			exists := false
			err = config.DB.QueryRow(`SELECT EXISTS(SELECT 1 FROM users WHERE id = ?)`, receiver_id).Scan(&exists)
			if err != nil {
				log.Println(err)
				continue
			}
			exists = false
			err = config.DB.QueryRow(`SELECT EXISTS(SELECT 1 FROM users WHERE id = ?)`, sender_id).Scan(&exists)
			if err != nil {
				log.Println(err)
				continue
			}

			_, err = config.DB.Exec(`INSERT INTO messages (senderId, receiverId, message) VALUES (?, ?, ?)`, sender_id, receiver_id, readData.Data["message"])
			if err != nil {
				log.Println(err)
				continue
			}
			readData.Data["timestamp"] = time.Now()
			msg, err = json.Marshal(readData)
			if err != nil {
				log.Println(err)
				continue
			}
			NC.BroadcastMessage(int(receiver_id), msg, messagetype)
			NC.BroadcastMessage(sender_id, msg, messagetype)
		}

	}
	NC.RemoveConnection(int(session.UserId), conn)
}

func CloseUserConnections(userID int) {
	if connections, exists := NC.connections[userID]; exists {
		for _, connection := range connections {
			connection.Close()
		}
		delete(NC.connections, userID)
	}
}
