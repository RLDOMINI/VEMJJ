import qrcode from 'qrcode-terminal';
import os from 'os';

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
const port = 5173; // Porta padrão do Vite
const url = `http://${ipAddress}:${port}/`;

console.log('\n\n======= ACESSO AO PWA VIA CELULAR =======');
console.log(`Escaneie o QR Code abaixo para acessar o PWA no seu celular:`);
console.log(`URL: ${url}\n`);

// Gerar QR Code para o URL
qrcode.generate(url, { small: false });

console.log('\nCertifique-se de que:');
console.log('1. Seu celular está conectado à mesma rede Wi-Fi do computador');
console.log('2. Não há firewall bloqueando a conexão');
console.log('3. O servidor Vite está rodando com a configuração host: \'0.0.0.0\'');
console.log('\nSe ainda não conseguir acessar, tente:');
console.log('- Desativar temporariamente o firewall do Windows');
console.log('- Verificar se a rede Wi-Fi está configurada como "Rede privada"');
console.log('- Usar um cabo USB para conectar o celular ao computador e ativar o tethering USB');