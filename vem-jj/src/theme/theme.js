import { createTheme, responsiveFontSizes } from '@mui/material/styles';

let theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  palette: {
    primary: {
      main: '#D4AF37', // Dourado
      light: '#E5C158',
      dark: '#B38F1D',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FFFFFF', // Branco
      light: '#FFFFFF',
      dark: '#F5F5F5',
      contrastText: '#D4AF37',
    },
    background: {
      default: '#FFFFFF',
      paper: '#FAFAFA',
    },
    text: {
      primary: '#333333',
      secondary: '#666666',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      color: '#D4AF37',
    },
    h2: {
      fontWeight: 600,
      color: '#D4AF37',
    },
    h3: {
      fontWeight: 600,
      color: '#D4AF37',
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
    },
    button: {
      fontWeight: 600,
      fontSize: '1rem',
      '@media (max-width:600px)': {
        fontSize: '0.875rem',
      },
      textTransform: 'none',
    },
  },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: {
          paddingLeft: '16px',
          paddingRight: '16px',
          '@media (max-width:600px)': {
            paddingLeft: '12px',
            paddingRight: '12px',
          }
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 20px',
          '@media (max-width:600px)': {
            padding: '8px 16px',
            fontSize: '0.875rem'
          }
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
          '@media (max-width:600px)': {
            borderRadius: 8,
            padding: '12px'
          }
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            '& .MuiInputBase-root': {
              fontSize: '0.875rem'
            },
            '& .MuiInputLabel-root': {
              fontSize: '0.875rem'
            }
          }
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          '@media (max-width:600px)': {
            margin: '16px',
            width: 'calc(100% - 32px)',
            maxWidth: '100%'
          }
        }
      }
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '16px 16px 8px'
          }
        }
      }
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '8px 16px'
          }
        }
      }
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '8px 16px 16px'
          }
        }
      }
    },
    MuiFormControl: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            marginBottom: '12px'
          }
        }
      }
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            minHeight: '40px'
          }
        },
        indicator: {
          height: 3
        }
      }
    },
    MuiTab: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            minHeight: '40px',
            padding: '6px 12px',
            fontSize: '0.75rem'
          }
        }
      }
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            paddingTop: '6px',
            paddingBottom: '6px'
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '16px',
            borderRadius: '8px'
          }
        }
      }
    },
    MuiGrid: {
      styleOverrides: {
        container: {
          '@media (max-width:600px)': {
            rowGap: '12px'
          }
        },
        item: {
          '@media (max-width:600px)': {
            paddingTop: '4px',
            paddingBottom: '4px'
          }
        }
      }
    },
    MuiTypography: {
      styleOverrides: {
        h1: {
          '@media (max-width:600px)': {
            fontSize: '2rem'
          }
        },
        h2: {
          '@media (max-width:600px)': {
            fontSize: '1.75rem'
          }
        },
        h3: {
          '@media (max-width:600px)': {
            fontSize: '1.5rem'
          }
        },
        h4: {
          '@media (max-width:600px)': {
            fontSize: '1.25rem'
          }
        },
        h5: {
          '@media (max-width:600px)': {
            fontSize: '1.1rem'
          }
        },
        h6: {
          '@media (max-width:600px)': {
            fontSize: '1rem'
          }
        },
        body1: {
          '@media (max-width:600px)': {
            fontSize: '0.875rem'
          }
        },
        body2: {
          '@media (max-width:600px)': {
            fontSize: '0.8125rem'
          }
        }
      }
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          '@media (max-width:600px)': {
            fontSize: '0.875rem',
            padding: '10px 14px'
          }
        }
      }
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          '@media (max-width:600px)': {
            paddingTop: '10px',
            paddingBottom: '10px'
          }
        }
      }
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            minHeight: '36px',
            fontSize: '0.875rem'
          }
        }
      }
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '4px'
          }
        }
      }
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '4px'
          }
        }
      }
    },
    MuiFormControlLabel: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            marginLeft: '-4px',
            marginRight: '0'
          },
          '& .MuiFormControlLabel-label': {
            '@media (max-width:600px)': {
              fontSize: '0.875rem'
            }
          }
        }
      }
    }
  },
});

// Aplicar responsividade automática aos tamanhos de fonte
theme = responsiveFontSizes(theme);

export default theme;