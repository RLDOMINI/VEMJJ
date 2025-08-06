import { useState, useEffect } from 'react';
import {
  Box, Typography, Container, Paper, TextField, Button, Alert, CircularProgress,
  FormControlLabel, Checkbox, FormControl, FormLabel, RadioGroup, Radio, Grid,
  MenuItem, Select, InputLabel, Stepper, Step, StepLabel, InputAdornment, IconButton
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate } from 'react-router-dom';
import { studentService } from '../services/storageService';
import localforage from 'localforage';
import CameraAltIcon from '@mui/icons-material/CameraAlt';

const Register = () => {
  const navigate = useNavigate();
  
  // Carregar o próximo ID de aluno disponível
  useEffect(() => {
    const getNextStudentId = async () => {
      try {
        const lastId = await localforage.getItem('lastStudentId') || 0;
        const nextId = lastId + 1;
        const formattedId = String(nextId).padStart(6, '0');
        setNextStudentId(formattedId);
      } catch (error) {
        console.error('Erro ao obter próximo ID:', error);
      }
    };
    
    getNextStudentId();
  }, []);
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [photo, setPhoto] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [nextStudentId, setNextStudentId] = useState('');
  
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };
  
  // Dados do formulário
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    birthDate: '', // Campo para data de aniversário
    healthInsurance: '',
    gender: '',
    healthConditionAgreement: false,
    emergencyContactName: '',
    emergencyContactPhone: '',
    bloodType: '',
    beltRank: '', // Campo para a faixa do aluno
    password: '',
    confirmPassword: ''
  });

  const steps = ['Dados Pessoais', 'Informações de Saúde', 'Finalizar Cadastro'];

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    
    // Limitar campo de telefone a 11 dígitos
    if (name === 'phone' || name === 'emergencyContactPhone') {
      const numericValue = value.replace(/\D/g, '');
      if (numericValue.length > 11) return;
      
      setFormData({
        ...formData,
        [name]: numericValue
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Verificar formato do arquivo (apenas JPG, JPEG e PNG)
      const fileType = file.type.toLowerCase();
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(fileType)) {
        setError('Formato de imagem não suportado. Por favor, use apenas JPG, JPEG ou PNG.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        // Criar uma imagem para redimensionar
        const img = new Image();
        img.onload = () => {
          // Criar canvas para redimensionar
          const canvas = document.createElement('canvas');
          // Definir tamanho máximo (mantendo para qualidade da imagem)
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          
          let width = img.width;
          let height = img.height;
          
          // Calcular as dimensões mantendo a proporção
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          
          // Configurar canvas
          canvas.width = width;
          canvas.height = height;
          
          // Desenhar imagem redimensionada
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Converter para base64 com qualidade reduzida
          const dataUrl = canvas.toDataURL(fileType, 0.7);
          
          // Atualizar estado
          setPhoto(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = async () => {
    if (activeStep === 0) {
      // Validar primeira etapa
      if (!formData.fullName || !formData.phone || !formData.password || !formData.confirmPassword || !formData.beltRank || !formData.birthDate) {
        setError('Por favor, preencha todos os campos obrigatórios.');
        return;
      }
      
      // Validar formato do telefone (11 dígitos)
      if (formData.phone.length < 10 || formData.phone.length > 11) {
        setError('O telefone deve ter entre 10 e 11 dígitos.');
        return;
      }
      
      // Removida a verificação que impedia a reutilização de números de telefone
      // Agora o mesmo número pode ser usado para diferentes matrículas
      try {
        const students = await studentService.getAllStudents();
        // Apenas registramos no log para fins de depuração
        const phoneExists = students.some(student => student.phone === formData.phone);
        if (phoneExists) {
          console.log('Número de telefone já existe, mas será permitido reutilizar');
        }
      } catch (error) {
        console.error('Erro ao verificar telefone:', error);
      }
      
      // Validar senha
      if (formData.password !== formData.confirmPassword) {
        setError('As senhas não coincidem.');
        return;
      }
      
      if (formData.password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
    } else if (activeStep === 1) {
      // Validar segunda etapa
      if (!formData.gender || !formData.emergencyContactName || !formData.emergencyContactPhone || !formData.bloodType) {
        setError('Por favor, preencha todos os campos obrigatórios.');
        return;
      }
      
      // Validar formato do telefone de emergência
      if (formData.emergencyContactPhone.length < 10 || formData.emergencyContactPhone.length > 11) {
        setError('O telefone de emergência deve ter entre 10 e 11 dígitos.');
        return;
      }
      
      if (!formData.healthConditionAgreement) {
        setError('Você precisa aceitar o termo de condições de saúde para continuar.');
        return;
      }
    } else if (activeStep === 2) {
      // Validar terceira etapa
      if (!photo) {
        setError('Por favor, envie uma foto para completar o cadastro.');
        return;
      }
    }

    setError('');
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validar se a foto foi enviada
    if (!photo) {
      setError('Por favor, envie uma foto para completar o cadastro.');
      setLoading(false);
      return;
    }

    // Validar todos os campos obrigatórios
    const requiredFields = [
      'fullName', 'phone', 'gender', 'emergencyContactName', 
      'emergencyContactPhone', 'bloodType', 'beltRank', 'password', 'birthDate'
    ];
    
    const missingFields = requiredFields.filter(field => !formData[field]);
    if (missingFields.length > 0) {
      setError('Por favor, preencha todos os campos obrigatórios antes de concluir o cadastro.');
      setLoading(false);
      return;
    }
    
    // Validar senha
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      // Verificar se já existe um aluno com o mesmo nome e telefone
      const isDuplicate = await studentService.checkDuplicateStudent(
        formData.fullName,
        formData.phone
      );

      if (isDuplicate) {
        setError('Já existe um aluno cadastrado com este nome e telefone. A matrícula não pode ser realizada.');
        setLoading(false);
        return;
      }

      // Criar novo aluno
      const newStudent = await studentService.addStudent({
        ...formData,
        photo: photo,
        forceAdd: false
      });

      setSuccess(`Cadastro realizado com sucesso! Sua matrícula é: ${newStudent.id}`);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      console.error('Erro ao cadastrar:', error);
      setError(error.message || 'Ocorreu um erro ao realizar o cadastro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <>
            <Typography variant="h6" gutterBottom>
              Dados Pessoais
            </Typography>
            <TextField
              label="Nome Completo"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Telefone de Contato"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              placeholder="(00) 00000-0000"
            />
            <TextField
              label="Data de Aniversário"
              name="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              InputLabelProps={{
                shrink: true,
              }}
            />
            <TextField
              label="Senha"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              helperText="A senha deve ter pelo menos 6 caracteres"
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
            <TextField
              label="Confirmar Senha"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleToggleConfirmPasswordVisibility}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Faixa</InputLabel>
              <Select
                name="beltRank"
                value={formData.beltRank}
                onChange={handleChange}
                label="Faixa"
              >
                <MenuItem value="">Selecione</MenuItem>
                {/* Faixas Adultas */}
                <MenuItem value="branca">Branca</MenuItem>
                <MenuItem value="azul">Azul</MenuItem>
                <MenuItem value="roxa">Roxa</MenuItem>
                <MenuItem value="marrom">Marrom</MenuItem>
                <MenuItem value="preta">Preta</MenuItem>
                {/* Faixas Infantis */}
                <MenuItem disabled sx={{ opacity: 1, fontWeight: 'bold' }}>Faixas Infantis:</MenuItem>
                <MenuItem value="cinza">Cinza</MenuItem>
                <MenuItem value="verde">Verde</MenuItem>
                <MenuItem value="amarelo">Amarelo</MenuItem>
              </Select>
            </FormControl>
          </>
        );
      case 1:
        return (
          <>
            <Typography variant="h6" gutterBottom>
              Informações de Saúde
            </Typography>
            <TextField
              label="Plano de Saúde"
              name="healthInsurance"
              value={formData.healthInsurance}
              onChange={handleChange}
              fullWidth
              margin="normal"
              placeholder="Deixe em branco se não possuir"
            />
            <FormControl component="fieldset" margin="normal" required fullWidth>
              <FormLabel component="legend">Gênero</FormLabel>
              <RadioGroup
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                row
              >
                <FormControlLabel value="masculino" control={<Radio />} label="Masculino" />
                <FormControlLabel value="feminino" control={<Radio />} label="Feminino" />
              </RadioGroup>
            </FormControl>
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Tipo Sanguíneo</InputLabel>
              <Select
                name="bloodType"
                value={formData.bloodType}
                onChange={handleChange}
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
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Telefone do Contato de Emergência"
              name="emergencyContactPhone"
              value={formData.emergencyContactPhone}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              placeholder="(00) 00000-0000"
            />
            <FormControlLabel
              control={
                <Checkbox
                  name="healthConditionAgreement"
                  checked={formData.healthConditionAgreement}
                  onChange={handleChange}
                  color="primary"
                />
              }
              label="Declaro estar em perfeitas condições de saúde e ciente de que podem ocorrer lesões durante as aulas."
              sx={{ mt: 2 }}
            />
            <Alert severity="info" sx={{ mt: 2 }}>
              É obrigatório o uso de rashguard durante as aulas.
            </Alert>
          </>
        );
      case 2:
        return (
          <>
            <Typography variant="h6" gutterBottom>
              Finalizar Cadastro
            </Typography>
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
                {photo ? (
                  <img src={photo} alt="Foto do perfil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                ENVIAR FOTO
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  hidden
                  onChange={handlePhotoCapture}
                />
              </Button>
            </Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                O valor da mensalidade é de R$ 100,77. O pagamento deve ser feito via PIX para o CNPJ da igreja e o comprovante enviado para o professor Raphael.
              </Typography>
            </Alert>
            
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography variant="body2" fontWeight="bold">
                Seu número de matrícula será: {nextStudentId}
              </Typography>
            </Alert>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Ao clicar em "Concluir Cadastro", você confirma que todos os dados fornecidos são verdadeiros e concorda com os termos de uso do aplicativo.
            </Typography>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" component="h1" align="center" gutterBottom sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
          Cadastro de Aluno
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel sx={{
                '& .MuiStepLabel-label': {
                  fontSize: { xs: '0.8rem', sm: '1rem' }
                }
              }}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Box component="form" onSubmit={activeStep === steps.length - 1 ? handleSubmit : undefined}>
          {renderStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Box>
              <Button
                disabled={activeStep === 0 || loading}
                onClick={handleBack}
                sx={{ color: '#D4AF37', mr: 1 }}
              >
                Voltar
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/')}
                sx={{ 
                  borderColor: '#D4AF37', 
                  color: '#D4AF37',
                  '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' }
                }}
              >
                Cancelar
              </Button>
            </Box>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3, mb: 2 }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/')}
                    sx={{ 
                      borderColor: '#D4AF37', 
                      color: '#D4AF37',
                      '&:hover': { borderColor: '#BF9F30', color: '#BF9F30' },
                      py: 1.5,
                      width: '48%'
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ 
                      bgcolor: '#D4AF37', 
                      color: 'white',
                      '&:hover': { bgcolor: '#BF9F30' },
                      py: 1.5,
                      width: '48%'
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Concluir Cadastro'}
                  </Button>
                </Box>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  sx={{
                    bgcolor: '#D4AF37',
                    color: 'white',
                    '&:hover': { bgcolor: '#BF9F30' }
                  }}
                >
                  Próximo
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;