import { useState } from 'react';
import { 
  Box, Typography, Container, Paper, TextField, Button, 
  Alert, CircularProgress, Link
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import InstagramIcon from '@mui/icons-material/Instagram';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    
    try {
      setLoading(true);
      const user = await login(username, password);
      
      if (user) {
        // Verificar se é um administrador
        if (user.role === 'admin' || user.role === 'collaborator') {
          // Redirecionar para o dashboard administrativo com a aba de alunos selecionada
          navigate('/admin/dashboard');
        } else {
          setError('Credenciais inválidas para acesso administrativo.');
        }
      } else {
        setError('Usuário ou senha inválida.');
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setError('Ocorreu um erro ao fazer login. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2, bgcolor: 'white' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Box 
            component="img" 
            src="/Imgproprias/ibpresbi.png" 
            alt="Logo Igreja Presbiteriana do Recreio" 
            sx={{ 
              width: '100%', 
              maxWidth: 120, 
              height: 'auto',
              mb: 2
            }}
          />
        </Box>
        <Typography variant="h4" component="h1" align="center" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
          Login Administrativo
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleLogin} sx={{ mt: 2 }}>
          <TextField
            label="Nome de usuário"
            variant="outlined"
            fullWidth
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            placeholder="admin"
          />
          <TextField
            label="Senha"
            type="password"
            variant="outlined"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ 
              mt: 3, 
              mb: 2,
              bgcolor: '#D4AF37', 
              color: 'white',
              '&:hover': { bgcolor: '#BF9F30' },
              py: 1.5
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
          </Button>
          
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/')}
              sx={{ 
                borderColor: '#D4AF37', 
                color: '#D4AF37',
                '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' }
              }}
            >
              Voltar
            </Button>
          </Box>
          
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Link 
              href="https://www.instagram.com/raphaelcleite/" 
              target="_blank" 
              rel="noopener noreferrer"
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: '#D4AF37',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' }
              }}
            >
              <InstagramIcon sx={{ mr: 1 }} />
              Siga-nos no Instagram
            </Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default AdminLogin;