import localforage from 'localforage';

// Configuração do localforage
localforage.config({
  name: 'vem-jj',
  storeName: 'vem_jj_data',
  driver: [localforage.INDEXEDDB, localforage.WEBSQL, localforage.LOCALSTORAGE],
  version: 1.0,
  size: 10485760 // 10MB
});

// Chaves para os diferentes tipos de dados
const KEYS = {
  STUDENTS: 'students',
  CHECKINS: 'checkins',
  HOLIDAYS: 'holidays',
  SETTINGS: 'settings',
  ADMINS: 'admins',
  COLLABORATORS: 'collaborators',
  LAST_STUDENT_ID: 'lastStudentId'
};

// Inicialização do banco de dados
const initializeDB = async () => {
  try {
    // Verificar se já existe um administrador principal
    const admins = await localforage.getItem(KEYS.ADMINS);
    if (!admins) {
      // Criar administrador principal
      await localforage.setItem(KEYS.ADMINS, [{
        id: 'admin',
        name: 'Administrador Principal',
        username: 'admin',
        password: 'r1a1p1h1', // Senha conforme solicitado
        role: 'admin',
        isMainAdmin: true
      }]);
    }

    // Inicializar outras coleções se não existirem
    if (!(await localforage.getItem(KEYS.STUDENTS))) {
      await localforage.setItem(KEYS.STUDENTS, []);
    }

    if (!(await localforage.getItem(KEYS.CHECKINS))) {
      await localforage.setItem(KEYS.CHECKINS, []);
    }

    if (!(await localforage.getItem(KEYS.HOLIDAYS))) {
      await localforage.setItem(KEYS.HOLIDAYS, []);
    }

    if (!(await localforage.getItem(KEYS.SETTINGS))) {
      await localforage.setItem(KEYS.SETTINGS, {
        appName: 'VEM - JJ',
        primaryColor: '#D4AF37', // Dourado
        secondaryColor: '#FFFFFF', // Branco
        monthlyFee: 100.77,
        paymentInfo: 'O pagamento deve ser feito via PIX para o CNPJ da igreja e o comprovante enviado para o professor Raphael.'
      });
    }

    if (!(await localforage.getItem(KEYS.COLLABORATORS))) {
      await localforage.setItem(KEYS.COLLABORATORS, []);
    }

    if (!(await localforage.getItem(KEYS.LAST_STUDENT_ID))) {
      await localforage.setItem(KEYS.LAST_STUDENT_ID, 0);
    }
    
    // Verificar se o banco de dados está acessível
    const testKey = 'test_db_access';
    await localforage.setItem(testKey, 'test');
    const testValue = await localforage.getItem(testKey);
    if (testValue !== 'test') {
      throw new Error('Falha ao acessar o banco de dados');
    }
    await localforage.removeItem(testKey);
    
    return true;
  } catch (error) {
    console.error('Erro durante a inicialização do banco de dados:', error);
    // Tentar limpar o banco de dados em caso de erro
    try {
      await localforage.clear();
      console.log('Banco de dados limpo devido a erro de inicialização');
      // Reiniciar a inicialização após limpar
      return initializeDB();
    } catch (clearError) {
      console.error('Erro ao limpar banco de dados:', clearError);
      throw error; // Propagar o erro original
    }
  }
};

