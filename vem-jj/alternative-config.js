// Script para modificar o vite.config.js com configurações alternativas
// Execute com: node alternative-config.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

// Obter o diretório atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Função para obter o endereço IP da máquina na rede local
function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Ignorar endereços IPv6 e interfaces de loopback
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1'; // Fallback para localhost
}

const ipAddress = getLocalIpAddress();
const configPath = path.join(__dirname, 'vite.config.js');

// Ler o arquivo de configuração atual
fs.readFile(configPath, 'utf8', (err, data) => {
  if (err) {
    console.error('Erro ao ler o arquivo vite.config.js:', err);
    return;
  }

  // Configuração alternativa para o servidor
  const serverConfig = `  server: {
    host: true, // Escuta em todas as interfaces de rede
    port: 5173,
    strictPort: true,
    hmr: {
      host: '${ipAddress}',
      port: 5173,
      clientPort: 5173, // Força o cliente a usar esta porta
      protocol: 'ws',
    },
    watch: {
      usePolling: true, // Pode ajudar em alguns ambientes
    },
  },`;

  // Substituir a configuração do servidor
  const updatedConfig = data.replace(
    /server:\s*{[^}]*}/s,
    serverConfig
  );

  // Criar um backup do arquivo original
  fs.writeFile(`${configPath}.backup`, data, 'utf8', (err) => {
    if (err) {
      console.error('Erro ao criar backup do arquivo vite.config.js:', err);
      return;
    }
    console.log('Backup do arquivo vite.config.js criado com sucesso!');
  });

  // Escrever a nova configuração
  fs.writeFile(configPath, updatedConfig, 'utf8', (err) => {
    if (err) {
      console.error('Erro ao atualizar o arquivo vite.config.js:', err);
      return;
    }
    console.log('Arquivo vite.config.js atualizado com sucesso!');
    console.log('\nConfigurações alternativas aplicadas:');
    console.log('- host: true (escuta em todas as interfaces de rede)');
    console.log('- hmr.clientPort: 5173 (força o cliente a usar esta porta)');
    console.log('- watch.usePolling: true (pode ajudar em alguns ambientes)');
    console.log('\nReinicie o servidor com "npm run dev" para aplicar as alterações.');
    console.log(`\nO servidor estará disponível em: http://${ipAddress}:5173/`);
    console.log('\nSe ainda não conseguir acessar, tente:');
    console.log('1. Desativar temporariamente o firewall do Windows');
    console.log('2. Usar o USB Tethering conforme descrito em usb-tethering.md');
  });
});