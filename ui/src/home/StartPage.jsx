import React from 'react'
import { Redirect } from 'react-router-dom'
import {
  getStoredDefaultView,
  isResourceDefaultView,
} from '../personal/defaultViews'

// The start page the user picked in the personal settings
const StartPage = () => {
  const view = getStoredDefaultView()
  const isPage = view === 'home' || isResourceDefaultView(view)
  return <Redirect to={isPage ? `/${view}` : `/album/${view}`} />
}

export default StartPage
