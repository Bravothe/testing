import { createTheme } from '@mui/material';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#03CD8C' }, // EV green
    secondary: { main: '#F77F00' }, // EV orange (CTAs)
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 700, borderRadius: 12 },
      },
    },
  },
});

export default theme;
