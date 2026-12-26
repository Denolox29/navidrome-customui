import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  Title as RaTitle,
  useAuthenticated,
  useDataProvider,
  useLocale,
  useNotify,
  useTranslate,
  useVersion,
} from 'react-admin'
import { Link } from 'react-router-dom'
import { Button, Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { playTracks } from '../actions'
import { SongRow, Title } from '../common'
import { groupByDay } from './groupByDay'

const PER_PAGE = 100

const useStyles = makeStyles((theme) => ({
  // The layout grows with its content; this keeps long titles inside the window
  root: {
    boxSizing: 'border-box',
    width: 0,
    minWidth: '100%',
    padding: theme.spacing(1, 3, 3),
    [theme.breakpoints.down('xs')]: { padding: theme.spacing(0, 1, 2) },
  },
  heading: {
    fontSize: '1.4rem',
    fontWeight: 700,
    margin: theme.spacing(3, 1, 1),
  },
  list: { listStyle: 'none', margin: 0, padding: 0 },
  album: {
    flex: '0 1 30%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    color: theme.palette.text.secondary,
    '&:hover': { textDecoration: 'underline' },
    [theme.breakpoints.down('sm')]: { display: 'none' },
  },
  more: { display: 'block', margin: theme.spacing(3, 'auto', 0) },
  empty: { padding: theme.spacing(6, 2), textAlign: 'center' },
}))

// The plays of the user, newest first, as [{ id, submissionTime, song }]
const useHistoryPlays = () => {
  const dataProvider = useDataProvider()
  const notify = useNotify()
  const version = useVersion()
  const [state, setState] = useState({ plays: [], page: 0 })
  const [loading, setLoading] = useState(true)
  const run = useRef(0)
  const openedAt = useRef(0)

  const load = useCallback(
    async (page) => {
      const current = page === 1 ? ++run.current : run.current
      // Songs that play while the page is open would shift the next pages
      if (page === 1) openedAt.current = Math.floor(Date.now() / 1000)
      setLoading(true)
      try {
        const { data, total } = await dataProvider.getList('scrobble', {
          pagination: { page, perPage: PER_PAGE },
          sort: { field: 'submission_time', order: 'DESC' },
          filter: { to: openedAt.current },
        })
        const ids = [...new Set(data.map((play) => play.mediaFileId))]
        const songs = ids.length
          ? (await dataProvider.getMany('song', { ids })).data
          : []
        if (current !== run.current) return
        const byId = Object.fromEntries(songs.map((song) => [song.id, song]))
        const plays = data
          .map((play) => ({ ...play, song: byId[play.mediaFileId] }))
          .filter((play) => play.song)
        setState((old) => ({
          plays: page === 1 ? plays : [...old.plays, ...plays],
          page,
          hasMore: page * PER_PAGE < total,
        }))
      } catch {
        if (current === run.current) notify('ra.page.error', 'warning')
      }
      if (current === run.current) setLoading(false)
    },
    [dataProvider, notify],
  )

  useEffect(() => {
    load(1)
  }, [load, version])

  return { ...state, loading, loadMore: () => load(state.page + 1) }
}

const HistoryPage = () => {
  useAuthenticated()
  const classes = useStyles()
  const translate = useTranslate()
  const locale = useLocale()
  const dispatch = useDispatch()
  const { plays, hasMore, loading, loadMore } = useHistoryPlays()
  const playFrom = (id) => {
    const data = Object.fromEntries(
      plays.map((play) => [play.mediaFileId, play.song]),
    )
    dispatch(playTracks(data, Object.keys(data), id))
  }

  return (
    <div className={classes.root}>
      <RaTitle title={<Title subTitle="menu.history" />} />
      {groupByDay(plays, locale).map((day) => (
        <section key={day.label}>
          <Typography component="h2" className={classes.heading}>
            {day.label}
          </Typography>
          <ul className={classes.list}>
            {day.plays.map(({ id, submissionTime, song }) => (
              <SongRow
                key={id}
                song={song}
                lead={new Date(submissionTime * 1000).toLocaleTimeString(
                  locale,
                  { hour: '2-digit', minute: '2-digit' },
                )}
                leadWidth={44}
                secondary={song.artist}
                onPlay={() => playFrom(song.id)}
              >
                <Link
                  to={`/album/${song.albumId}/show`}
                  className={classes.album}
                >
                  {song.album}
                </Link>
              </SongRow>
            ))}
          </ul>
        </section>
      ))}
      {!loading && !plays.length && !hasMore && (
        <Typography color="textSecondary" className={classes.empty}>
          {translate('menu.historyEmpty')}
        </Typography>
      )}
      {hasMore && (
        <Button className={classes.more} disabled={loading} onClick={loadMore}>
          {translate('menu.loadMore')}
        </Button>
      )}
    </div>
  )
}

export default HistoryPage
