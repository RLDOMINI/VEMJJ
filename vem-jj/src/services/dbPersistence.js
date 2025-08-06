/**
 * Módulo para garantir a persistência de dados no IndexedDB
 * Este arquivo resolve o problema de perda de dados após reiniciar o servidor de desenvolvimento
 * Versão simplificada para evitar bloqueios
 */

import localforage from 'localforage';

// Configuração adicional para garantir persistência - versão simplificada
const configureDBPersistence = () => {
  // Verificar se o IndexedDB está disponível
  if (!window.indexedDB) {
    console.error('Seu navegador não suporta IndexedDB. A persistência de dados pode ser comprometida.');
    return false;
  }

  // Configurar opções adicionais para o localforage - abordagem simplificada
  try {
    // Garantir que o driver IndexedDB seja usado
    localforage.setDriver([localforage.INDEXEDDB]);
    console.log('Persistência de dados configurada com sucesso');
    return true;
  } catch (error) {
    console.error('Erro ao configurar persistência de dados:', error);
    return false;
  }
};

// Função para verificar a integridade do banco de dados - versão simplificada
const checkDBIntegrity = async () => {
  try {
    // Verificação básica - apenas testa se consegue acessar o banco
    const testKey = 'test_integrity';
    await localforage.setItem(testKey, 'test');
    const testValue = await localforage.getItem(testKey);
    await localforage.removeItem(testKey);
    
    // Se conseguiu ler o valor de teste, o banco está acessível
    return testValue === 'test';
  } catch (error) {
    console.error('Erro ao verificar integridade do banco de dados:', error);
    return false;
  }
};

export { configureDBPersistence, checkDBIntegrity };