import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, CircularProgress, Snackbar, Alert,
  Chip, Avatar, Tooltip, InputAdornment, TablePagination, FormControlLabel, Switch
} from '@mui/material';
import { studentService } from '../../services/storageService';
import { useAuth } from '../../contexts/AuthContext';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminStudentList = () => {
  const { currentUser, isMainAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('add'); // 'add' ou 'edit'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showInactive, setShowInactive] = useState(false);
  
  // Paginação
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Formulário
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    gender: '',
    birthDate: '',
    healthInsurance: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    bloodType: '',
    password: '',
    active: true
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const allStudents = await studentService.getAllStudents();
      setStudents(allStudents);
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar lista de alunos',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddDialog = () => {
    setDialogMode('add');
    setFormData({
      fullName: '',
      phone: '',
      gender: '',
      birthDate: '',
      healthInsurance: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      bloodType: '',
      password: '',
      active: true
    });
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (student) => {
    setDialogMode('edit');
    setSelectedStudent(student);
    setFormData({
      fullName: student.fullName || '',
      phone: student.phone || '',
      gender: student.gender || '',
      birthDate: student.birthDate || '',
      healthInsurance: student.healthInsurance || '',
      emergencyContactName: student.emergencyContactName || '',
      emergencyContactPhone: student.emergencyContactPhone || '',
      bloodType: student.bloodType || '',
      password: student.password || '',
      active: student.active !== false
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleFormChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async () => {
    try {
      if (dialogMode === 'add') {
        // Adicionar novo aluno
        await studentService.addStudent({
          ...formData,
          forceAdd: true // Permitir adicionar mesmo se houver duplicação
        });
        setSnackbar({
          open: true,
          message: 'Aluno adicionado com sucesso',
          severity: 'success'
        });
      } else {
        // Atualizar aluno existente
        await studentService.updateStudent(selectedStudent.id, formData);
        setSnackbar({
          open: true,
          message: 'Aluno atualizado com sucesso',
          severity: 'success'
        });
      }
      
      handleCloseDialog();
      loadStudents();
    } catch (error) {
      console.error('Erro ao salvar aluno:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao salvar aluno',
        severity: 'error'
      });
    }
  };

  const handleToggleActive = async (student) => {
    try {
      await studentService.updateStudent(student.id, { active: !student.active });
      setSnackbar({
        open: true,
        message: `Aluno ${student.active ? 'desativado' : 'ativado'} com sucesso`,
        severity: 'success'
      });
      loadStudents();
    } catch (error) {
      console.error('Erro ao alterar status do aluno:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Erro ao alterar status do aluno',
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Filtrar alunos
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.id.includes(searchTerm);
    const matchesStatus = showInactive ? true : student.active !== false;
    return matchesSearch && matchesStatus;
  });

  // Paginação
  const paginatedStudents = filteredStudents.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
        Gerenciamento de Alunos
      </Typography>
      
      <Paper sx={{ p: 2, mb: 3, maxWidth: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <TextField
            placeholder="Buscar por nome ou matrícula"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  color="primary"
                />
              }
              label="Mostrar inativos"
            />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddDialog}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' }
              }}
            >
              Novo Aluno
            </Button>
          </Box>
        </Box>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress sx={{ color: '#D4AF37' }} />
          </Box>
        ) : (
          <>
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
                    <TableCell>Matrícula</TableCell>
                    <TableCell>Nome</TableCell>
                    <TableCell>Telefone</TableCell>
                    <TableCell>Gênero</TableCell>
                    <TableCell>Data de Cadastro</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedStudents.length > 0 ? (
                    paginatedStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>{student.id}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar 
                              src={student.photo} 
                              alt={student.fullName}
                              sx={{ mr: 1, width: 32, height: 32 }}
                            >
                              {student.fullName.charAt(0)}
                            </Avatar>
                            {student.fullName}
                          </Box>
                        </TableCell>
                        <TableCell>{student.phone}</TableCell>
                        <TableCell>{student.gender === 'masculino' ? 'Masculino' : 'Feminino'}</TableCell>
                        <TableCell>
                          {student.registrationDate ? 
                            format(new Date(student.registrationDate), 'dd/MM/yyyy', { locale: ptBR }) : 
                            'N/A'}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={student.active !== false ? 'Ativo' : 'Inativo'}
                            color={student.active !== false ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Editar">
                            <IconButton onClick={() => handleOpenEditDialog(student)} size="small">
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={student.active !== false ? 'Desativar' : 'Ativar'}>
                            <IconButton 
                              onClick={() => handleToggleActive(student)} 
                              size="small"
                              color={student.active !== false ? 'error' : 'success'}
                            >
                              {student.active !== false ? 
                                <CancelIcon fontSize="small" /> : 
                                <CheckCircleIcon fontSize="small" />}
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        Nenhum aluno encontrado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredStudents.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Itens por página:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
            />
          </>
        )}
      </Paper>
      
      {/* Diálogo para adicionar/editar aluno */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {dialogMode === 'add' ? 'Adicionar Novo Aluno' : 'Editar Aluno'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, p: 1 }}>
            <TextField
              label="Nome Completo"
              name="fullName"
              value={formData.fullName}
              onChange={handleFormChange}
              fullWidth
              required
              margin="normal"
            />
            <TextField
              label="Telefone"
              name="phone"
              value={formData.phone}
              onChange={handleFormChange}
              fullWidth
              required
              margin="normal"
            />
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Gênero</InputLabel>
              <Select
                name="gender"
                value={formData.gender}
                onChange={handleFormChange}
                label="Gênero"
              >
                <MenuItem value="">Selecione</MenuItem>
                <MenuItem value="masculino">Masculino</MenuItem>
                <MenuItem value="feminino">Feminino</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Data de Nascimento"
              name="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={handleFormChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Plano de Saúde"
              name="healthInsurance"
              value={formData.healthInsurance}
              onChange={handleFormChange}
              fullWidth
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Tipo Sanguíneo</InputLabel>
              <Select
                name="bloodType"
                value={formData.bloodType}
                onChange={handleFormChange}
                label="Tipo Sanguíneo"
              >
                <MenuItem value="">Selecione</MenuItem>
                <MenuItem value="A+">A+</MenuItem>
                <MenuItem value="A-">A-</MenuItem>
                <MenuItem value="B+">B+</MenuItem>
                <MenuItem value="B-">B-</MenuItem>
                <MenuItem value="AB+">AB+</MenuItem>
                <MenuItem value="AB-">AB-</MenuItem>
                <MenuItem value="O+">O+</MenuItem>
                <MenuItem value="O-">O-</MenuItem>
                <MenuItem value="Não sei">Não sei</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Nome do Contato de Emergência"
              name="emergencyContactName"
              value={formData.emergencyContactName}
              onChange={handleFormChange}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Telefone do Contato de Emergência"
              name="emergencyContactPhone"
              value={formData.emergencyContactPhone}
              onChange={handleFormChange}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Senha"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleFormChange}
              fullWidth
              required={dialogMode === 'add'}
              margin="normal"
              helperText={dialogMode === 'edit' ? 'Deixe em branco para manter a senha atual' : ''}
            />
            <FormControlLabel
              control={
                <Switch
                  name="active"
                  checked={formData.active}
                  onChange={handleFormChange}
                  color="primary"
                />
              }
              label="Aluno Ativo"
              sx={{ mt: 2 }}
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
            {dialogMode === 'add' ? 'Adicionar' : 'Salvar'}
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

export default AdminStudentList;