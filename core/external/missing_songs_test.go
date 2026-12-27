package external_test

import (
	"context"
	"errors"

	"github.com/navidrome/navidrome/core/agents"
	. "github.com/navidrome/navidrome/core/external"
	"github.com/navidrome/navidrome/core/matcher"
	"github.com/navidrome/navidrome/db"
	"github.com/navidrome/navidrome/model"
	"github.com/navidrome/navidrome/model/request"
	"github.com/navidrome/navidrome/persistence"
	"github.com/navidrome/navidrome/persistence/persistencetest"
	. "github.com/onsi/ginkgo/v2"
	. "github.com/onsi/gomega"
	"github.com/stretchr/testify/mock"
)

var _ = Describe("Provider - MissingTopSongs", func() {
	var (
		p   Provider
		ds  model.DataStore
		ag  *mockAgents
		ctx context.Context
	)

	BeforeEach(func() {
		ctx = request.WithUser(GinkgoT().Context(), adminUser)
		ds = persistence.New(db.Db())
		ag = new(mockAgents)
		p = NewProvider(ctx, ds, ag, matcher.New(ds), &fakeBroker{})
		persistencetest.PutArtists(ctx, ds, model.DefaultLibraryID, model.Artist{ID: "ar-1", Name: "Artist One", OrderArtistName: "artist one"})
		persistencetest.PutMediaFiles(ctx, ds,
			model.MediaFile{ID: "s-1", Title: "Owned Song", Artist: "Artist One • Guest", ArtistID: "ar-1"},
			model.MediaFile{ID: "s-2", Title: "Duo Song", Artist: "Artist One und Other", ArtistID: "ar-2"},
			model.MediaFile{ID: "s-3", Title: "New Song", Artist: "Somebody Else", ArtistID: "ar-3"},
		)
	})

	topSongs := func(err error, names ...string) {
		var songs []agents.Song
		for _, n := range names {
			songs = append(songs, agents.Song{Name: n, CoverURL: "cover of " + n})
		}
		ag.On("GetArtistTopSongs", mock.Anything, "ar-1", "Artist One", "", mock.Anything).Return(songs, err).Once()
	}
	names := func(songs []agents.Song) []string {
		var res []string
		for _, s := range songs {
			res = append(res, s.Name)
		}
		return res
	}

	It("leaves out songs the library has in any version", func() {
		topSongs(nil, "Owned Song (feat. Guest)", "Owned Song - Radio Edit", "DUO SONG", "New Song", "(Intro)")
		songs, err := p.MissingTopSongs(ctx, "ar-1", 5)
		Expect(err).ToNot(HaveOccurred())
		Expect(names(songs)).To(Equal([]string{"New Song", "(Intro)"}))
		Expect(songs[0].CoverURL).To(Equal("cover of New Song"))
	})

	It("lists a song once, without acoustic and instrumental versions, up to the count", func() {
		topSongs(nil, "A (Acoustic)", "B - Instrumental", "Acoustic Soul", "C", "C (Remix)", "D", "E")
		songs, err := p.MissingTopSongs(ctx, "ar-1", 3)
		Expect(err).ToNot(HaveOccurred())
		Expect(names(songs)).To(Equal([]string{"Acoustic Soul", "C", "D"}))
	})

	It("is empty when the artist is unknown here or at the agent", func() {
		Expect(p.MissingTopSongs(ctx, "nobody", 5)).To(BeEmpty())
		topSongs(agents.ErrNotFound)
		Expect(p.MissingTopSongs(ctx, "ar-1", 5)).To(BeEmpty())
	})

	It("returns other errors of the agent", func() {
		topSongs(errors.New("offline"))
		_, err := p.MissingTopSongs(ctx, "ar-1", 5)
		Expect(err).To(HaveOccurred())
	})
})
