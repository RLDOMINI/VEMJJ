import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, CircularProgress, Snackbar, Alert, Avatar, Tooltip, Chip,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { checkinService, studentService } from '../../services/storageService';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminCheckinManager = () => {
  const { currentUser, isMainAdmin } = useAuth();
  const [pendingCheckins, setPendingCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, checkinId: null });
  
  useEffect(() => {
    loadPendingCheckins();
  }, []);

  const loadPendingCheckins = async () => {
    try {
      setLoading(true);
      const checkins = await checkinService.getPendingCheckins();
      setPendingCheckins(checkins);
    } catch (error) {
      console.error('Erro ao carregar check-ins pendentes:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar check-ins pendentes',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCheckin = async (checkinId) => {
    try {
      await checkinService.approveCheckin(checkinId);
      setSnackbar({
        open: true,
        message: 'Check-in aprovado com sucesso',
        severity: 'success'
      });
      loadPendingCheckins(); // Recarregar a lista
    } catch (error) {
      console.error('Erro ao aprovar check-in:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao aprovar check-in',
        severity: 'error'
      });
    }
  };

  const handleOpenDeleteDialog = (checkinId) => {
    setDeleteDialog({ open: true, checkinId });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, checkinId: null });
  };

  const handleDeleteCheckin = async () => {
    try {
      if (deleteDialog.checkinId) {
        await checkinService.deleteCheckin(deleteDialog.checkinId, currentUser.id);
        setSnackbar({
          open: true,
          message: 'Check-in excluído com sucesso',
          severity: 'success'
        });
        loadPendingCheckins(); // Recarregar a lista
      }
    } catch (error) {
      console.error('Erro ao excluir check-in:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao excluir check-in',
        severity: 'error'
      });
    } finally {
      handleCloseDeleteDialog();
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
        Gerenciamento de Check-ins
      </Typography>
      
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Check-ins Pendentes de Aprovação
          </Typography>
          <Button 
            onClick={loadPendingCheckins}
            sx={{ color: '#D4AF37' }}
          >
            Atualizar
          </Button>
        </Box>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress sx={{ color: '#D4AF37' }} />
          </Box>
        ) : (
          <TableContainer sx={{ 
              overflowX: 'auto', 
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
              maxWidth: '100%',
              width: '100%',
              maxHeight: '70vh',
              touchAction: 'pan-x pan-y pinch-zoom',
              '& .MuiTable-root': {
                minWidth: 650,
                width: 'auto',
                tableLayout: 'auto'
              }
            }}>
              <Table sx={{ 
              minWidth: 650,
              tableLayout: 'auto',
              width: '100%'
            }}>
              <TableHead>
                <TableRow>
                  <TableCell>Aluno</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>Horário</TableCell>
                  <TableCell>Data do Check-in</TableCell>
                  <TableCell align="center">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingCheckins.length > 0 ? (
                  pendingCheckins.map((checkin) => (
                    <TableRow key={checkin.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar 
                            src={checkin.studentPhoto} 
                            alt={checkin.studentName}
                            sx={{ mr: 1, width: 32, height: 32 }}
                          >
                            {checkin.studentName.charAt(0)}
                          </Avatar>
                          {checkin.studentName}
                        </Box>
                      </TableCell>
                      <TableCell>{formatDate(checkin.date)}</TableCell>
                      <TableCell>{checkin.time}</TableCell>
                      <TableCell>
                        {format(new Date(checkin.timestamp), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Aprovar Check-in">
                          <IconButton 
                            onClick={() => handleApproveCheckin(checkin.id)} 
                            color="success"
                            size="small"
                          >
                            <CheckCircleIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir Check-in">
                          <IconButton 
                            onClick={() => handleOpenDeleteDialog(checkin.id)} 
                            color="error"
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      Não há check-ins pendentes de aprovação
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Diálogo de confirmação para exclusão */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja excluir este check-in? Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteCheckin} color="error" autoFocus>
            Excluir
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

export default AdminCheckinManager;