package external

import (
	"context"
	"errors"
	"regexp"
	"strings"
	"unicode"

	"github.com/navidrome/navidrome/core/agents"
	"github.com/navidrome/navidrome/db/sqlb"
	"github.com/navidrome/navidrome/model"
	"github.com/navidrome/navidrome/utils/str"
)

// missingSongsPool is how many popular songs are looked at, as most of them may be in the library.
const missingSongsPool = 50

var (
	titleSuffix = regexp.MustCompile(`\s*[(\[].*|\s+[-–—]\s.*`)
	altVersion  = regexp.MustCompile(`(?i)[(\[\-–—].*\b(acoustic|akustik|instrumentals?)\b`)
)

// baseTitle drops guests and version names, so "Song (feat. B) [Radio Edit]" is the same song as "Song".
func baseTitle(title string) string {
	letters := func(s string) string {
		return strings.Map(func(r rune) rune {
			if unicode.IsLetter(r) || unicode.IsDigit(r) {
				return r
			}
			return -1
		}, str.SanitizeFieldForSorting(s))
	}
	if base := letters(titleSuffix.ReplaceAllString(title, "")); base != "" {
		return base
	}
	return letters(title)
}

// MissingTopSongs returns popular songs of the artist that the user does not have in any version.
// Acoustic and instrumental versions are left out.
func (e *provider) MissingTopSongs(ctx context.Context, artistID string, count int) ([]agents.Song, error) {
	artist, err := e.findArtist(ctx, "", artistID)
	if errors.Is(err, model.ErrNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	songs, err := e.ag.GetArtistTopSongs(ctx, artist.ID, artist.Name(), artist.MbzArtistID, missingSongsPool)
	if errors.Is(err, agents.ErrNotFound) || len(songs) == 0 && err == nil {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	// By name, not by id: a song of "A & B" kept as one artist also belongs to A
	name := "%" + artist.Artist.Name + "%"
	owned, err := e.ds.MediaFile().GetAll(ctx, model.QueryOptions{
		Filters: sqlb.Or{sqlb.Like{"media_file.artist": name}, sqlb.Like{"media_file.album_artist": name}},
	})
	if err != nil {
		return nil, err
	}
	seen := make(map[string]bool, len(owned))
	for i := range owned {
		seen[baseTitle(owned[i].Title)] = true
	}
	var missing []agents.Song
	for _, s := range songs {
		base := baseTitle(s.Name)
		if len(missing) == count {
			break
		}
		if seen[base] || altVersion.MatchString(s.Name) {
			continue
		}
		seen[base] = true
		missing = append(missing, s)
	}
	return missing, nil
}
