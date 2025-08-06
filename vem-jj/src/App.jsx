import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress, Typography, Button } from '@mui/material';

// Contextos
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Páginas
import Login from './pages/Login';
import Register from './pages/Register';
import Welcome from './pages/Welcome';
import AdminLogin from './pages/AdminLogin';
import StudentDashboard from './pages/student/StudentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Tema
import theme from './theme/theme';

// Serviços
import { initializeDB } from './services/storageService';

// PWA
import { registerServiceWorker } from './pwa';
import InstallPrompt from './components/InstallPrompt';
import './App.css';

// Componente para rotas protegidas
const PrivateRoute = ({ children, requiredRole }) => {
  const { currentUser, isStudent, hasAdminAccess } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  if (requiredRole === 'admin' && !hasAdminAccess()) {
    return <Navigate to="/" />;
  }
  
  if (requiredRole === 'student' && !isStudent()) {
    return <Navigate to="/" />;
  }
  
  return children;
};

function App() {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [initError, setInitError] = useState(null);
  
  useEffect(() => {
    // Inicializar o banco de dados com abordagem simplificada
    const initialize = async () => {
      try {
        // Inicializar o banco de dados diretamente
        await initializeDB();
        
        setDbInitialized(true);
        setInitError(null);
      } catch (error) {
        console.error('Erro ao inicializar o banco de dados:', error);
        setInitError(error.message || 'Erro desconhecido ao inicializar o aplicativo');
      }
    };
    
    // Iniciar o banco de dados com um pequeno atraso para evitar bloqueios
    setTimeout(() => {
      initialize();
    }, 500);
    
    // Registrar o service worker para PWA imediatamente
    try {
      registerServiceWorker();
      console.log('Service worker registrado com sucesso');
    } catch (error) {
      console.error('Erro ao registrar service worker:', error);
    }
  }, []);

  
  if (!dbInitialized) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', p: 3 }}>
        <CircularProgress size={60} sx={{ mb: 3 }} />
        <Typography variant="h6" align="center" gutterBottom>
          Carregando aplicativo...
        </Typography>
        {initError && (
          <Typography variant="body2" color="error" align="center" sx={{ mt: 2, maxWidth: '80%' }}>
            Erro: {initError}
            <br />
            <Button 
              variant="outlined" 
              color="primary" 
              size="small" 
              onClick={() => window.location.reload()} 
              sx={{ mt: 1 }}
            >
              Tentar novamente
            </Button>
          </Typography>
        )}
      </Box>
    );
  }
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          {/* Componente de prompt de instalação do PWA */}
          <InstallPrompt />
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/register" element={<Register />} />
            
            {/* Rotas protegidas para alunos */}
            <Route 
              path="/student/dashboard" 
              element={
                <PrivateRoute requiredRole="student">
                  <StudentDashboard />
                </PrivateRoute>
              } 
            />
            
            {/* Rotas protegidas para administradores */}
            <Route 
              path="/admin/dashboard" 
              element={
                <PrivateRoute requiredRole="admin">
                  <AdminDashboard />
                </PrivateRoute>
              } 
            />
            
            {/* Redirecionar para a página inicial se a rota não existir */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
