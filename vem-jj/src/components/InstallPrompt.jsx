import { useState, useEffect } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography, TextField, IconButton } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { isPWAInstalled } from '../pwa';

const InstallPrompt = () => {
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [networkUrl, setNetworkUrl] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    // Função para lidar com o evento beforeinstallprompt
    const handleBeforeInstallPrompt = (e) => {
      // Previne o comportamento padrão
      e.preventDefault();
      // Armazena o evento para uso posterior
      setDeferredPrompt(e);
      console.log('Evento beforeinstallprompt capturado com sucesso');
      // Mostra o diálogo personalizado
      setShowInstallPrompt(true);
    };

    // Detecta se o app pode ser instalado
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    console.log('Listener de beforeinstallprompt registrado');

    // Verifica se o app já está instalado usando a função auxiliar
    if (!isPWAInstalled()) {
      console.log('App não está instalado, verificando condições para exibir prompt');
      // Se não estiver instalado e não estiver sendo exibido em um iframe
      if (window === window.parent) {
        // Detecta se é um dispositivo móvel
        const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        console.log('Dispositivo móvel detectado:', isMobile);
        
        // Força a exibição do prompt após 2 segundos em dispositivos móveis
        // ou após 5 segundos em desktops
        setTimeout(() => {
          if (!showInstallPrompt && !deferredPrompt) {
            console.log('Exibindo prompt de instalação manualmente');
            setShowInstallPrompt(true);
          }
        }, isMobile ? 2000 : 5000);
      }
    } else {
      console.log('App já está instalado, não exibindo prompt');
    }

    // Obter o URL da rede local do localStorage
    const savedNetworkUrl = localStorage.getItem('network_url');
    if (savedNetworkUrl) {
      setNetworkUrl(savedNetworkUrl);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Função para copiar o URL da rede local para a área de transferência
  const handleCopyNetworkUrl = () => {
    if (networkUrl) {
      navigator.clipboard.writeText(networkUrl)
        .then(() => {
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        })
        .catch(err => {
          console.error('Erro ao copiar URL:', err);
        });
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      try {
        // Mostra o prompt de instalação nativo para Android
        console.log('Exibindo prompt de instalação nativo');
        deferredPrompt.prompt();
        
        // Não fechar o diálogo até que o usuário faça uma escolha
        // Isso evita que o prompt de instalação seja fechado prematuramente
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`Usuário escolheu: ${outcome}`);
        
        // Limpa o evento armazenado
        setDeferredPrompt(null);
        
        // Agora podemos fechar o diálogo com segurança
        setShowInstallPrompt(false);
        
        // Se o usuário aceitou, podemos mostrar uma mensagem de sucesso
        if (outcome === 'accepted') {
          console.log('Instalação aceita pelo usuário');
        }
      } catch (error) {
        console.error('Erro ao exibir prompt de instalação:', error);
        // Em caso de erro, mantemos o diálogo aberto para que o usuário possa tentar novamente
      }
    } else {
      // Instruções para iOS onde o evento beforeinstallprompt não é suportado
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isIOS) {
        console.log('Dispositivo iOS detectado, mostrando instruções manuais');
        // As instruções para iOS são mostradas no diálogo
        // Não fechamos o diálogo para que o usuário possa seguir as instruções
      } else {
        // Para Android, se não temos o evento, podemos tentar forçar a exibição do prompt
        console.log('Tentando forçar exibição do prompt em Android sem evento beforeinstallprompt');
        
        // Em dispositivos Android, tentamos uma abordagem alternativa
        try {
          // Verificar se o navegador suporta a API de instalação
          if (navigator.getInstalledRelatedApps) {
            console.log('Verificando apps relacionados instalados');
            const relatedApps = await navigator.getInstalledRelatedApps();
            console.log('Apps relacionados:', relatedApps);
          }
          
          // Não fechamos o diálogo imediatamente para dar tempo ao usuário
        } catch (androidError) {
          console.error('Erro ao verificar instalação no Android:', androidError);
        }
      }
    }
  };

  const handleClose = () => {
    setShowInstallPrompt(false);
  };

  return (
    <Dialog
      open={showInstallPrompt}
      onClose={handleClose}
      aria-labelledby="install-dialog-title"
      aria-describedby="install-dialog-description"
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          m: { xs: 2, sm: 4 }
        }
      }}
    >
      <DialogTitle id="install-dialog-title" sx={{ color: '#D4AF37', fontWeight: 'bold' }}>
        Instalar VEM-JJ
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="install-dialog-description">
          Deseja instalar o aplicativo VEM-JJ no seu dispositivo? Isso permitirá um acesso mais rápido e uma experiência melhor.
        </DialogContentText>
        
        {networkUrl && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Acesse em outros dispositivos na mesma rede:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                fullWidth
                size="small"
                value={networkUrl}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <IconButton onClick={handleCopyNetworkUrl} size="small" color="primary">
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  ),
                }}
                sx={{ bgcolor: 'white' }}
              />
            </Box>
            {copySuccess && (
              <Typography variant="caption" color="success.main" sx={{ mt: 1, display: 'block' }}>
                URL copiado para a área de transferência!
              </Typography>
            )}
          </Box>
        )}
        
        {/iPhone|iPad|iPod/i.test(navigator.userAgent) && !deferredPrompt && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Para instalar no iOS:
            </Typography>
            <Typography variant="body2">
              1. Toque no ícone de compartilhamento <span style={{ fontSize: '1.2em' }}>⎙</span> na barra de navegação
            </Typography>
            <Typography variant="body2">
              2. Role para baixo e toque em "Adicionar à Tela de Início"
            </Typography>
            <Typography variant="body2">
              3. Toque em "Adicionar" no canto superior direito
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} sx={{ color: '#D4AF37' }}>
          Continuar na Web
        </Button>
        <Button onClick={handleInstall} variant="contained" sx={{ bgcolor: '#D4AF37', color: 'white', '&:hover': { bgcolor: '#BF9F30' } }}>
          Instalar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InstallPrompt;