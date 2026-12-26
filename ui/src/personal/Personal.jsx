import { SimpleForm, Title, useTranslate } from 'react-admin'
import { Card } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { SelectLanguage } from './SelectLanguage'
import { SelectDateFormat } from './SelectDateFormat'
import { SelectTheme } from './SelectTheme'
import { SelectDefaultView } from './SelectDefaultView'
import { NotificationsToggle } from './NotificationsToggle'
import { LastfmScrobbleToggle } from './LastfmScrobbleToggle'
import { ListenBrainzScrobbleToggle } from './ListenBrainzScrobbleToggle'
import config from '../config'
import { AutoplaySelect } from '../audioplayer/AutoplaySelect'
import { ReplayGainToggle } from './ReplayGainToggle'
import { SkipSettings } from './SkipSettings'

const useStyles = makeStyles({
  root: { marginTop: '1em' },
  // The width of the other fields
  autoplay: { width: 256, marginBottom: 20 },
})

const Personal = () => {
  const translate = useTranslate()
  const classes = useStyles()

  return (
    <Card className={classes.root}>
      <Title title={'Navidrome - ' + translate('menu.personal.name')} />
      <SimpleForm toolbar={null} variant={'outlined'}>
        <SelectTheme />
        <SelectLanguage />
        <SelectDateFormat />
        <SelectDefaultView />
        <div className={classes.autoplay}>
          <AutoplaySelect id="autoplay" fullWidth />
        </div>
        <div className={classes.autoplay}>
          <SkipSettings />
        </div>
        {config.enableReplayGain && <ReplayGainToggle />}
        <NotificationsToggle />
        {config.lastFMEnabled && <LastfmScrobbleToggle />}
        {config.listenBrainzEnabled && <ListenBrainzScrobbleToggle />}
      </SimpleForm>
    </Card>
  )
}

export default Personal
