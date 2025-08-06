import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, CircularProgress, Snackbar, Alert,
  Chip, Avatar, Tooltip, InputAdornment, TablePagination, FormControlLabel, Switch
} from '@mui/material';
import { studentService } from '../../services/storageService';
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
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('add'); // 'add' ou 'edit'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showInactive, setShowInactive] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, student: null });
  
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
    console.log('AdminStudentList - Componente montado, iniciando carregamento de alunos');
    // Inicializar o carregamento com um pequeno delay para garantir que o componente esteja montado
    const initTimeout = setTimeout(() => {
      loadStudents();
    }, 100);
    
    // Adicionar um mecanismo de retry caso o carregamento inicial falhe
    const retryTimeout = setTimeout(() => {
      if (loading && students.length === 0) {
        console.log('Tentando carregar alunos novamente após timeout...');
        loadStudents();
      }
    }, 3000); // Tentar novamente após 3 segundos se ainda estiver carregando
    
    return () => {
      console.log('AdminStudentList - Componente desmontado, limpando timeouts');
      clearTimeout(initTimeout);
      clearTimeout(retryTimeout);
    };
  }, []);
  
  // Função para recarregar os dados caso ocorra algum erro
  const retryLoadStudents = () => {
    setLoading(true);
    loadStudents();
  };

  const loadStudents = async () => {
    console.log('AdminStudentList - Iniciando carregamento de alunos');
    try {
      setLoading(true);
      
      // Verificar se o serviço de armazenamento está disponível
      if (!studentService || typeof studentService.getAllStudents !== 'function') {
        console.error('AdminStudentList - Serviço de alunos não disponível ou método getAllStudents não encontrado');
        throw new Error('Serviço de alunos não disponível');
      }
      
      // Tentar obter os dados dos alunos
      let allStudents = [];
      try {
        console.log('AdminStudentList - Chamando studentService.getAllStudents()');
        allStudents = await studentService.getAllStudents();
        console.log('AdminStudentList - Dados recebidos:', allStudents ? `${allStudents.length} alunos` : 'Nenhum dado');
      } catch (fetchError) {
        console.error('AdminStudentList - Erro ao buscar alunos:', fetchError);
        throw new Error('Falha ao buscar dados dos alunos: ' + (fetchError.message || 'Erro desconhecido'));
      }
      
      // Verificar se os dados foram carregados corretamente
      if (allStudents === null || allStudents === undefined) {
        console.error('AdminStudentList - Dados de alunos não encontrados');
        setSnackbar({
          open: true,
          message: 'Erro ao carregar dados de alunos. Tente novamente.',
          severity: 'error'
        });
        setStudents([]);
        setLoading(false);
        return;
      }
      
      if (!Array.isArray(allStudents)) {
        console.error('AdminStudentList - Dados de alunos inválidos:', typeof allStudents);
        // Tentar converter para array se possível
        try {
          if (typeof allStudents === 'object') {
            allStudents = Object.values(allStudents);
            console.log('AdminStudentList - Convertido objeto para array com', allStudents.length, 'itens');
          } else {
            throw new Error('Formato inválido');
          }
        } catch (conversionError) {
          console.error('AdminStudentList - Erro ao converter dados:', conversionError);
          setSnackbar({
            open: true,
            message: 'Erro ao carregar dados de alunos. Formato inválido.',
            severity: 'error'
          });
          setStudents([]);
          setLoading(false);
          return;
        }
      }
      
      // Garantir que temos um array válido mesmo que vazio
      console.log('AdminStudentList - Atualizando estado com', allStudents.length, 'alunos');
      setStudents(allStudents);
      setLoading(false);
    } catch (error) {
      console.error('AdminStudentList - Erro ao carregar alunos:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar lista de alunos. Clique em "Tentar novamente".',
        severity: 'error'
      });
      // Garantir que o estado de students seja inicializado como um array vazio
      // para evitar erros de renderização
      setStudents([]);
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
        message: 'Erro ao alterar status do aluno',
        severity: 'error'
      });
    }
  };

  // Funções para gerenciar o diálogo de exclusão
  const handleOpenDeleteDialog = (student) => {
    if (student.active === false) {
      setDeleteDialog({ open: true, student });
    } else {
      setSnackbar({
        open: true,
        message: 'Apenas alunos inativos podem ser excluídos',
        severity: 'warning'
      });
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, student: null });
  };

  const handleDeleteStudent = async () => {
    try {
      if (deleteDialog.student) {
        await studentService.deleteStudent(deleteDialog.student.id);
        setSnackbar({
          open: true,
          message: 'Aluno excluído com sucesso',
          severity: 'success'
        });
        loadStudents();
      }
    } catch (error) {
      console.error('Erro ao excluir aluno:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao excluir aluno',
        severity: 'error'
      });
    } finally {
      handleCloseDeleteDialog();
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

  // Filtrar alunos com tratamento seguro para evitar erros
  const filteredStudents = React.useMemo(() => {
    try {
      if (!Array.isArray(students)) {
        console.error('AdminStudentList - students não é um array:', students);
        return [];
      }
      
      return students.filter(student => {
        if (!student) return false;
        
        // Verificar se as propriedades existem antes de usá-las
        const fullName = student.fullName || '';
        const id = student.id || '';
        const searchTermLower = (searchTerm || '').toLowerCase();
        
        const matchesSearch = fullName.toLowerCase().includes(searchTermLower) ||
                             id.toString().includes(searchTermLower);
        const matchesStatus = showInactive ? true : student.active !== false;
        return matchesSearch && matchesStatus;
      });
    } catch (error) {
      console.error('AdminStudentList - Erro ao filtrar alunos:', error);
      return [];
    }
  }, [students, searchTerm, showInactive]);

  // Paginação com tratamento seguro
  const paginatedStudents = React.useMemo(() => {
    try {
      if (!Array.isArray(filteredStudents)) return [];
      const start = page * rowsPerPage;
      const end = start + rowsPerPage;
      return filteredStudents.slice(start, end);
    } catch (error) {
      console.error('AdminStudentList - Erro ao paginar alunos:', error);
      return [];
    }
  }, [filteredStudents, page, rowsPerPage]);

  // Renderização segura para evitar erros de referência nula
  const safeRender = () => {
    try {
      return (
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
            Gerenciamento de Alunos
          </Typography>
          
          <Paper sx={{ p: 2, mb: 3 }}>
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
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3, flexDirection: 'column', alignItems: 'center' }}>
                <CircularProgress sx={{ color: '#D4AF37', mb: 2 }} />
                <Typography variant="body2" sx={{ mb: 2 }}>Carregando lista de alunos...</Typography>
              </Box>
            ) : students.length === 0 && searchTerm === '' && !showInactive ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3, flexDirection: 'column', alignItems: 'center' }}>
                <Typography variant="body1" sx={{ mb: 2 }}>Não foi possível carregar a lista de alunos.</Typography>
                <Button 
                  variant="contained" 
                  onClick={retryLoadStudents}
                  sx={{ bgcolor: '#D4AF37', '&:hover': { bgcolor: '#BF9F30' } }}
                >
                  Tentar novamente
                </Button>
              </Box>
            ) : (
              <>
                <TableContainer>
                  <Table>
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
                      {paginatedStudents && paginatedStudents.length > 0 ? (
                        paginatedStudents.map((student) => (
                          <TableRow key={student.id || `row-${Math.random()}`}>
                            <TableCell>{student.id || 'N/A'}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar 
                                  src={student.photo} 
                                  alt={student.fullName || 'Aluno'}
                                  sx={{ mr: 1, width: 32, height: 32 }}
                                >
                                  {(student.fullName || 'A').charAt(0)}
                                </Avatar>
                                {student.fullName || 'Nome não disponível'}
                              </Box>
                            </TableCell>
                            <TableCell>{student.phone || 'N/A'}</TableCell>
                            <TableCell>{student.gender === 'masculino' ? 'Masculino' : student.gender === 'feminino' ? 'Feminino' : 'N/A'}</TableCell>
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
                              <Tooltip title="Excluir Aluno">
                                <IconButton 
                                  onClick={() => handleOpenDeleteDialog(student)} 
                                  size="small"
                                  color="error"
                                  disabled={student.active !== false ? true : false}
                                >
                                  <DeleteIcon fontSize="small" />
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
                  count={filteredStudents ? filteredStudents.length : 0}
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
        </Box>
      );
    } catch (renderError) {
      console.error('Erro ao renderizar AdminStudentList:', renderError);
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Erro ao carregar o componente
          </Typography>
          <Typography variant="body1" paragraph>
            Ocorreu um erro ao renderizar a lista de alunos. Por favor, tente novamente.
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={retryLoadStudents}
            sx={{ mt: 2 }}
          >
            Tentar novamente
          </Button>
        </Box>
      );
    }
  };

  return (
    <>
      {safeRender()}
      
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
                value={formData.bloodType || ''}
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
      
      {/* Diálogo de confirmação para exclusão */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja excluir o cadastro do aluno {deleteDialog.student?.fullName}? Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteStudent} color="error" autoFocus>
            Sim, Excluir
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para mensagens */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>  
  );
};

export default AdminStudentList;