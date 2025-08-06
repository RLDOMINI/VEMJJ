import { useState } from 'react';
import { 
  Box, Typography, Container, Paper, TextField, Button, 
  Alert, CircularProgress, Link, InputAdornment, IconButton
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { studentService } from '../services/storageService';
import { format } from 'date-fns';
import InstagramIcon from '@mui/icons-material/Instagram';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    
    try {
      setLoading(true);
      // Remover zeros à esquerda da matrícula
      const cleanUsername = username.replace(/^0+/, '');
      const user = await login(cleanUsername, password);
      
      if (user) {
        // Verificar se é aniversário do aluno
        if (user.role === 'student' && user.birthDate) {
          const birthDate = new Date(user.birthDate);
          const today = new Date();
          
          if (birthDate.getDate() === today.getDate() && 
              birthDate.getMonth() === today.getMonth()) {
            // Marcar que é aniversário para mostrar mensagem no dashboard
            localStorage.setItem('birthday_message', 'true');
          }
        }
        
        // Redirecionar com base no papel do usuário
        if (user.role === 'admin' || user.role === 'collaborator') {
          navigate('/admin/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      } else {
        setError('Matrícula ou senha inválida.');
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
              maxWidth: 180, 
              height: 'auto',
              mb: 2
            }}
          />
        </Box>
        <Typography variant="h4" component="h1" align="center" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
          Login VEM-JJ
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleLogin} sx={{ mt: 2 }}>
          <TextField
            label="Matrícula"
            variant="outlined"
            fullWidth
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
          <TextField
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            variant="outlined"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleTogglePasswordVisibility}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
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
            <Typography variant="body2" sx={{ mb: 1 }}>
              Ainda não tem cadastro?
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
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
              <Button
                variant="outlined"
                onClick={() => navigate('/register')}
                sx={{ 
                  borderColor: '#D4AF37', 
                  color: '#D4AF37',
                  '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' }
                }}
              >
                Cadastre-se
              </Button>
            </Box>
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

export default Login;