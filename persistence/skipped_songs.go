package persistence

import (
	"context"

	. "github.com/navidrome/navidrome/db/sqlb"
	"github.com/navidrome/navidrome/model"
)

// hiddenSong tells whether the user of the joined annotation row hid the song, on purpose or with one star.
const hiddenSong SQL = "coalesce(annotation.hidden, annotation.rating = 1 and exists (select 1 from user_props" +
	" where user_props.user_id = annotation.user_id and user_props.key = '" + model.PropHideOneStar + "'" +
	" and user_props.value = 'true'), 0)"

// minSongDuration is the length in seconds under which songs are skipped. Its parameter is the user id.
const minSongDuration SQL = "coalesce((select cast(value as integer) from user_props" +
	" where user_id = ? and key = '" + model.PropSkipShorterThan + "'), 0)"

// withSkipped adds hidden and skipped to a query that joins the user's annotations. songs is the media_file alias.
func withSkipped(query SelectBuilder, songs SQL, userID string) SelectBuilder {
	return query.
		Columns(hiddenSong+" as hidden").
		ColumnExpr("("+hiddenSong+" or "+songs+".duration < "+minSongDuration+") as skipped", userID)
}

// notSkipped leaves out the songs that must not play by themselves, for queries without the user's annotations.
func notSkipped(userID string) Sqlizer {
	return Expr("media_file.id not in (select item_id from annotation where user_id = ? and item_type = 'media_file' and "+
		hiddenSong+") and media_file.duration >= "+minSongDuration, userID, userID)
}

func hiddenFilter(_ SQL, value any) Sqlizer {
	if value == "true" {
		return Expr(hiddenSong)
	}
	return Expr("not " + hiddenSong)
}

func (r *mediaFileRepository) SetHidden(ctx context.Context, hidden bool, id string) error {
	return r.annUpsert(ctx, map[SQL]any{"hidden": hidden}, id)
}

// SetRating lets a new rating decide again whether a song that was shown on purpose is hidden.
func (r *mediaFileRepository) SetRating(ctx context.Context, rating int, id string) error {
	if err := r.annotations.SetRating(ctx, rating, id); err != nil {
		return err
	}
	_, err := r.executeSQL(ctx, Update(annotationTable).Set("hidden", nil).Where(r.annId(ctx, id)).Where(Eq{"hidden": false}))
	return err
}
