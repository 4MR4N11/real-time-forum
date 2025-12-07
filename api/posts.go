package api

import (
	"math"
	"net/http"
	"strconv"

	"forum/config"
	"forum/models"
	"forum/utils"
)

type IndexStruct struct {
	Posts       []*models.Post
	TotalPages  int
	CurrentPage int
	Query       string
	Option      int
}

func GetPostsApi(w http.ResponseWriter, r *http.Request) {
	sessionId := utils.GetSessionCookie(r)
	session := config.IsAuth(sessionId)
	if session == nil {
		utils.WriteJSON(w, http.StatusUnauthorized, "You don't have the necessary permissions to access this. Please log in or check your access rights.", nil)
		return
	}
	pageStr := r.URL.Query().Get("page")
	currPage, err := strconv.Atoi(pageStr)
	if err != nil || currPage < 1 {
		currPage = 1
	}
	limit := config.LIMIT_PER_PAGE
	postRep := models.NewPostRepository()
	posts, err := getPosts(currPage, limit)
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, err.Error(), nil)
		return
	}
	count, err := postRep.Count()
	if err != nil {
		utils.WriteJSON(w, http.StatusInternalServerError, err.Error(), nil)
		return
	}
	page := NewPageStruct("forum", "", nil)
	page.Data = IndexStruct{
		Posts:       posts,
		TotalPages:  int(math.Ceil(float64(count) / config.LIMIT_PER_PAGE)),
		CurrentPage: currPage,
	}
	utils.WriteJSON(w, http.StatusOK, "OK", page)
}

func getPosts(currPage, limit int) ([]*models.Post, error) {
	postRep := models.NewPostRepository()
	tagsRepo := models.NewTagRepository()
	posts, err := postRep.GetPostPerPage(currPage, limit)
	if err != nil {
		return nil, err
	}
	for _, post := range posts {
		tags, err := tagsRepo.GetTagsForPost(post.ID)
		post.Content = post.Content[0:min(len(post.Content), 200)]
		if err != nil {
			return nil, err
		}
		post.Tags = tags
	}
	return posts, nil
}
