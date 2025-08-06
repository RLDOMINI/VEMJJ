import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, CircularProgress, Snackbar, Alert, Avatar, Tooltip, Chip,
  TextField, InputAdornment, TablePagination
} from '@mui/material';
import { checkinService, studentService } from '../../services/storageService';
import SearchIcon from '@mui/icons-material/Search';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminApprovedCheckins = () => {
  const [approvedCheckins, setApprovedCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  
  // Paginação
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  useEffect(() => {
    loadApprovedCheckins();
  }, []);

  const loadApprovedCheckins = async () => {
    try {
      setLoading(true);
      const checkins = await checkinService.getApprovedCheckins();
      
      // Adicionar informações do aluno para cada check-in
      const checkinsWithStudentInfo = await Promise.all(
        checkins.map(async (checkin) => {
          const student = await studentService.getStudentById(checkin.studentId);
          return {
            ...checkin,
            studentName: student ? student.fullName : 'Aluno não encontrado',
            studentPhoto: student ? student.photo : null
          };
        })
      );
      
      // Ordenar por data mais recente
      const sortedCheckins = checkinsWithStudentInfo.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );
      
      setApprovedCheckins(sortedCheckins);
    } catch (error) {
      console.error('Erro ao carregar check-ins aprovados:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar check-ins aprovados',
        severity: 'error'
      });
    } finally {
      setLoading(false);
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

  // Formatar data para exibição
  const formatDate = (dateString) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'dd/MM/yyyy (EEEE)', { locale: ptBR });
    } catch (error) {
      return dateString;
    }
  };

  // Filtrar check-ins
  const filteredCheckins = approvedCheckins.filter(checkin => {
    return checkin.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           checkin.studentId.includes(searchTerm) ||
           formatDate(checkin.date).toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Paginação
  const paginatedCheckins = filteredCheckins.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
        Histórico de Check-ins Aprovados
      </Typography>
      
      <Paper sx={{ p: 2, mb: 3, maxWidth: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <TextField
            placeholder="Buscar por nome, matrícula ou data"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: { xs: '100%', sm: 300 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Button 
            onClick={loadApprovedCheckins}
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
                    <TableCell>Aluno</TableCell>
                    <TableCell>Data da Aula</TableCell>
                    <TableCell>Horário</TableCell>
                    <TableCell>Data de Aprovação</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedCheckins.length > 0 ? (
                    paginatedCheckins.map((checkin) => (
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
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        Nenhum check-in aprovado encontrado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredCheckins.length}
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

      {/* Snackbar para mensagens */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminApprovedCheckins;