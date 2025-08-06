import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, CircularProgress, Snackbar, Alert,
  Grid, Card, CardContent, CardHeader, Divider, InputAdornment, IconButton,
  FormControlLabel, Switch, Tooltip, Tabs, Tab
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { settingsService } from '../../services/storageService';
import SaveIcon from '@mui/icons-material/Save';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import InfoIcon from '@mui/icons-material/Info';
import PeopleIcon from '@mui/icons-material/People';
import AdminUserManager from './AdminUserManager';

const AdminSettings = () => {
  const { currentUser, isAdmin } = useAuth();
  const [settings, setSettings] = useState({
    appName: '',
    primaryColor: '',
    secondaryColor: '',
    monthlyFee: 0,
    paymentInfo: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [isMainAdmin, setIsMainAdmin] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    loadSettings();
    checkAdminPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const appSettings = await settingsService.getSettings();
      setSettings(appSettings);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar configurações',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const checkAdminPermissions = async () => {
    if (currentUser && currentUser.isMainAdmin) {
      setIsMainAdmin(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings({
      ...settings,
      [name]: name === 'monthlyFee' ? parseFloat(value) : value
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Validar campos obrigatórios
      if (!settings.appName || !settings.primaryColor || !settings.secondaryColor) {
        setSnackbar({
          open: true,
          message: 'Por favor, preencha todos os campos obrigatórios',
          severity: 'error'
        });
        return;
      }

      // Validar formato de cor hexadecimal
      const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!hexColorRegex.test(settings.primaryColor) || !hexColorRegex.test(settings.secondaryColor)) {
        setSnackbar({
          open: true,
          message: 'As cores devem estar no formato hexadecimal (ex: #D4AF37)',
          severity: 'error'
        });
        return;
      }

      await settingsService.updateSettings(settings, currentUser?.id);
      
      setSnackbar({
        open: true,
        message: 'Configurações salvas com sucesso',
        severity: 'success'
      });
      
      // Recarregar a página para aplicar as novas configurações
      setTimeout(() => {
        window.location.reload();
      }, 1500);
      
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao salvar configurações',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress sx={{ color: '#D4AF37' }} />
      </Box>
    );
  }

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
        Configurações do Sistema
      </Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          aria-label="configurações tabs"
          sx={{
            '& .MuiTab-root.Mui-selected': { color: '#D4AF37' },
            '& .MuiTabs-indicator': { backgroundColor: '#D4AF37' }
          }}
        >
          <Tab 
            icon={<InfoIcon />} 
            label="Configurações Gerais" 
            iconPosition="start" 
          />
          <Tab 
            icon={<PeopleIcon />} 
            label="Gerenciar Usuários" 
            iconPosition="start" 
          />
        </Tabs>
      </Box>
      
      {/* Painel de Configurações Gerais */}
      {tabValue === 0 && (
        <Paper sx={{ p: 3, mt: 3, borderRadius: 2 }}>
        {!isMainAdmin && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Apenas o administrador principal pode alterar as configurações do sistema.
          </Alert>
        )}
        
        <Grid container spacing={3}>
          {/* Configurações de Aparência */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3, height: '100%' }}>
              <CardHeader 
                title="Aparência" 
                titleTypographyProps={{ variant: 'h6' }}
                avatar={<ColorLensIcon />}
              />
              <Divider />
              <CardContent>
                <TextField
                  label="Nome do Aplicativo"
                  name="appName"
                  value={settings.appName}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  disabled={!isMainAdmin || saving}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <TextFieldsIcon />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <TextField
                  label="Cor Primária"
                  name="primaryColor"
                  value={settings.primaryColor}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  disabled={!isMainAdmin || saving}
                  placeholder="#D4AF37"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box 
                          sx={{ 
                            width: 20, 
                            height: 20, 
                            borderRadius: '50%', 
                            bgcolor: settings.primaryColor || '#D4AF37',
                            border: '1px solid #ccc'
                          }} 
                        />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <TextField
                  label="Cor Secundária"
                  name="secondaryColor"
                  value={settings.secondaryColor}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  disabled={!isMainAdmin || saving}
                  placeholder="#FFFFFF"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box 
                          sx={{ 
                            width: 20, 
                            height: 20, 
                            borderRadius: '50%', 
                            bgcolor: settings.secondaryColor || '#FFFFFF',
                            border: '1px solid #ccc'
                          }} 
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
          
          {/* Configurações de Pagamento */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3, height: '100%' }}>
              <CardHeader 
                title="Pagamento" 
                titleTypographyProps={{ variant: 'h6' }}
                avatar={<MonetizationOnIcon />}
              />
              <Divider />
              <CardContent>
                <TextField
                  label="Mensalidade (R$)"
                  name="monthlyFee"
                  type="number"
                  value={settings.monthlyFee}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  disabled={!isMainAdmin || saving}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        R$
                      </InputAdornment>
                    ),
                  }}
                />
                
                <TextField
                  label="Informações de Pagamento"
                  name="paymentInfo"
                  value={settings.paymentInfo}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  multiline
                  rows={4}
                  disabled={!isMainAdmin || saving}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <InfoIcon sx={{ mt: -3 }} />
                      </InputAdornment>
                    ),
                  }}
                  helperText="Estas informações serão exibidas para os alunos na tela de pagamento"
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={!isMainAdmin || saving}
            sx={{ 
              bgcolor: '#D4AF37', 
              '&:hover': { bgcolor: '#BF9F30' },
              '&.Mui-disabled': { bgcolor: '#E0E0E0' }
            }}
          >
            {saving ? <CircularProgress size={24} color="inherit" /> : 'Salvar Configurações'}
          </Button>
        </Box>
      </Paper>
      )}
      
      {/* Painel de Gerenciamento de Usuários */}
      {tabValue === 1 && <AdminUserManager />}
      
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminSettings;