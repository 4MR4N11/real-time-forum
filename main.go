package main

import (
	"fmt"
	"log"
	"net/http"

	"forum/api"
	"forum/config"
	"forum/handlers"
	"forum/utils"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Allow frontend domain (Adjust as needed)
		w.Header().Set("Access-Control-Allow-Origin", "*") // Change "*" if needed

		// Allow credentials (cookies, Authorization header)
		w.Header().Set("Access-Control-Allow-Credentials", "true")

		// Allow all headers
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")

		// Allow common HTTP methods
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")

		// ✅ Handle OPTIONS preflight request
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r) // Continue to next handler
	})
}

func main() {
	if err := utils.InitServices(); err != nil {
		log.Fatal(err)
	}
	if err := utils.InitTables(); err != nil {
		log.Fatal(err)
	}
	defer config.DB.Close()
	mux := http.NewServeMux()
	mux.HandleFunc("/static/", handlers.ServeStatic)
	mux.HandleFunc("/", handlers.IndexHandler)
	mux.HandleFunc("/api/register", api.RegisterApi)
	mux.HandleFunc("/api/post", api.PostApi)
	mux.HandleFunc("/api/posts", api.GetPostsApi)
	mux.HandleFunc("/api/react", api.ReactToPostHandler)
	mux.HandleFunc("/api/add/comment", api.AddComment)
	mux.HandleFunc("/api/like/comment", api.HandleLikeComment)
	mux.HandleFunc("/api/login", api.LoginApi)
	mux.HandleFunc("/api/filter", api.FilterApi)
	mux.HandleFunc("/api/post/{id}", api.GetPostApi)
	mux.HandleFunc("/api/logout", api.LogoutApi)
	mux.HandleFunc("/ws", api.WsEndpoint)
	mux.HandleFunc("/api/msg", api.MessageApi)
	mux.HandleFunc("/api/users", api.GetUsers)

	fmt.Printf("Server running on http://localhost%v", config.ADDRS)
	err := http.ListenAndServe(config.ADDRS, corsMiddleware(mux))
	if err != nil {
		log.Fatal(err)
	}
}
