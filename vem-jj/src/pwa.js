import { registerSW } from 'virtual:pwa-register';

export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator) {
    try {
      console.log('Iniciando registro do Service Worker');
      // Configuração aprimorada do service worker
      const updateSW = registerSW({
        onNeedRefresh() {
          if (confirm('Nova versão disponível. Recarregar?')) {
            updateSW(true);
          }
        },
        onOfflineReady() {
          console.log('Aplicativo pronto para uso offline');
          // Mostrar mensagem para o usuário
          const event = new CustomEvent('pwa-ready');
          window.dispatchEvent(event);
        },
        // Configurações para garantir registro imediato e confiável
        immediate: true,
        registrationStrategy: 'registerWhenStable:30000',
        onRegistered(registration) {
          console.log('Service worker registrado com sucesso:', registration);
        },
        onRegisterError(error) {
          console.error('Erro ao registrar service worker:', error);
        }
      });
      
      // Verificar se o service worker foi registrado corretamente
      navigator.serviceWorker.ready.then(() => {
        console.log('Service Worker ativo e pronto');
      }).catch(error => {
        console.error('Erro ao ativar Service Worker:', error);
      });
      
      console.log('Service Worker registrado com sucesso');
    } catch (error) {
      console.error('Erro ao registrar Service Worker:', error);
    }
  } else {
    console.warn('Service Worker não é suportado neste navegador');
  }
};

// Função aprimorada para verificar se o app está instalado
export const isPWAInstalled = () => {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIOSStandalone = window.navigator.standalone;
  const isAndroidApp = document.referrer.includes('android-app://');
  const isFullscreen = window.matchMedia('(display-mode: fullscreen)').matches;
  const isMinimalUI = window.matchMedia('(display-mode: minimal-ui)').matches;
  
  const installed = isStandalone || isIOSStandalone || isAndroidApp || isFullscreen || isMinimalUI;
  
  console.log('Verificação de instalação do PWA:', {
    isStandalone,
    isIOSStandalone,
    isAndroidApp,
    isFullscreen,
    isMinimalUI,
    resultado: installed
  });
  
  return installed;
};