// Funções para gerenciar alunos
const studentService = {
  // Obter todos os alunos
  getAllStudents: async () => {
    return await localforage.getItem(KEYS.STUDENTS) || [];
  },

  // Obter um aluno pelo ID
  getStudentById: async (id) => {
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    return students.find(student => student.id === id);
  },

  // Verificar se já existe um aluno com o mesmo nome e telefone
  // Modificado para permitir reutilização do mesmo número de telefone
  checkDuplicateStudent: async (name, phone) => {
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    // Agora verifica apenas pelo nome completo exato, permitindo reutilizar o mesmo telefone
    return students.some(student => 
      student.fullName.toLowerCase() === name.toLowerCase()
    );
  },

  // Adicionar um novo aluno
  addStudent: async (studentData) => {
    // Verificar duplicação
    const isDuplicate = await studentService.checkDuplicateStudent(
      studentData.fullName,
      studentData.phone
    );

    if (isDuplicate && !studentData.forceAdd) {
      throw new Error('Já existe um aluno cadastrado com este nome e telefone.');
    }

    // Gerar novo ID de matrícula
    let lastId = await localforage.getItem(KEYS.LAST_STUDENT_ID) || 0;
    lastId += 1;
    await localforage.setItem(KEYS.LAST_STUDENT_ID, lastId);

    // Formatar o ID com zeros à esquerda (6 dígitos)
    const formattedId = String(lastId).padStart(6, '0');

    const newStudent = {
      ...studentData,
      id: formattedId,
      registrationDate: new Date().toISOString(),
      checkins: [],
      paymentStatus: [],
      active: true
    };

    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    students.push(newStudent);
    await localforage.setItem(KEYS.STUDENTS, students);

    return newStudent;
  },

  // Atualizar um aluno existente
  updateStudent: async (id, updatedData) => {
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    const index = students.findIndex(student => student.id === id);
    
    if (index === -1) {
      throw new Error('Aluno não encontrado.');
    }

    students[index] = { ...students[index], ...updatedData };
    await localforage.setItem(KEYS.STUDENTS, students);
    return students[index];
  },

  // Remover um aluno
  deleteStudent: async (id, currentAdminId) => {
    // Verificar se o usuário atual é o admin principal
    const admins = await localforage.getItem(KEYS.ADMINS) || [];
    const currentAdmin = admins.find(admin => admin.id === currentAdminId);
    
    if (!currentAdmin || !currentAdmin.isMainAdmin) {
      throw new Error('Apenas o administrador principal pode excluir alunos.');
    }
    
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    const updatedStudents = students.filter(student => student.id !== id);
    await localforage.setItem(KEYS.STUDENTS, updatedStudents);
  },

  // Obter estatísticas dos alunos
  getStudentStats: async () => {
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];

    // Contar alunos por gênero
    const genderCount = students.reduce((acc, student) => {
      acc[student.gender] = (acc[student.gender] || 0) + 1;
      return acc;
    }, {});

    // Filtrar apenas check-ins aprovados
    const approvedCheckins = checkins.filter(checkin => checkin.approved);

    // Contar check-ins aprovados por aluno
    const checkinsByStudent = {};
    approvedCheckins.forEach(checkin => {
      checkinsByStudent[checkin.studentId] = (checkinsByStudent[checkin.studentId] || 0) + 1;
    });

    // Ordenar alunos por número de check-ins
    const sortedByCheckins = Object.entries(checkinsByStudent)
      .sort(([, a], [, b]) => b - a)
      .map(([studentId, count]) => ({
        studentId,
        count
      }));

    return {
      totalStudents: students.length,
      genderCount,
      mostActive: sortedByCheckins.slice(0, 5),
      leastActive: sortedByCheckins.slice(-5).reverse()
    };
  }
};

// Funções para gerenciar check-ins
const checkinService = {
  // Adicionar um novo check-in
  addCheckin: async (studentId, date, time) => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    const newCheckin = {
      id: Date.now().toString(),
      studentId,
      date,
      time,
      timestamp: new Date().toISOString(),
      approved: false // Novo campo para indicar se o check-in foi aprovado pelo administrador
    };

    checkins.push(newCheckin);
    await localforage.setItem(KEYS.CHECKINS, checkins);

    // Atualizar também o último check-in do aluno
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    const studentIndex = students.findIndex(s => s.id === studentId);
    if (studentIndex !== -1) {
      students[studentIndex].lastCheckin = newCheckin.timestamp;
      await localforage.setItem(KEYS.STUDENTS, students);
    }

    return newCheckin;
  },

  // Obter todos os check-ins de um aluno
  getStudentCheckins: async (studentId) => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    return checkins.filter(checkin => checkin.studentId === studentId);
  },

  // Obter check-ins por data
  getCheckinsByDate: async (date) => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    return checkins.filter(checkin => checkin.date === date);
  },

  // Obter alunos que fizeram check-in em uma data específica
  getStudentsByCheckinDate: async (date) => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    
    const studentIds = checkins
      .filter(checkin => checkin.date === date && checkin.approved)
      .map(checkin => checkin.studentId);
    
    return students.filter(student => studentIds.includes(student.id));
  },

  // Obter todos os check-ins pendentes de aprovação
  getPendingCheckins: async () => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    const pendingCheckins = checkins.filter(checkin => !checkin.approved);
    
    // Adicionar informações do aluno para cada check-in
    const students = await localforage.getItem(KEYS.STUDENTS) || [];
    const pendingWithStudentInfo = await Promise.all(
      pendingCheckins.map(async (checkin) => {
        const student = students.find(s => s.id === checkin.studentId);
        return {
          ...checkin,
          studentName: student ? student.fullName : 'Aluno não encontrado',
          studentPhoto: student ? student.photo : null
        };
      })
    );
    
    return pendingWithStudentInfo;
  },

  // Obter todos os check-ins aprovados
  getApprovedCheckins: async () => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    return checkins.filter(checkin => checkin.approved);
  },

  // Aprovar um check-in
  approveCheckin: async (checkinId) => {
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    const index = checkins.findIndex(checkin => checkin.id === checkinId);
    
    if (index === -1) {
      throw new Error('Check-in não encontrado.');
    }
    
    checkins[index].approved = true;
    await localforage.setItem(KEYS.CHECKINS, checkins);
    return checkins[index];
  },

  // Excluir um check-in
  deleteCheckin: async (checkinId, currentAdminId) => {
    // Verificar se o usuário atual é o admin principal
    const admins = await localforage.getItem(KEYS.ADMINS) || [];
    const currentAdmin = admins.find(admin => admin.id === currentAdminId);
    
    if (!currentAdmin || !currentAdmin.isMainAdmin) {
      throw new Error('Apenas o administrador principal pode excluir check-ins.');
    }
    
    const checkins = await localforage.getItem(KEYS.CHECKINS) || [];
    const updatedCheckins = checkins.filter(checkin => checkin.id !== checkinId);
    await localforage.setItem(KEYS.CHECKINS, updatedCheckins);
  }
};

