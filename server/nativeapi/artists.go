package nativeapi

import (
	"context"
	"errors"
	"io"
	"net/http"
	"time"

	"github.com/deluan/rest"
	"github.com/go-chi/chi/v5"
	"github.com/navidrome/navidrome/consts"
	"github.com/navidrome/navidrome/core/agents"
	"github.com/navidrome/navidrome/log"
	"github.com/navidrome/navidrome/model"
	"github.com/navidrome/navidrome/server"
	"github.com/navidrome/navidrome/utils/slice"
)

func (api *Router) addArtistRoute(r chi.Router) {
	repo := api.ds.Artist()
	r.Route("/artist", func(r chi.Router) {
		r.Get("/", rest.GetAll(repo))
		r.Route("/{id}", func(r chi.Router) {
			r.Use(server.URLParamsMiddleware)
			r.Get("/", rest.Get(repo))
			r.Get("/missingSongs", api.getMissingSongs())
			r.Post("/image", api.uploadArtistImage())
			r.Delete("/image", api.deleteArtistImage())
		})
	})
}

const maxMissingSongs = 5

type missingSong struct {
	Title    string `json:"title"`
	Album    string `json:"album"`
	CoverURL string `json:"coverUrl,omitempty"`
}

// getMissingSongs lists popular songs of the artist that the library does not have.
func (api *Router) getMissingSongs() http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()
		id := chi.URLParam(r, "id")
		songs, err := api.provider.MissingTopSongs(ctx, id, maxMissingSongs)
		if err != nil {
			log.Warn(ctx, "Error getting popular songs that are not in the library", "artistId", id, err)
			http.Error(w, http.StatusText(http.StatusBadGateway), http.StatusBadGateway)
			return
		}
		_ = rest.RespondWithJSON(w, http.StatusOK, slice.Map(songs, func(s agents.Song) missingSong {
			return missingSong{Title: s.Name, Album: s.Album, CoverURL: s.CoverURL}
		}))
	}
}

func (api *Router) uploadArtistImage() http.HandlerFunc {
	return handleImageUpload(func(ctx context.Context, reader io.Reader, ext string) error {
		artistID := chi.URLParamFromCtx(ctx, "id")
		ar, err := api.ds.Artist().Get(ctx, artistID)
		if err != nil {
			if errors.Is(err, model.ErrNotFound) {
				return model.ErrNotFound
			}
			return err
		}
		oldPath := ar.UploadedImagePath()
		filename, err := api.imgUpload.SetImage(ctx, consts.EntityArtist, ar.ID, ar.Name, oldPath, reader, ext)
		if err != nil {
			return err
		}
		ar.UploadedImage = filename
		ar.UpdatedAt = new(time.Now())
		if err := api.ds.Artist().Put(ctx, ar, "uploaded_image", "updated_at"); err != nil {
			return err
		}
		api.imgUpload.EnqueueArtwork(ctx, consts.EntityArtist, ar.ID)
		return nil
	})
}

func (api *Router) deleteArtistImage() http.HandlerFunc {
	return handleImageDelete(func(ctx context.Context) error {
		artistID := chi.URLParamFromCtx(ctx, "id")
		ar, err := api.ds.Artist().Get(ctx, artistID)
		if err != nil {
			if errors.Is(err, model.ErrNotFound) {
				return model.ErrNotFound
			}
			return err
		}
		if err := api.imgUpload.RemoveImage(ctx, ar.UploadedImagePath()); err != nil {
			return err
		}
		ar.UploadedImage = ""
		ar.UpdatedAt = new(time.Now())
		if err := api.ds.Artist().Put(ctx, ar, "uploaded_image", "updated_at"); err != nil {
			return err
		}
		api.imgUpload.EnqueueArtwork(ctx, consts.EntityArtist, ar.ID)
		return nil
	})
}
