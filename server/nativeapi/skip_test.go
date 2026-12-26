package nativeapi

import (
	"net/http"
	"net/http/httptest"
	"strings"

	"github.com/navidrome/navidrome/db"
	"github.com/navidrome/navidrome/model"
	"github.com/navidrome/navidrome/model/request"
	"github.com/navidrome/navidrome/persistence"
	. "github.com/onsi/ginkgo/v2"
	. "github.com/onsi/gomega"
)

var _ = Describe("Skip settings", func() {
	var ds model.DataStore

	call := func(h http.HandlerFunc, body string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodPut, "/skip", strings.NewReader(body))
		r = r.WithContext(request.WithUser(r.Context(), model.User{ID: "u1"}))
		w := httptest.NewRecorder()
		h(w, r)
		return w
	}

	BeforeEach(func(ctx SpecContext) {
		ds = persistence.New(db.Db())
		Expect(ds.User().Put(ctx, &model.User{ID: "u1", UserName: "skipper", NewPassword: "x"})).To(Succeed())
	})

	It("is off until the user turns it on, and keeps what was saved", func() {
		Expect(call(getSkipSettings(ds), "").Body.String()).To(MatchJSON(`{"shorterThan":0,"hideOneStar":false}`))
		Expect(call(saveSkipSettings(ds), `{"shorterThan":30,"hideOneStar":true}`).Code).To(Equal(http.StatusOK))
		Expect(call(getSkipSettings(ds), "").Body.String()).To(MatchJSON(`{"shorterThan":30,"hideOneStar":true}`))
	})

	It("rejects a length that would skip the whole library", func() {
		Expect(call(saveSkipSettings(ds), `{"shorterThan":601}`).Code).To(Equal(http.StatusBadRequest))
		Expect(call(saveSkipSettings(ds), `{"shorterThan":-1}`).Code).To(Equal(http.StatusBadRequest))
	})
})