// Funções para gerenciar feriados e dias especiais
const holidayService = {
  // Adicionar um novo feriado
  addHoliday: async (date, description) => {
    const holidays = await localforage.getItem(KEYS.HOLIDAYS) || [];
    const newHoliday = {
      id: Date.now().toString(),
      date,
      description
    };

    holidays.push(newHoliday);
    await localforage.setItem(KEYS.HOLIDAYS, holidays);
    return newHoliday;
  },

  // Remover um feriado
  removeHoliday: async (id, currentAdminId) => {
    // Verificar se o usuário atual é o admin principal
    const admins = await localforage.getItem(KEYS.ADMINS) || [];
    const currentAdmin = admins.find(admin => admin.id === currentAdminId);
    
    if (!currentAdmin || !currentAdmin.isMainAdmin) {
      throw new Error('Apenas o administrador principal pode excluir feriados.');
    }
    
    const holidays = await localforage.getItem(KEYS.HOLIDAYS) || [];
    const updatedHolidays = holidays.filter(holiday => holiday.id !== id);
    await localforage.setItem(KEYS.HOLIDAYS, updatedHolidays);
  },

  // Obter todos os feriados
  getAllHolidays: async () => {
    return await localforage.getItem(KEYS.HOLIDAYS) || [];
  },

  // Verificar se uma data é feriado
  isHoliday: async (date) => {
    const holidays = await localforage.getItem(KEYS.HOLIDAYS) || [];
    return holidays.some(holiday => holiday.date === date);
  },

  // Adicionar um dia especial (sábado ou feriado liberado para aula)
  addSpecialDay: async (date, description) => {
    const holidays = await localforage.getItem(KEYS.HOLIDAYS) || [];
    const newSpecialDay = {
      id: Date.now().toString(),
      date,
      description,
      isSpecial: true // Marca como dia especial liberado
    };

    holidays.push(newSpecialDay);
    await localforage.setItem(KEYS.HOLIDAYS, holidays);
    return newSpecialDay;
  },

  // Verificar se uma data é um dia especial liberado
  isSpecialDay: async (date) => {
    const holidays = await localforage.getItem(KEYS.HOLIDAYS) || [];
    return holidays.some(holiday => holiday.date === date && holiday.isSpecial);
  }
};

