package handlers

import (
	"net/http"

	"forum/config"
	"forum/models"
)

type IndexStruct struct {
	Posts       []*models.Post
	TotalPages  int
	CurrentPage int
	Query       string
	Option      int
}

func IndexHandler(w http.ResponseWriter, r *http.Request) {
	config.TMPL.RenderError(w, "index.html", "The requested page could not be found", http.StatusNotFound)
}
