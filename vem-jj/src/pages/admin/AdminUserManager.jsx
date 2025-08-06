import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, CircularProgress, Snackbar, Alert,
  Grid, Card, CardContent, CardHeader, Divider, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem, List,
  ListItem, ListItemText, ListItemSecondaryAction, Tooltip
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/storageService';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

const AdminUserManager = () => {
  const { currentUser, isMainAdmin } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    password: '',
    role: 'collaborator'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [confirmDeleteDialog, setConfirmDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const adminList = await userService.getAllAdmins();
      const collabList = await userService.getAllCollaborators();
      setAdmins(adminList);
      setCollaborators(collabList);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar usuários',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setNewUser({
      name: '',
      username: '',
      password: '',
      role: 'collaborator'
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setShowPassword(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser({
      ...newUser,
      [name]: value
    });
  };

  const handleAddUser = async () => {
    try {
      // Validar campos
      if (!newUser.name || !newUser.username || !newUser.password) {
        setSnackbar({
          open: true,
          message: 'Por favor, preencha todos os campos',
          severity: 'error'
        });
        return;
      }

      // Verificar se o username já existe
      const adminExists = admins.some(admin => admin.username === newUser.username);
      const collabExists = collaborators.some(collab => collab.username === newUser.username);

      if (adminExists || collabExists) {
        setSnackbar({
          open: true,
          message: 'Este nome de usuário já está em uso',
          severity: 'error'
        });
        return;
      }

      if (newUser.role === 'admin') {
        // Apenas o admin principal pode adicionar novos admins
        if (!currentUser.isMainAdmin) {
          setSnackbar({
            open: true,
            message: 'Apenas o administrador principal pode adicionar novos administradores',
            severity: 'error'
          });
          return;
        }

        await userService.addAdmin({
          name: newUser.name,
          username: newUser.username,
          password: newUser.password
        }, currentUser.id);

        setSnackbar({
          open: true,
          message: 'Administrador adicionado com sucesso',
          severity: 'success'
        });
      } else {
        await userService.addCollaborator({
          name: newUser.name,
          username: newUser.username,
          password: newUser.password
        });

        setSnackbar({
          open: true,
          message: 'Colaborador adicionado com sucesso',
          severity: 'success'
        });
      }

      handleCloseDialog();
      loadUsers();
    } catch (error) {
      console.error('Erro ao adicionar usuário:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao adicionar usuário',
        severity: 'error'
      });
    }
  };

  const handleDeleteClick = (user, role) => {
    setUserToDelete({ ...user, role });
    setConfirmDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      if (!userToDelete) return;

      // Verificar se está tentando excluir o admin principal
      if (userToDelete.role === 'admin' && userToDelete.isMainAdmin) {
        setSnackbar({
          open: true,
          message: 'O administrador principal não pode ser removido',
          severity: 'error'
        });
        setConfirmDeleteDialog(false);
        return;
      }

      // Verificar se o usuário atual é o admin principal
      if (!currentUser.isMainAdmin) {
        setSnackbar({
          open: true,
          message: 'Apenas o administrador principal pode remover usuários',
          severity: 'error'
        });
        setConfirmDeleteDialog(false);
        return;
      }

      await userService.removeUser(userToDelete.id, userToDelete.role, currentUser.id);

      setSnackbar({
        open: true,
        message: `${userToDelete.role === 'admin' ? 'Administrador' : 'Colaborador'} removido com sucesso`,
        severity: 'success'
      });

      loadUsers();
    } catch (error) {
      console.error('Erro ao remover usuário:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao remover usuário',
        severity: 'error'
      });
    } finally {
      setConfirmDeleteDialog(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress sx={{ color: '#D4AF37' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
        Gerenciamento de Usuários
      </Typography>
      
      <Paper sx={{ p: 3, mt: 3, borderRadius: 2 }}>
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Usuários do Sistema
          </Typography>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleOpenDialog}
            sx={{ 
              bgcolor: '#D4AF37', 
              '&:hover': { bgcolor: '#BF9F30' }
            }}
          >
            Adicionar Usuário
          </Button>
        </Box>
        
        <Grid container spacing={3}>
          {/* Lista de Administradores */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3 }}>
              <CardHeader 
                title="Administradores" 
                titleTypographyProps={{ variant: 'h6' }}
                avatar={<AdminPanelSettingsIcon />}
              />
              <Divider />
              <CardContent>
                {admins.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhum administrador encontrado.
                  </Typography>
                ) : (
                  <List>
                    {admins.map((admin) => (
                      <ListItem key={admin.id} divider>
                        <ListItemText
                          primary={admin.name}
                          secondary={
                            <>
                              <Typography component="span" variant="body2" color="text.primary">
                                {admin.username}
                              </Typography>
                              {admin.isMainAdmin && (
                                <Typography component="span" variant="body2" color="primary" sx={{ ml: 1 }}>
                                  (Administrador Principal)
                                </Typography>
                              )}
                            </>
                          }
                        />
                        <ListItemSecondaryAction>
                          {!admin.isMainAdmin && (
                            <Tooltip title="Remover">
                              <IconButton 
                                edge="end" 
                                onClick={() => handleDeleteClick(admin, 'admin')}
                                disabled={!currentUser.isMainAdmin}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
          
          {/* Lista de Colaboradores */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3 }}>
              <CardHeader 
                title="Colaboradores" 
                titleTypographyProps={{ variant: 'h6' }}
                avatar={<SupervisorAccountIcon />}
              />
              <Divider />
              <CardContent>
                {collaborators.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhum colaborador encontrado.
                  </Typography>
                ) : (
                  <List>
                    {collaborators.map((collab) => (
                      <ListItem key={collab.id} divider>
                        <ListItemText
                          primary={collab.name}
                          secondary={collab.username}
                        />
                        <ListItemSecondaryAction>
                          <Tooltip title="Remover">
                            <IconButton 
                              edge="end" 
                              onClick={() => handleDeleteClick(collab, 'collaborator')}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Diálogo para adicionar novo usuário */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Adicionar Novo Usuário</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="name"
            label="Nome Completo"
            type="text"
            fullWidth
            variant="outlined"
            value={newUser.name}
            onChange={handleInputChange}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            margin="dense"
            name="username"
            label="Nome de Usuário"
            type="text"
            fullWidth
            variant="outlined"
            value={newUser.username}
            onChange={handleInputChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            name="password"
            label="Senha"
            type={showPassword ? "text" : "password"}
            fullWidth
            variant="outlined"
            value={newUser.password}
            onChange={handleInputChange}
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <IconButton
                  aria-label="toggle password visibility"
                  onClick={toggleShowPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              ),
            }}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel id="role-select-label">Tipo de Usuário</InputLabel>
            <Select
              labelId="role-select-label"
              name="role"
              value={newUser.role}
              label="Tipo de Usuário"
              onChange={handleInputChange}
              disabled={!currentUser.isMainAdmin && newUser.role === 'admin'}
            >
              <MenuItem value="collaborator">Colaborador (Apenas Consulta)</MenuItem>
              <MenuItem value="admin" disabled={!currentUser.isMainAdmin}>
                Administrador (Acesso Total)
              </MenuItem>
            </Select>
          </FormControl>
          
          {newUser.role === 'admin' && !currentUser.isMainAdmin && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Apenas o administrador principal pode adicionar novos administradores.
            </Alert>
          )}
          
          {newUser.role === 'admin' && currentUser.isMainAdmin && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Novos administradores não poderão excluir o administrador principal.
            </Alert>
          )}
          
          {newUser.role === 'collaborator' && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Colaboradores têm acesso apenas para consulta e não podem fazer alterações no sistema.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            Cancelar
          </Button>
          <Button 
            onClick={handleAddUser} 
            variant="contained"
            sx={{ 
              bgcolor: '#D4AF37', 
              '&:hover': { bgcolor: '#BF9F30' }
            }}
          >
            Adicionar
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Diálogo de confirmação para excluir usuário */}
      <Dialog open={confirmDeleteDialog} onClose={() => setConfirmDeleteDialog(false)}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir o {userToDelete?.role === 'admin' ? 'administrador' : 'colaborador'} <strong>{userToDelete?.name}</strong>?
          </Typography>
          <Typography variant="body2" color="error" sx={{ mt: 1 }}>
            Esta ação não pode ser desfeita.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteDialog(false)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminUserManager;