import { alpha } from '@material-ui/core/styles'

// The look of the Dark and the Light theme: a shell with the sidebar and the page as panels on it.
const mobile = '@media (max-width: 599.95px)'

export const modernTheme = ({
  themeName,
  type,
  stylesheet,
  accent,
  accentHover,
  onAccent,
  shell,
  panel,
  raised,
  popup,
  chip,
  chipHover,
  text,
  muted,
  scrollbar,
  shadow,
}) => {
  const tint = (opacity) => alpha(text, opacity)
  // The first button of an album or playlist is "play"
  const playFirst = {
    '& > div > div:first-child > button:first-child': {
      padding: '8px 22px 8px 16px',
      marginRight: 8,
      fontSize: '0.95rem',
      color: onAccent,
      backgroundColor: accent,
      '&:hover': { backgroundColor: accentHover },
    },
  }

  return {
    themeName,
    typography: {
      fontFamily:
        "'Inter', 'Segoe UI Variable Text', 'Segoe UI', system-ui, Roboto, sans-serif",
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 8 },
    palette: {
      type,
      primary: { light: accentHover, main: accent, contrastText: onAccent },
      secondary: { main: accent, contrastText: onAccent },
      background: { default: shell, paper: panel },
      text: { primary: text, secondary: muted },
      divider: tint(0.08),
      action: {
        hover: tint(0.07),
        selected: tint(0.13),
      },
    },
    overrides: {
      MuiCssBaseline: {
        '@global': {
          '*': {
            scrollbarColor: `${scrollbar} transparent`,
            scrollbarWidth: 'thin',
          },
        },
      },
      MuiPaper: { elevation1: { boxShadow: 'none' } },
      MuiPopover: {
        paper: {
          backgroundColor: popup,
          boxShadow: `0 16px 40px ${shadow}`,
        },
      },
      MuiMenu: { list: { padding: 4 } },
      MuiMenuItem: { root: { fontSize: '0.9rem', borderRadius: 4 } },
      MuiDialog: { paper: { backgroundColor: popup, borderRadius: 12 } },
      MuiButton: {
        root: { borderRadius: 20 },
        textPrimary: { color: text },
        textSizeSmall: { padding: '4px 12px' },
      },
      MuiChip: {
        root: {
          fontWeight: 500,
          backgroundColor: chip,
          '&$clickable:hover, &$clickable:focus': {
            backgroundColor: chipHover,
          },
        },
        clickableColorPrimary: {
          '&:hover, &:focus': { backgroundColor: `${accentHover} !important` },
        },
      },
      MuiFormGroup: { root: { color: text } },
      MuiListItemIcon: { root: { color: muted } },
      MuiAppBar: {
        root: { boxShadow: 'none' },
        colorSecondary: { backgroundColor: shell, color: text },
      },
      MuiTableCell: {
        root: { borderBottom: 'none' },
        body: {
          '& a': { color: muted },
          '& a:hover, & a:focus-visible': {
            color: text,
            textDecoration: 'underline',
          },
        },
        head: { color: muted, fontWeight: 'bold', whiteSpace: 'nowrap' },
        stickyHeader: { backgroundColor: panel },
        sizeSmall: { padding: '7px 16px 7px 12px' },
      },
      MuiTableRow: {
        root: {
          '&$hover:hover': { backgroundColor: tint(0.07) },
        },
      },
      RaLayout: {
        appFrame: { marginTop: '56px !important' },
        contentWithSidebar: {
          gap: 8,
          padding: '0 8px',
          [mobile]: { padding: 0 },
        },
        content: {
          backgroundColor: panel,
          borderRadius: 10,
          padding: '0 !important',
          marginBottom: 8,
          minWidth: 0,
        },
      },
      RaSidebar: {
        // The entries stay in place while the drawer scrolls with the page, so the panel is drawn here
        fixed: {
          backgroundColor: panel,
          borderRadius: 10,
          height: 'calc(100vh - 64px)',
        },
        drawerPaper: {
          backgroundColor: 'transparent',
          paddingBottom: 0,
          [mobile]: { backgroundColor: panel, borderRadius: 0 },
        },
      },
      RaMenuItemLink: {
        root: {
          color: muted,
          borderRadius: 6,
          margin: '0 8px',
          minHeight: 44,
          paddingLeft: '10px !important',
          fontWeight: 500,
          '&:hover': { color: text },
        },
        active: { color: text, backgroundColor: tint(0.1) },
      },
      RaList: {
        content: { backgroundColor: 'transparent' },
      },
      RaListToolbar: {
        toolbar: {
          padding: '8px 16px !important',
          alignItems: 'center',
          [mobile]: { padding: '8px 4px !important' },
        },
      },
      RaTopToolbar: { root: { [mobile]: { padding: '8px 0 !important' } } },
      RaSearchInput: { input: { [mobile]: { maxWidth: 170 } } },
      RaPaginationActions: {
        currentPageButton: { backgroundColor: tint(0.16) },
      },
      RaBulkActionsToolbar: {
        toolbar: { backgroundColor: raised, color: text },
      },
      NDAlbumGridView: {
        albumContainer: {
          padding: 10,
          borderRadius: 8,
          transition: 'background-color 150ms',
          '&:hover, &:focus-within': { backgroundColor: raised },
        },
        link: { borderRadius: 6, overflow: 'hidden' },
        albumName: { marginTop: 10, fontSize: '0.95rem', fontWeight: 600 },
        albumSubtitle: { color: muted, fontSize: '0.85rem' },
        albumPlayButton: {
          color: `${onAccent} !important`,
          backgroundColor: `${accent} !important`,
          padding: 8,
        },
      },
      NDAlbumDetails: { root: { backgroundColor: 'transparent' } },
      NDPlaylistDetails: { root: { backgroundColor: 'transparent' } },
      NDAlbumShow: { albumActions: playFirst },
      NDPlaylistShow: { playlistActions: playFirst },
      NDLogin: {
        systemNameLink: { color: accent },
        icon: {},
        welcome: { color: text },
        card: { minWidth: 300, backgroundColor: alpha(panel, 0.94) },
        avatar: {},
        button: {},
      },
      NDMobileArtistDetails: {
        bgContainer: {
          background: `linear-gradient(to bottom, ${alpha(panel, 0.6)}, ${panel})!important`,
        },
      },
    },
    player: {
      theme: type,
      stylesheet,
    },
  }
}
