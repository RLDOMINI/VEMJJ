import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Box, Typography, Paper, Button, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, CircularProgress, Snackbar, Alert, List, ListItem,
  ListItemText, ListItemSecondaryAction, Chip, Divider, FormControlLabel, Switch,
  Grid, Card, CardContent, CardHeader, CardActions
} from '@mui/material';
import { holidayService } from '../../services/storageService';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminHolidayManager = () => {
  const { currentUser, isMainAdmin } = useAuth();
  const [holidays, setHolidays] = useState([]);
  const [specialDays, setSpecialDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('holiday'); // 'holiday' ou 'special'
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    description: ''
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    loadHolidays();
  }, []);

  const loadHolidays = async () => {
    try {
      setLoading(true);
      const allHolidays = await holidayService.getAllHolidays();
      
      // Separar feriados e dias especiais
      const holidays = allHolidays.filter(h => !h.isSpecial);
      const specialDays = allHolidays.filter(h => h.isSpecial);
      
      setHolidays(holidays);
      setSpecialDays(specialDays);
    } catch (error) {
      console.error('Erro ao carregar feriados:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar feriados',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (mode) => {
    setDialogMode(mode);
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      description: ''
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    try {
      if (!formData.date || !formData.description) {
        setSnackbar({
          open: true,
          message: 'Por favor, preencha todos os campos',
          severity: 'error'
        });
        return;
      }
      
      if (dialogMode === 'holiday') {
        await holidayService.addHoliday(formData.date, formData.description);
        setSnackbar({
          open: true,
          message: 'Feriado adicionado com sucesso',
          severity: 'success'
        });
      } else {
        await holidayService.addSpecialDay(formData.date, formData.description);
        setSnackbar({
          open: true,
          message: 'Dia especial adicionado com sucesso',
          severity: 'success'
        });
      }
      
      handleCloseDialog();
      loadHolidays();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao salvar',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await holidayService.removeHoliday(id, currentUser.id);
      setSnackbar({
        open: true,
        message: 'Item removido com sucesso',
        severity: 'success'
      });
      loadHolidays();
    } catch (error) {
      console.error('Erro ao remover:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao remover item',
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Formatar data para exibição
  const formatDate = (dateString) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'dd/MM/yyyy (EEEE)', { locale: ptBR });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
        Gerenciamento de Feriados e Dias Especiais
      </Typography>
      
      <Grid container spacing={3}>
        {/* Feriados */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <CardHeader 
              title="Feriados" 
              sx={{ bgcolor: 'rgba(212, 175, 55, 0.1)', pb: 1 }} 
              action={
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog('holiday')}
                  size="small"
                  sx={{ 
                    bgcolor: '#D4AF37', 
                    '&:hover': { bgcolor: '#BF9F30' },
                    mr: 1
                  }}
                >
                  Adicionar
                </Button>
              }
            />
            <CardContent sx={{ maxHeight: 400, overflow: 'auto' }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  <CircularProgress sx={{ color: '#D4AF37' }} />
                </Box>
              ) : holidays.length > 0 ? (
                <List>
                  {holidays.map((holiday) => (
                    <Box key={holiday.id}>
                      <ListItem>
                        <ListItemText
                          primary={holiday.description}
                          secondary={formatDate(holiday.date)}
                          primaryTypographyProps={{ fontWeight: 'medium' }}
                        />
                        <ListItemSecondaryAction>
                          <IconButton edge="end" onClick={() => handleDelete(holiday.id)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                    </Box>
                  ))}
                </List>
              ) : (
                <Typography variant="body1" sx={{ textAlign: 'center', py: 2 }}>
                  Nenhum feriado cadastrado
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Dias Especiais */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <CardHeader 
              title="Dias Especiais" 
              sx={{ bgcolor: 'rgba(212, 175, 55, 0.1)', pb: 1 }} 
              action={
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog('special')}
                  size="small"
                  sx={{ 
                    bgcolor: '#D4AF37', 
                    '&:hover': { bgcolor: '#BF9F30' },
                    mr: 1
                  }}
                >
                  Adicionar
                </Button>
              }
            />
            <CardContent sx={{ maxHeight: 400, overflow: 'auto' }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  <CircularProgress sx={{ color: '#D4AF37' }} />
                </Box>
              ) : specialDays.length > 0 ? (
                <List>
                  {specialDays.map((day) => (
                    <Box key={day.id}>
                      <ListItem>
                        <ListItemText
                          primary={day.description}
                          secondary={formatDate(day.date)}
                          primaryTypographyProps={{ fontWeight: 'medium' }}
                        />
                        <ListItemSecondaryAction>
                          <IconButton edge="end" onClick={() => handleDelete(day.id)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                    </Box>
                  ))}
                </List>
              ) : (
                <Typography variant="body1" sx={{ textAlign: 'center', py: 2 }}>
                  Nenhum dia especial cadastrado
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Box sx={{ mt: 4 }}>
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Informações
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Feriados:</strong> Dias em que não haverá aula. Estes dias serão bloqueados no sistema de check-in.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Dias Especiais:</strong> Dias que normalmente não teriam aula (como sábados ou domingos), mas que excepcionalmente terão. Estes dias serão liberados no sistema de check-in.
          </Typography>
        </Paper>
      </Box>
      
      {/* Diálogo para adicionar feriado/dia especial */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>
          {dialogMode === 'holiday' ? 'Adicionar Feriado' : 'Adicionar Dia Especial'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ width: 400, p: 1 }}>
            <TextField
              label="Data"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleFormChange}
              fullWidth
              required
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Descrição"
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              fullWidth
              required
              margin="normal"
              placeholder={dialogMode === 'holiday' ? 'Ex: Feriado de Natal' : 'Ex: Aula Especial de Sábado'}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            sx={{ bgcolor: '#D4AF37', '&:hover': { bgcolor: '#BF9F30' } }}
          >
            Adicionar
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar para mensagens */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminHolidayManager;