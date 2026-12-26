import React from 'react'
import { Route } from 'react-router-dom'
import Personal from './personal/Personal'
import Home from './home/Home'
import HistoryPage from './history/HistoryPage'
import SearchPage from './search/SearchPage'
import StartPage from './home/StartPage'

const routes = [
  <Route exact path="/" render={() => <StartPage />} key={'start'} />,
  <Route exact path="/home" render={() => <Home />} key={'home'} />,
  <Route exact path="/search" render={() => <SearchPage />} key={'search'} />,
  <Route
    exact
    path="/history"
    render={() => <HistoryPage />}
    key={'history'}
  />,
  <Route exact path="/personal" render={() => <Personal />} key={'personal'} />,
]

export default routes
