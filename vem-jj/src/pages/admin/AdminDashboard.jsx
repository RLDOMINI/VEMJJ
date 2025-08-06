import { useState, useEffect } from 'react';
import {
  Box, Typography, Container, Paper, Tabs, Tab, Button, AppBar, Toolbar,
  IconButton, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider,
  useMediaQuery, useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AdminStudentList from './AdminStudentList';
import AdminHolidayManager from './AdminHolidayManager';
import AdminSettings from './AdminSettings';
import AdminDashboardStats from './AdminDashboardStats';
import AdminCheckinManager from './AdminCheckinManager';
import AdminApprovedCheckins from './AdminApprovedCheckins';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAdmin } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    // Verificar se o usuário é administrador
    if (!currentUser || !isAdmin()) {
      navigate('/login');
    }
  }, [currentUser, isAdmin, navigate]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, value: 0 },
    { text: 'Alunos', icon: <PeopleIcon />, value: 1 },
    { text: 'Check-ins Pendentes', icon: <CheckCircleOutlineIcon />, value: 2 },
    { text: 'Histórico de Check-ins', icon: <CheckCircleOutlineIcon />, value: 5 },
    { text: 'Feriados', icon: <EventIcon />, value: 3 },
    { text: 'Configurações', icon: <SettingsIcon />, value: 4 },
  ];

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
          VEM JJ - Admin
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {currentUser?.name || 'Administrador'}
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem 
            button 
            key={item.text} 
            onClick={() => {
              setTabValue(item.value);
              if (isMobile) setDrawerOpen(false);
            }}
            sx={{
              bgcolor: tabValue === item.value ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
              '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.2)' }
            }}
          >
            <ListItemIcon sx={{ color: tabValue === item.value ? '#D4AF37' : 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              primaryTypographyProps={{
                sx: { color: tabValue === item.value ? '#D4AF37' : 'inherit', fontWeight: tabValue === item.value ? 'bold' : 'normal' }
              }}
            />
          </ListItem>
        ))}
        <Divider sx={{ my: 2 }} />
        <ListItem button onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Sair" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar */}
      <AppBar position="fixed" sx={{ bgcolor: 'white', color: 'text.primary', boxShadow: 1, zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: '#D4AF37', fontWeight: 'bold' }}>
            VEM JJ
          </Typography>
          <Button color="inherit" onClick={handleLogout} sx={{ display: { xs: 'none', sm: 'block' } }}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Box component="nav" sx={{ width: { md: 250 }, flexShrink: { md: 0 } }}>
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={drawerOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: 250 },
          }}
        >
          {drawer}
        </Drawer>
        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: 250, boxSizing: 'border-box', borderRight: '1px solid rgba(0, 0, 0, 0.12)', top: 64 },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        className="admin-page"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - 250px)` },
          mt: 8,
          bgcolor: '#f5f5f5',
          minHeight: '100vh'
        }}
      >
        {/* Conteúdo baseado na tab selecionada */}
        {tabValue === 0 && <AdminDashboardStats />}
        {tabValue === 1 && (
          <Box sx={{ width: '100%' }}>
            <AdminStudentList />
          </Box>
        )}
        {tabValue === 2 && <AdminCheckinManager />}
        {tabValue === 3 && <AdminHolidayManager />}
        {tabValue === 4 && <AdminSettings />}
        {tabValue === 5 && <AdminApprovedCheckins />}
      </Box>
    </Box>
  );
};

export default AdminDashboard;