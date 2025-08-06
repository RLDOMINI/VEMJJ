import { createContext, useState, useEffect, useContext } from 'react';
import { userService } from '../services/storageService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar se há um usuário salvo no localStorage
    const checkLoggedInUser = async () => {
      try {
        const savedUser = localStorage.getItem('vem_jj_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setCurrentUser(parsedUser);
        }
      } catch (error) {
        console.error('Erro ao recuperar usuário:', error);
        localStorage.removeItem('vem_jj_user');
      } finally {
        setLoading(false);
      }
    };

    checkLoggedInUser();
  }, []);

  const login = async (username, password) => {
    try {
      const user = await userService.authenticate(username, password);
      if (user) {
        setCurrentUser(user);
        // Salvar usuário no localStorage para persistência
        localStorage.setItem('vem_jj_user', JSON.stringify(user));
        return user;
      }
      return null;
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      throw error;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vem_jj_user');
  };

  const isAdmin = () => {
    return currentUser?.role === 'admin';
  };

  const isMainAdmin = () => {
    return currentUser?.isMainAdmin === true;
  };

  const isCollaborator = () => {
    // Verificação mais robusta para o papel de colaborador
    return currentUser?.role === 'collaborator';
  };
  
  // Função auxiliar para verificar se o usuário tem permissões administrativas
  const hasAdminAccess = () => {
    return isAdmin() || isCollaborator();
  };

  const isStudent = () => {
    return currentUser?.role === 'student';
  };

  const value = {
    currentUser,
    login,
    logout,
    isAdmin,
    isMainAdmin,
    isCollaborator,
    isStudent,
    hasAdminAccess,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};