// Funções para gerenciar usuários administrativos
const userService = {
  // Autenticar usuário
  authenticate: async (username, password) => {
    try {
      console.log('Iniciando autenticação para:', username);
      
      // Verificar entre administradores
      const admins = await localforage.getItem(KEYS.ADMINS) || [];
      let user = admins.find(admin => 
        admin.username === username && admin.password === password
      );

      if (user) {
        console.log('Administrador autenticado com sucesso');
        return { ...user, role: 'admin' };
      }

      // Verificar entre colaboradores
      const collaborators = await localforage.getItem(KEYS.COLLABORATORS) || [];
      user = collaborators.find(collab => 
        collab.username === username && collab.password === password
      );

      if (user) {
        console.log('Colaborador autenticado com sucesso');
        return { ...user, role: 'collaborator' };
      }

      // Verificar entre alunos (usando ID como username)
      const students = await localforage.getItem(KEYS.STUDENTS) || [];
      
      // Melhorar a lógica de comparação para alunos
      for (const student of students) {
        // Remover zeros à esquerda de ambos os IDs para comparação
        const cleanStudentId = student.id.replace(/^0+/, '') || '0';
        const cleanUsername = username.replace(/^0+/, '') || '0';
        
        console.log(`Verificando aluno ID: ${student.id} (limpo: ${cleanStudentId}) com username: ${username} (limpo: ${cleanUsername})`);
        
        // Verificar se o ID corresponde e a senha está correta
        if (cleanStudentId === cleanUsername && student.password === password) {
          console.log('Aluno autenticado com sucesso');
          return { ...student, role: 'student' };
        }
      }
      
      console.log('Nenhum usuário encontrado com essas credenciais');
      return null;
    } catch (error) {
      console.error('Erro durante autenticação:', error);
      throw error;
    }
  },

  // Adicionar um novo administrador
  addAdmin: async (adminData, currentAdminId) => {
    // Verificar se o usuário atual é o admin principal
    const admins = await localforage.getItem(KEYS.ADMINS) || [];
    const currentAdmin = admins.find(admin => admin.id === currentAdminId);
    
    if (!currentAdmin || !currentAdmin.isMainAdmin) {
      throw new Error('Apenas o administrador principal pode adicionar novos administradores.');
    }

    const newAdmin = {
      ...adminData,
      id: Date.now().toString(),
      role: 'admin',
      isMainAdmin: false // Apenas o admin original é o principal
    };

    admins.push(newAdmin);
    await localforage.setItem(KEYS.ADMINS, admins);
    return newAdmin;
  },

  // Adicionar um novo colaborador
  addCollaborator: async (collabData) => {
    const collaborators = await localforage.getItem(KEYS.COLLABORATORS) || [];
    const newCollab = {
      ...collabData,
      id: Date.now().toString(),
      role: 'collaborator'
    };

    collaborators.push(newCollab);
    await localforage.setItem(KEYS.COLLABORATORS, collaborators);
    return newCollab;
  },

  // Remover um administrador ou colaborador
  removeUser: async (id, role, currentAdminId) => {
    // Não permitir remover o admin principal
    if (role === 'admin') {
      const admins = await localforage.getItem(KEYS.ADMINS) || [];
      const targetAdmin = admins.find(admin => admin.id === id);
      
      if (targetAdmin && targetAdmin.isMainAdmin) {
        throw new Error('O administrador principal não pode ser removido.');
      }

      // Verificar se o usuário atual é o admin principal
      const currentAdmin = admins.find(admin => admin.id === currentAdminId);
      if (!currentAdmin || !currentAdmin.isMainAdmin) {
        throw new Error('Apenas o administrador principal pode remover administradores.');
      }

      const updatedAdmins = admins.filter(admin => admin.id !== id);
      await localforage.setItem(KEYS.ADMINS, updatedAdmins);
    } else if (role === 'collaborator') {
      const collaborators = await localforage.getItem(KEYS.COLLABORATORS) || [];
      const updatedCollabs = collaborators.filter(collab => collab.id !== id);
      await localforage.setItem(KEYS.COLLABORATORS, updatedCollabs);
    }
  },

  // Obter todos os administradores
  getAllAdmins: async () => {
    return await localforage.getItem(KEYS.ADMINS) || [];
  },

  // Obter todos os colaboradores
  getAllCollaborators: async () => {
    return await localforage.getItem(KEYS.COLLABORATORS) || [];
  }
};

// Funções para gerenciar configurações do aplicativo
const settingsService = {
  // Obter todas as configurações
  getSettings: async () => {
    return await localforage.getItem(KEYS.SETTINGS) || {};
  },

  // Atualizar configurações
  updateSettings: async (newSettings, currentAdminId) => {
    // Verificar se o usuário atual é o admin principal
    const admins = await localforage.getItem(KEYS.ADMINS) || [];
    const currentAdmin = admins.find(admin => admin.id === currentAdminId);
    
    if (!currentAdmin || !currentAdmin.isMainAdmin) {
      throw new Error('Apenas o administrador principal pode alterar as configurações do aplicativo.');
    }

    const currentSettings = await localforage.getItem(KEYS.SETTINGS) || {};
    const updatedSettings = { ...currentSettings, ...newSettings };
    await localforage.setItem(KEYS.SETTINGS, updatedSettings);
    return updatedSettings;
  }
};

// Exportar todos os serviços
export {
  initializeDB,
  studentService,
  checkinService,
  holidayService,
  userService,
  settingsService
};