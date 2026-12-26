import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@material-ui/core/styles'
import { describe, expect, it, vi } from 'vitest'
import { changeTheme } from '../actions'
import ThemeToggle from './ThemeToggle'

const dispatch = vi.fn()
vi.mock('react-redux', () => ({ useDispatch: () => dispatch }))
vi.mock('react-admin', () => ({ useTranslate: () => (key) => key }))

describe('ThemeToggle', () => {
  it.each([
    ['dark', 'menu.lightMode', 'LightTheme'],
    ['light', 'menu.darkMode', 'DarkTheme'],
  ])('leaves a %s theme', (type, label, target) => {
    render(
      <ThemeProvider theme={createTheme({ palette: { type } })}>
        <ThemeToggle />
      </ThemeProvider>,
    )
    fireEvent.click(screen.getByLabelText(label))
    expect(dispatch).toHaveBeenLastCalledWith(changeTheme(target))
  })
})
