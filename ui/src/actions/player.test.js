import { describe, expect, it } from 'vitest'
import { addTracks, playTracks, shuffleTracks } from './player'

const song = (id, props) => ({ [id]: { id, ...props } })
const data = {
  ...song('a', { skipped: true }),
  ...song('b'),
  ...song('c', { skipped: true }),
  ...song('d', { missing: true }),
}
const ids = ['a', 'b', 'c', 'd']

describe('skipped songs', () => {
  it('starts an album with the first song that is not skipped', () => {
    const action = playTracks(data, ids)
    expect(Object.keys(action.data)).toEqual(['b'])
    expect(action.id).toEqual('b')
  })

  it('plays a skipped song the user clicked', () => {
    const action = playTracks(data, ids, 'c')
    expect(Object.keys(action.data)).toEqual(['b', 'c'])
    expect(action.id).toEqual('c')
  })

  it('leaves them out of a shuffled album', () => {
    expect(Object.keys(shuffleTracks(data, ids).data)).toEqual(['_b'])
  })

  it('plays them when there is nothing else', () => {
    expect(Object.keys(addTracks(song('a', { skipped: true })).data)).toEqual([
      'a',
    ])
  })
})
