package nativeapi

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/deluan/rest"
	"github.com/go-chi/chi/v5"
	"github.com/navidrome/navidrome/log"
	"github.com/navidrome/navidrome/model"
	"github.com/navidrome/navidrome/model/request"
	"github.com/navidrome/navidrome/server"
)

const (
	maxSkipBody        = 1 << 10
	maxSkipShorterThan = 600
)

// skipSettings are the songs a user never wants to hear unless picked by hand.
type skipSettings struct {
	ShorterThan int  `json:"shorterThan"` // Seconds, 0 is off
	HideOneStar bool `json:"hideOneStar"`
}

func (api *Router) addSkipRoute(r chi.Router) {
	r.Get("/skip", getSkipSettings(api.ds))
	r.Put("/skip", saveSkipSettings(api.ds))
	r.With(server.URLParamsMiddleware).Put("/song/{id}/hidden", setSongHidden(api.ds))
}

func skipError(w http.ResponseWriter, r *http.Request, msg string, err error) {
	log.Error(r.Context(), msg, err)
	http.Error(w, msg, http.StatusInternalServerError)
}

func getSkipSettings(ds model.DataStore) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()
		user, _ := request.UserFrom(ctx)
		seconds, err := ds.UserProps().DefaultGet(ctx, user.ID, model.PropSkipShorterThan, "0")
		if err != nil {
			skipError(w, r, "Error reading skip settings", err)
			return
		}
		oneStar, err := ds.UserProps().DefaultGet(ctx, user.ID, model.PropHideOneStar, "false")
		if err != nil {
			skipError(w, r, "Error reading skip settings", err)
			return
		}
		shorterThan, _ := strconv.Atoi(seconds)
		_ = rest.RespondWithJSON(w, http.StatusOK, skipSettings{ShorterThan: shorterThan, HideOneStar: oneStar == "true"})
	}
}

func saveSkipSettings(ds model.DataStore) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var s skipSettings
		if !server.DecodeJSONBody(w, r, maxSkipBody, &s) {
			return
		}
		if s.ShorterThan < 0 || s.ShorterThan > maxSkipShorterThan {
			http.Error(w, "shorterThan is out of range", http.StatusBadRequest)
			return
		}
		ctx := r.Context()
		user, _ := request.UserFrom(ctx)
		err := errors.Join(
			ds.UserProps().Put(ctx, user.ID, model.PropSkipShorterThan, strconv.Itoa(s.ShorterThan)),
			ds.UserProps().Put(ctx, user.ID, model.PropHideOneStar, strconv.FormatBool(s.HideOneStar)),
		)
		if err != nil {
			skipError(w, r, "Error saving skip settings", err)
			return
		}
		_ = rest.RespondWithJSON(w, http.StatusOK, s)
	}
}

func setSongHidden(ds model.DataStore) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var payload struct {
			Hidden bool `json:"hidden"`
		}
		if !server.DecodeJSONBody(w, r, maxSkipBody, &payload) {
			return
		}
		ctx := r.Context()
		id := chi.URLParam(r, "id")
		found, err := ds.MediaFile().Exists(ctx, id)
		if err != nil {
			skipError(w, r, "Error reading song", err)
			return
		}
		if !found {
			http.Error(w, "song not found", http.StatusNotFound)
			return
		}
		if err := ds.MediaFile().SetHidden(ctx, payload.Hidden, id); err != nil {
			skipError(w, r, "Error hiding song", err)
			return
		}
		_ = rest.RespondWithJSON(w, http.StatusOK, map[string]any{"id": id, "hidden": payload.Hidden})
	}
}
