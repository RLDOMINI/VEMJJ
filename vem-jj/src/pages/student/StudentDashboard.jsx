import { useState, useEffect } from 'react';
import { 
  Box, Typography, Container, Paper, Button, Grid, Card, CardContent,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar,
  List, ListItem, ListItemText, Divider, TextField, AppBar, Toolbar, IconButton,
  Avatar, FormControl, InputLabel, Select, MenuItem, Badge, useMediaQuery, useTheme,
  Menu
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { studentService, checkinService, holidayService } from '../../services/storageService';
import { format, isWeekend, parseISO, isValid, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import LogoutIcon from '@mui/icons-material/Logout';
import EditIcon from '@mui/icons-material/Edit';
import InstagramIcon from '@mui/icons-material/Instagram';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [student, setStudent] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [openCalendar, setOpenCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('20:00');
  const [openTimeDialog, setOpenTimeDialog] = useState(false);
  const [showBirthdayMessage, setShowBirthdayMessage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [classmates, setClassmates] = useState([]);
  const [openClassmatesDialog, setOpenClassmatesDialog] = useState(false);
  const [selectedClassDate, setSelectedClassDate] = useState('');
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [openVemModalitiesDialog, setOpenVemModalitiesDialog] = useState(false);
  const [profileData, setProfileData] = useState({
    phone: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    healthInsurance: '',
    photo: null,
    birthDate: ''
  });
  const [showInstagramLink, setShowInstagramLink] = useState(false);
  const [checkinCount, setCheckinCount] = useState(0);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  useEffect(() => {
    const loadStudentData = async () => {
      try {
        if (currentUser && currentUser.id) {
          // Carregar dados do aluno
          const studentData = await studentService.getStudentById(currentUser.id);
          if (studentData) {
            setStudent(studentData);
            
            // Inicializar dados do perfil
            setProfileData({
              phone: studentData.phone || '',
              emergencyContactName: studentData.emergencyContactName || '',
              emergencyContactPhone: studentData.emergencyContactPhone || '',
              healthInsurance: studentData.healthInsurance || '',
              photo: studentData.photo || null,
              birthDate: studentData.birthDate || ''
            });
            
            // Verificar se é aniversário
            checkBirthday(studentData);
          } else {
            console.error('Dados do aluno não encontrados');
            setError('Não foi possível carregar seus dados. Por favor, faça login novamente.');
          }
          
          // Carregar check-ins do aluno
          const studentCheckins = await checkinService.getStudentCheckins(currentUser.id);
          if (Array.isArray(studentCheckins)) {
            // Filtrar apenas os check-ins aprovados para exibição
            const approvedCheckins = studentCheckins.filter(checkin => checkin.approved);
            setCheckins(approvedCheckins);
            
            // Contar check-ins na faixa atual
            // Assumindo que a faixa atual é a que o aluno possui atualmente
            if (studentData && studentData.beltRank) {
              const currentBeltCheckins = approvedCheckins.filter(checkin => {
                // Aqui poderia ter uma lógica mais complexa para filtrar por data
                // desde a última troca de faixa, mas por simplicidade vamos contar todos
                return true;
              });
              setCheckinCount(currentBeltCheckins.length);
            }
          } else {
            setCheckins([]);
            setCheckinCount(0);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados do aluno:', error);
        setError('Ocorreu um erro ao carregar seus dados. Por favor, tente novamente.');
      }
    };
    
    loadStudentData();
  }, [currentUser]);
  
  const checkBirthday = (studentData) => {
    if (studentData && studentData.birthDate) {
      const birthDate = new Date(studentData.birthDate);
      const today = new Date();
      
      // Comparar apenas dia e mês, ignorando o ano
      if (birthDate.getDate() === today.getDate() && 
          birthDate.getMonth() === today.getMonth()) {
        // É aniversário do aluno
        setShowBirthdayMessage(true);
      }
    }
    
    // Verificar também o localStorage (caso tenha sido definido na página de login)
    const hasBirthdayMessage = localStorage.getItem('birthday_message');
    if (hasBirthdayMessage === 'true') {
      setShowBirthdayMessage(true);
      localStorage.removeItem('birthday_message');
    }
  };
  
  const handleOpenCalendar = () => {
    setOpenCalendar(true);
  };
  
  const handleCloseCalendar = () => {
    setOpenCalendar(false);
  };
  
  const handleCloseTimeDialog = () => {
    setOpenTimeDialog(false);
  };
  
  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };
  
  const handleDateSelect = async (date) => {
    try {
      // Verificar se a data é válida (apenas segunda, quarta e sexta)
      const dateObj = new Date(date);
      const isMonWedFri = [1, 3, 5].includes(dateObj.getDay()); // Segunda, Quarta, Sexta
      
      // Verificar se é feriado
      const holiday = await holidayService.isHoliday(date);
      // Verificar se é dia especial liberado
      const specialDay = await holidayService.isSpecialDay(date);
      
      // Lógica para determinar se a data é válida para check-in
      // Apenas segundas, quartas e sextas são válidas, exceto se for feriado
      // Dias especiais são válidos mesmo não sendo seg/qua/sex
      const isValidDate = (isMonWedFri && !holiday) || specialDay;
      
      if (!isValidDate) {
        setError('Data inválida para check-in. As aulas ocorrem apenas nas segundas, quartas e sextas que não sejam feriados, ou em dias especiais liberados.');
        return;
      }
      
      // Se a data for válida, abrir diálogo para selecionar horário
      setSelectedDate(date);
      setOpenTimeDialog(true);
      handleCloseCalendar();
    } catch (error) {
      console.error('Erro ao verificar data:', error);
      setError('Erro ao verificar disponibilidade da data');
    }
  };
  
  const handleTimeSelect = async (time) => {
    try {
      setSelectedTime(time);
      
      if (!currentUser || !currentUser.id) {
        setError('Usuário não identificado. Por favor, faça login novamente.');
        return;
      }
      
      if (!selectedDate) {
        setError('Data não selecionada. Por favor, selecione uma data válida.');
        return;
      }
      
      // Registrar check-in
      await checkinService.addCheckin(currentUser.id, selectedDate, time);
      
      setSuccess('Check-in realizado com sucesso! Aguardando aprovação do administrador.');
      setOpenTimeDialog(false);
      setShowInstagramLink(true); // Mostrar link para Instagram após check-in
      
      // Recarregar check-ins do aluno
      const studentCheckins = await checkinService.getStudentCheckins(currentUser.id);
      if (Array.isArray(studentCheckins)) {
        // Filtrar apenas os check-ins aprovados para exibição
        const approvedCheckins = studentCheckins.filter(checkin => checkin.approved);
        setCheckins(approvedCheckins);
      } else {
        setCheckins([]);
      }
    } catch (error) {
      console.error('Erro ao fazer check-in:', error);
      setError('Erro ao registrar check-in. Por favor, tente novamente.');
    }
  };
  
  const handleViewClassmates = async (date) => {
    try {
      if (!date) {
        setError('Data inválida para visualizar a turma.');
        return;
      }
      
      setSelectedClassDate(date);
      const studentsInClass = await checkinService.getStudentsByCheckinDate(date);
      
      if (Array.isArray(studentsInClass)) {
        setClassmates(studentsInClass);
      } else {
        setClassmates([]);
      }
      
      setOpenClassmatesDialog(true);
    } catch (error) {
      console.error('Erro ao carregar colegas de classe:', error);
      setError('Erro ao carregar informações da turma. Por favor, tente novamente.');
    }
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
  
  // Função para obter apenas o primeiro e último nome
  const getShortName = (fullName) => {
    if (!fullName) return '';
    const names = fullName.trim().split(' ');
    if (names.length === 1) return names[0];
    return `${names[0]} ${names[names.length - 1]}`;
  };
  
  // Função para lidar com o logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  // Função para abrir o diálogo de edição de perfil
  const handleOpenProfileDialog = () => {
    setOpenProfileDialog(true);
  };
  
  // Função para fechar o diálogo de edição de perfil
  const handleCloseProfileDialog = () => {
    setOpenProfileDialog(false);
  };
  
  // Função para capturar foto
  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({
          ...profileData,
          photo: reader.result
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Função para atualizar dados do perfil
  const handleUpdateProfile = async () => {
    try {
      if (!currentUser || !currentUser.id) {
        setError('Usuário não identificado. Por favor, faça login novamente.');
        return;
      }
      
      // Atualizar dados do aluno
      await studentService.updateStudent(currentUser.id, profileData);
      
      // Atualizar dados locais
      setStudent({
        ...student,
        ...profileData
      });
      
      // Verificar se a data de aniversário foi alterada e se é hoje
      if (profileData.birthDate) {
        const birthDate = new Date(profileData.birthDate);
        const today = new Date();
        
        if (birthDate.getDate() === today.getDate() && 
            birthDate.getMonth() === today.getMonth()) {
          setShowBirthdayMessage(true);
        } else {
          setShowBirthdayMessage(false);
        }
      }
      
      setSuccess('Perfil atualizado com sucesso!');
      setOpenProfileDialog(false);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      setError('Erro ao atualizar perfil. Por favor, tente novamente.');
    }
  };
  
  // Função para lidar com mudanças nos campos do perfil
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value
    });
  };
  
  // Funções adicionais para manipulação de diálogos

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* AppBar com botão de logout */}
      <AppBar position="fixed" sx={{ bgcolor: 'white', color: 'text.primary', boxShadow: 1 }}>
        <Toolbar>
          <Button
            color="inherit"
            onClick={() => setOpenVemModalitiesDialog(true)}
            sx={{ 
              whiteSpace: 'nowrap',
              minWidth: isMobile ? 'auto' : undefined,
              px: isMobile ? 1 : 2,
              textTransform: 'uppercase',
              fontWeight: 'bold',
              position: 'absolute',
              left: 16
            }}
            size={isMobile ? "small" : "medium"}
          >
            {isMobile ? "VEM" : "CONHEÇA O VEM"}
          </Button>
          
          <Typography variant="h6" component="div" sx={{ 
            flexGrow: 1, 
            color: '#D4AF37', 
            fontWeight: 'bold',
            textAlign: 'center'
          }}>
            VEM JJ
          </Typography>
          
          {/* Versão desktop - exibe todos os botões */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Badge 
                badgeContent={checkinCount} 
                color="primary"
                sx={{ 
                  mr: 2,
                  '& .MuiBadge-badge': { bgcolor: '#D4AF37', color: 'white' }
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap'
                  }}
                >
                  CHECK-INS NA FAIXA ATUAL:
                </Typography>
              </Badge>
              
              <Button 
                color="inherit" 
                onClick={handleOpenProfileDialog}
                startIcon={<EditIcon />}
                sx={{
                  whiteSpace: 'nowrap'
                }}
              >
                ALTERAR DADOS
              </Button>
              
              <Button 
                color="inherit" 
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                sx={{ 
                  ml: 1,
                  whiteSpace: 'nowrap'
                }}
              >
                SAIR
              </Button>
            </Box>
          )}
          
          {/* Versão mobile - menu dropdown */}
          {isMobile && (
            <Box sx={{ position: 'relative' }}>
              <IconButton
                color="inherit"
                onClick={() => setOpenMobileMenu(!openMobileMenu)}
                sx={{ ml: 1 }}
              >
                <Badge 
                  badgeContent={checkinCount} 
                  color="primary"
                  sx={{ '& .MuiBadge-badge': { bgcolor: '#D4AF37', color: 'white' } }}
                >
                  <MenuIcon />
                </Badge>
              </IconButton>
              
              {openMobileMenu && (
                <Paper 
                  sx={{ 
                    position: 'absolute', 
                    top: '100%', 
                    right: 0, 
                    mt: 1, 
                    width: 200,
                    zIndex: 1000,
                    boxShadow: 3
                  }}
                >
                  <Box sx={{ p: 1, borderBottom: '1px solid #eee' }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      CHECK-INS NA FAIXA ATUAL: {checkinCount}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1 }}>
                    <Button 
                      fullWidth
                      color="inherit" 
                      onClick={() => {
                        handleOpenProfileDialog();
                        setOpenMobileMenu(false);
                      }}
                      startIcon={<EditIcon />}
                      sx={{ justifyContent: 'flex-start', py: 1 }}
                    >
                      ALTERAR DADOS
                    </Button>
                    
                    <Button 
                      fullWidth
                      color="inherit" 
                      onClick={() => {
                        handleLogout();
                        setOpenMobileMenu(false);
                      }}
                      startIcon={<LogoutIcon />}
                      sx={{ justifyContent: 'flex-start', py: 1 }}
                    >
                      SAIR
                    </Button>
                  </Box>
                </Paper>
              )}
            </Box>
          )}
        </Toolbar>
      </AppBar>
      
      {/* Espaçador para compensar o AppBar fixo */}
      <Toolbar />
      
      <Container maxWidth="md" sx={{ py: 4, flexGrow: 1 }}>
        {/* Conteúdo do dashboard */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
          Bem-vindo, {student?.fullName.split(' ')[0]}!
        </Typography>
        {showBirthdayMessage && (
          <Typography variant="h6" sx={{ color: '#D4AF37', fontWeight: 'medium', mt: 1 }}>
            Feliz Aniversário! Nossa escola ama você! Que Deus lhe abençoe e uma ótima aula!
          </Typography>
        )}
      </Box>
      
      {/* Botão de Check-in e link para Instagram */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<CheckCircleOutlineIcon />}
          onClick={handleOpenCalendar}
          sx={{ 
            bgcolor: '#D4AF37', 
            '&:hover': { bgcolor: '#BF9F30' },
            py: 1.5,
            px: 4,
            borderRadius: 2
          }}
        >
          Fazer Check-in
        </Button>
        
        {showInstagramLink && (
          <Box sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              startIcon={<InstagramIcon />}
              href="https://www.instagram.com/raphaelcleite/"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ 
                borderColor: '#D4AF37', 
                color: '#D4AF37',
                '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' }
              }}
            >
              Siga-nos no Instagram
            </Button>
          </Box>
        )}
      </Box>
      
      {/* Últimos check-ins */}
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          Seus últimos check-ins
        </Typography>
        
        {checkins.length > 0 ? (
          <List>
            {checkins.slice(0, 5).map((checkin) => (
              <Box key={checkin.id}>
                <ListItem>
                  <ListItemText
                    primary={formatDate(checkin.date)}
                    secondary={`Horário: ${checkin.time}`}
                    primaryTypographyProps={{ fontWeight: 'medium' }}
                  />
                  <Button 
                    size="small" 
                    onClick={() => handleViewClassmates(checkin.date)}
                    sx={{ color: '#D4AF37' }}
                  >
                    Ver turma
                  </Button>
                </ListItem>
                <Divider />
              </Box>
            ))}
          </List>
        ) : (
          <Typography variant="body1" sx={{ textAlign: 'center', py: 2 }}>
            Você ainda não fez nenhum check-in
          </Typography>
        )}
      </Paper>
      
      {/* Diálogo para selecionar data */}
      <Dialog open={openCalendar} onClose={handleCloseCalendar}>
        <DialogTitle>Selecione a data para check-in</DialogTitle>
        <DialogContent>
          <Box sx={{ width: 300, p: 1 }}>
            <TextField
              label="Data"
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateSelect(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCalendar}>Cancelar</Button>
        </DialogActions>
      </Dialog>
      
      {/* Diálogo para selecionar horário */}
      <Dialog open={openTimeDialog} onClose={handleCloseTimeDialog}>
        <DialogTitle>Selecione o horário da aula</DialogTitle>
        <DialogContent>
          <Box sx={{ width: 300, p: 1 }}>
            <TextField
              label="Horário"
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseTimeDialog}>Cancelar</Button>
          <Button 
            onClick={() => handleTimeSelect(selectedTime)} 
            variant="contained"
            sx={{ bgcolor: '#D4AF37', '&:hover': { bgcolor: '#BF9F30' } }}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Diálogo para ver colegas de turma */}
      <Dialog open={openClassmatesDialog} onClose={() => setOpenClassmatesDialog(false)}>
        <DialogTitle>Alunos presentes em {formatDate(selectedClassDate)}</DialogTitle>
        <DialogContent>
          {classmates.length > 0 ? (
            <List sx={{ minWidth: 300 }}>
              {classmates.map((student) => (
                <ListItem key={student.id}>
                  <ListItemText primary={student.fullName} />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body1" sx={{ p: 2 }}>
              Nenhum outro aluno fez check-in nesta data.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenClassmatesDialog(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar para mensagens */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar open={!!success} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>
      
      {/* Diálogo para editar perfil */}
      <Dialog open={openProfileDialog} onClose={handleCloseProfileDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Editar Perfil</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', my: 3 }}>
            <Box
              component="div"
              sx={{
                width: 150,
                height: 150,
                borderRadius: '50%',
                bgcolor: '#f0f0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                border: '2px dashed #D4AF37',
                overflow: 'hidden',
                mb: 2
              }}
            >
              {profileData.photo ? (
                <img src={profileData.photo} alt="Foto do perfil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <CameraAltIcon sx={{ fontSize: 50, color: '#D4AF37' }} />
              )}
            </Box>
            <Button
              variant="contained"
              component="label"
              startIcon={<CameraAltIcon />}
              sx={{
                bgcolor: '#D4AF37',
                color: 'white',
                '&:hover': { bgcolor: '#BF9F30' }
              }}
            >
              Atualizar Foto
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoCapture}
              />
            </Button>
          </Box>
          
          <TextField
            label="Telefone de Contato"
            name="phone"
            value={profileData.phone}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
            placeholder="(00) 00000-0000"
          />
          
          <TextField
            label="Nome do Contato de Emergência"
            name="emergencyContactName"
            value={profileData.emergencyContactName}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
          />
          
          <TextField
            label="Telefone do Contato de Emergência"
            name="emergencyContactPhone"
            value={profileData.emergencyContactPhone}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
            placeholder="(00) 00000-0000"
          />
          
          <TextField
            label="Plano de Saúde"
            name="healthInsurance"
            value={profileData.healthInsurance}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
            placeholder="Deixe em branco se não possuir"
          />
          
          <TextField
            label="Data de Aniversário"
            name="birthDate"
            type="date"
            value={profileData.birthDate}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseProfileDialog}>Cancelar</Button>
          <Button 
            onClick={handleUpdateProfile} 
            variant="contained"
            sx={{ bgcolor: '#D4AF37', '&:hover': { bgcolor: '#BF9F30' } }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Caixa de avisos no final da página */}
      <Paper elevation={2} sx={{ p: 3, mt: 4, borderRadius: 2, width: '100%' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#D4AF37' }}>
          Avisos Importantes:
        </Typography>
        <List dense sx={{ pl: 1 }}>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Para que haja aula são necessários 2 alunos." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• O uso de Rasguard é obrigatório." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• É importante estar com as unhas cortadas." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Evite pisar fora do tatame descalço." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Não é permitido o uso de brincos, anéis, alianças e cordões." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Ao entrar no tatame, cumprimente seus colegas de treino por ordem de graduação." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• É recomendável que os kimonos sejam lavados a cada duas aulas." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Os kimonos da igreja devem ser devolvidos depois de 6 meses de uso." />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText primary="• Tenha cuidado com seu colega de treino." />  
          </ListItem>
          <Divider sx={{ my: 1 }} />
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText 
              primary="• O Valor da mensalidade é de R$100,77" 
              primaryTypographyProps={{ fontWeight: 'medium', color: '#D4AF37' }}
            />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText 
              primary="• O Pix deve ser feito para o CNPJ da igreja. Nº: 88888" 
              primaryTypographyProps={{ fontWeight: 'medium' }}
            />  
          </ListItem>
          <ListItem sx={{ py: 0.5 }}>
            <ListItemText 
              primary="• O Comprovante deve ser enviado para o professor" 
              primaryTypographyProps={{ fontWeight: 'medium' }}
            />  
          </ListItem>
        </List>
      </Paper>
      
    {/* Diálogo para conhecer outras modalidades do VEM */}
      <Dialog 
        open={openVemModalitiesDialog} 
        onClose={() => setOpenVemModalitiesDialog(false)} 
        maxWidth="sm" 
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold', color: '#D4AF37' }}>
          CONHEÇA OUTRAS MODALIDADES DO MINISTÉRIO VEM
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de Corrida
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de Futebol
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de Trilha
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de Pedal
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de JiuJitsu Masculino
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de JiuJitsu Feminino
            </Button>
            
            <Button
              variant="contained"
              fullWidth
              onClick={() => window.open('https://chat.whatsapp.com/B9pUtyO5LCa2ipjG3lDxOG', '_blank')}
              sx={{ 
                bgcolor: '#D4AF37', 
                '&:hover': { bgcolor: '#BF9F30' },
                py: 1.5,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}
            >
              Equipe de Tênis
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenVemModalitiesDialog(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>
      </Container>
    </Box>
  );
};

export default StudentDashboard;