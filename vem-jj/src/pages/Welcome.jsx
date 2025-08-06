import { Box, Button, Typography, Container, Paper, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import InstallPrompt from '../components/InstallPrompt';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

const Welcome = () => {
  const navigate = useNavigate();
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    // Verificar se o app já está instalado
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstall(false);
    } else {
      setShowInstall(true);
    }
  }, []);

  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', py: { xs: 2, sm: 4 } }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2, bgcolor: 'white', textAlign: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
          <Box 
            component="img" 
            src="/Imgproprias/ibpresbi.png" 
            alt="Logo Igreja Presbiteriana do Recreio" 
            sx={{ 
              width: '100%', 
              maxWidth: 150, 
              height: 'auto',
              mb: 2
            }}
          />
          <Typography variant="h3" component="h1" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold', fontSize: { xs: '2rem', sm: '3rem' } }}>
            VEM JJ
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Igreja Presbiteriana do Recreio
          </Typography>
        </Box>
        
        <Box sx={{ my: 3, display: 'flex', justifyContent: 'center' }}>
          <Box 
            component="img" 
            src="/Imgproprias/teste.gif" 
            alt="Alunos de Jiu-Jitsu" 
            sx={{ 
              width: '49%', // Reduzido em 30% de 70%
              maxWidth: 147, // Reduzido em 30% de 210
              height: 'auto',
              mb: 2
            }}
          />
        </Box>

        <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button 
            variant="contained" 
            size="large" 
            fullWidth
            onClick={() => navigate('/register')}
            sx={{ 
              bgcolor: '#D4AF37', 
              color: 'white',
              '&:hover': { bgcolor: '#BF9F30' },
              py: 1.5
            }}
          >
            Faça seu cadastro
          </Button>
          <Button 
            variant="outlined" 
            size="large" 
            fullWidth
            onClick={() => navigate('/login')}
            sx={{ 
              borderColor: '#D4AF37', 
              color: '#D4AF37',
              '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' },
              py: 1.5
            }}
          >
            Login
          </Button>
          
          <Divider sx={{ my: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Área Administrativa
            </Typography>
          </Divider>
          
          <Button 
            variant="outlined" 
            size="medium" 
            fullWidth
            startIcon={<AdminPanelSettingsIcon />}
            onClick={() => navigate('/admin-login')}
            sx={{ 
              borderColor: '#9e9e9e', 
              color: '#757575',
              '&:hover': { borderColor: '#616161', color: '#616161' },
              py: 1
            }}
          >
            Logar como administrador
          </Button>
        </Box>
      </Paper>

      {showInstall && <InstallPrompt />}
    </Container>
  );
};

export default Welcome;