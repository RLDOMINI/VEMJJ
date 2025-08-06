import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Paper, CircularProgress, Divider,
  Card, CardContent, CardHeader, Avatar
} from '@mui/material';
import { studentService, checkinService } from '../../services/storageService';
import PeopleIcon from '@mui/icons-material/People';
import WcIcon from '@mui/icons-material/Wc';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TodayIcon from '@mui/icons-material/Today';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminDashboardStats = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    genderCount: { masculino: 0, feminino: 0 },
    totalCheckins: 0,
    recentCheckins: [],
    mostActive: [],
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        
        // Obter estatísticas dos alunos
        const studentStats = await studentService.getStudentStats();
        
        // Obter todos os alunos para calcular ativos
        const allStudents = await studentService.getAllStudents();
        const activeStudents = allStudents.filter(student => student.active).length;
        
        // Obter todos os check-ins
        const allCheckins = await checkinService.getApprovedCheckins() || [];
        
        // Filtrar apenas check-ins aprovados
        const approvedCheckins = allCheckins;
        
        // Obter check-ins recentes (últimos 5)
        const recentCheckins = [...approvedCheckins]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 5);
        
        // Mapear IDs de alunos para nomes
        const studentMap = {};
        allStudents.forEach(student => {
          studentMap[student.id] = student.fullName;
        });
        
        // Adicionar nomes aos check-ins recentes
        const recentCheckinsWithNames = await Promise.all(
          recentCheckins.map(async (checkin) => {
            const student = await studentService.getStudentById(checkin.studentId);
            return {
              ...checkin,
              studentName: student ? student.fullName : 'Aluno não encontrado'
            };
          })
        );
        
        // Mapear alunos mais ativos com nomes
        const mostActiveWithNames = await Promise.all(
          (studentStats.mostActive || []).map(async ({ studentId, count }) => {
            const student = await studentService.getStudentById(studentId);
            return {
              studentId,
              studentName: student ? student.fullName : 'Aluno não encontrado',
              count
            };
          })
        );
        
        setStats({
          totalStudents: studentStats.totalStudents || 0,
          activeStudents,
          genderCount: studentStats.genderCount || { masculino: 0, feminino: 0 },
          totalCheckins: approvedCheckins.length,
          recentCheckins: recentCheckinsWithNames,
          mostActive: mostActiveWithNames
        });
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress sx={{ color: '#D4AF37' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
        Dashboard
      </Typography>
      
      {/* Cards de estatísticas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" color="text.secondary">
                Total de Alunos
              </Typography>
              <Avatar sx={{ bgcolor: '#D4AF37' }}>
                <PeopleIcon />
              </Avatar>
            </Box>
            <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
              {stats.totalStudents}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {stats.activeStudents} ativos
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" color="text.secondary">
                Por Gênero
              </Typography>
              <Avatar sx={{ bgcolor: '#D4AF37' }}>
                <WcIcon />
              </Avatar>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box>
                <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.genderCount.masculino || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Masculino
                </Typography>
              </Box>
              <Box>
                <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.genderCount.feminino || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Feminino
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" color="text.secondary">
                Check-ins
              </Typography>
              <Avatar sx={{ bgcolor: '#D4AF37' }}>
                <CheckCircleIcon />
              </Avatar>
            </Box>
            <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
              {stats.totalCheckins}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total de presenças
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" color="text.secondary">
                Data
              </Typography>
              <Avatar sx={{ bgcolor: '#D4AF37' }}>
                <TodayIcon />
              </Avatar>
            </Box>
            <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
              {format(new Date(), 'dd/MM', { locale: ptBR })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {format(new Date(), 'EEEE', { locale: ptBR })}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Alunos mais ativos e check-ins recentes */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <CardHeader title="Alunos Mais Ativos" sx={{ bgcolor: 'rgba(212, 175, 55, 0.1)', pb: 1 }} />
            <CardContent>
              {stats.mostActive.length > 0 ? (
                stats.mostActive.map((student, index) => (
                  <Box key={student.studentId}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ bgcolor: '#D4AF37', mr: 2 }}>
                          {student.studentName.charAt(0)}
                        </Avatar>
                        <Typography variant="body1">
                          {student.studentName}
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {student.count} check-ins
                      </Typography>
                    </Box>
                    {index < stats.mostActive.length - 1 && <Divider />}
                  </Box>
                ))
              ) : (
                <Typography variant="body1" sx={{ py: 2, textAlign: 'center' }}>
                  Nenhum check-in registrado ainda.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <CardHeader title="Check-ins Recentes" sx={{ bgcolor: 'rgba(212, 175, 55, 0.1)', pb: 1 }} />
            <CardContent>
              {stats.recentCheckins.length > 0 ? (
                stats.recentCheckins.map((checkin, index) => (
                  <Box key={checkin.id}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ bgcolor: '#D4AF37', mr: 2 }}>
                          {checkin.studentName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body1">
                            {checkin.studentName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {checkin.date} às {checkin.time}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {format(new Date(checkin.timestamp), 'dd/MM/yyyy', { locale: ptBR })}
                      </Typography>
                    </Box>
                    {index < stats.recentCheckins.length - 1 && <Divider />}
                  </Box>
                ))
              ) : (
                <Typography variant="body1" sx={{ py: 2, textAlign: 'center' }}>
                  Nenhum check-in recente.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboardStats;