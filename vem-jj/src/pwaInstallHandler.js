// Script para capturar o evento beforeinstallprompt globalmente
// Este script deve ser importado no início da aplicação

// Armazena o evento beforeinstallprompt globalmente
window.deferredPromptEvent = null;

// Função para capturar o evento beforeinstallprompt
const captureInstallPrompt = () => {
  // Captura o evento beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    // Previne o comportamento padrão
    e.preventDefault();
    
    // Armazena o evento para uso posterior
    window.deferredPromptEvent = e;
    
    console.log('Evento beforeinstallprompt capturado globalmente');
  });
  
  console.log('Listener global de beforeinstallprompt registrado');
};

// Inicializa a captura do evento
captureInstallPrompt();

export default captureInstallPrompt;