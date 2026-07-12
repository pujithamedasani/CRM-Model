import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext();

export const useThemeContext = () => useContext(ThemeContext);

export const CustomThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'system');
  const [systemDark, setSystemDark] = useState(window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const currentMode = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;

  const toggleMode = (newMode) => {
    setMode(newMode);
    localStorage.setItem('themeMode', newMode);
  };

  const theme = useMemo(() => createTheme({
    palette: {
      mode: currentMode, // Restored toggle
      primary:   { main: '#7A9B76', contrastText: '#FFFFFF' }, // Sage
      secondary: { main: '#B68A6A', contrastText: '#2F312D' }, // Clay
      success:   { main: '#6C8F5E', contrastText: '#FFFFFF' }, // Success Sage
      warning:   { main: '#C68A39', contrastText: '#FFFFFF' }, // Warning Clay
      error:     { main: '#B85C4B', contrastText: '#FFFFFF' }, // Terracotta Error
      info:      { main: '#B68A6A', contrastText: '#FFFFFF' }, // Clay
      background:{ 
        default: currentMode === 'dark' ? '#232421' : '#F6F4EF', 
        paper: currentMode === 'dark' ? '#2F312D' : '#FFFFFF' 
      },
      text: { 
        primary: currentMode === 'dark' ? '#F6F4EF' : '#2F312D', 
        secondary: currentMode === 'dark' ? '#D8D2C8' : '#66635E' 
      },
      divider: currentMode === 'dark' ? 'rgba(216, 210, 200, 0.1)' : '#D8D2C8',
    },
    typography: {
      fontFamily: "'Verdana', sans-serif",
      h1: { fontFamily: "'Tahoma', sans-serif", fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontFamily: "'Tahoma', sans-serif", fontWeight: 700, letterSpacing: '-0.01em' },
      h3: { fontFamily: "'Tahoma', sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
      h4: { fontFamily: "'Tahoma', sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
      h5: { fontFamily: "'Tahoma', sans-serif", fontWeight: 600 },
      h6: { fontFamily: "'Tahoma', sans-serif", fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 500 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: `
          body { 
            background-color: ${currentMode === 'dark' ? '#232421' : '#F6F4EF'}; 
            color: ${currentMode === 'dark' ? '#F6F4EF' : '#2F312D'}; 
          }
        `
      },
      MuiCard: { 
        styleOverrides: { 
          root: { 
            backgroundImage: 'none', 
            backgroundColor: currentMode === 'dark' ? '#2F312D' : '#FFFFFF',
            border: `1px solid ${currentMode === 'dark' ? 'rgba(216, 210, 200, 0.1)' : '#D8D2C8'}`,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
            borderRadius: 12,
          } 
        } 
      },
      MuiButton: { 
        styleOverrides: { 
          root: { 
            textTransform: 'none', 
            fontWeight: 500, 
            borderRadius: 8,
            boxShadow: 'none',
            transition: 'background-color 0.2s ease, color 0.2s ease',
            '&:hover': { boxShadow: 'none' }
          },
          containedPrimary: {
            backgroundColor: '#7A9B76',
            '&:hover': { backgroundColor: '#6C8F5E' }
          },
          containedSecondary: {
            backgroundColor: '#EEE9E1',
            color: '#2F312D',
            '&:hover': { backgroundColor: '#D8D2C8' }
          },
          containedError: {
            backgroundColor: '#C76D4F', // Highlight Terracotta for destructive
            '&:hover': { backgroundColor: '#B85C4B' }
          }
        } 
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 500, borderRadius: 6 } } },
      MuiDrawer: { 
        styleOverrides: { 
          paper: { 
            backgroundImage: 'none', 
            backgroundColor: currentMode === 'dark' ? '#232421' : '#F6F4EF', 
            borderRight: `1px solid ${currentMode === 'dark' ? 'rgba(216, 210, 200, 0.1)' : '#D8D2C8'}`,
            color: currentMode === 'dark' ? '#F6F4EF' : '#2F312D'
          } 
        } 
      },
      MuiAppBar: { 
        styleOverrides: { 
          root: { 
            backgroundImage: 'none', 
            backgroundColor: currentMode === 'dark' ? '#2F312D' : '#FFFFFF', 
            color: currentMode === 'dark' ? '#F6F4EF' : '#2F312D', 
            borderBottom: `1px solid ${currentMode === 'dark' ? 'rgba(216, 210, 200, 0.1)' : '#D8D2C8'}`,
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
          } 
        } 
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            margin: '0 8px',
            '&.Mui-selected': {
              backgroundColor: 'rgba(122, 155, 118, 0.1)', // Sage ultra light
              color: '#7A9B76',
              '& .MuiListItemIcon-root': { color: '#7A9B76' }
            },
            '&:hover': {
              backgroundColor: 'rgba(182, 138, 106, 0.1)', // Clay ultra light
            }
          }
        }
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: { color: '#66635E', minWidth: 40 }
        }
      }
    },
  }), [currentMode]);

  return (
    <ThemeContext.Provider value={{ mode: currentMode, currentMode, toggleMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
