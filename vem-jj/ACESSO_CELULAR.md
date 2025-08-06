# Guia de Acesso ao PWA pelo Celular

Este guia apresenta várias alternativas para acessar o PWA (Progressive Web App) pelo celular durante o desenvolvimento.

## Opção 1: Acesso via Wi-Fi (Padrão)

1. Certifique-se de que o celular e o computador estão na mesma rede Wi-Fi
2. Inicie o servidor de desenvolvimento com:
   ```
   npm run dev
   ```
3. O servidor estará disponível em:
   - Local (no computador): http://localhost:5173/
   - Rede (para acesso via celular): http://192.168.1.64:5173/
4. Abra o navegador no celular e digite o endereço IP da rede

### Gerar QR Code para facilitar o acesso

Para gerar um QR Code que facilite o acesso pelo celular:

```
node qrcode-server.js
```

Escaneie o QR Code com a câmera do celular para abrir o PWA diretamente.

## Opção 2: Acesso via USB Tethering

Se o acesso via Wi-Fi não funcionar, o USB Tethering é uma alternativa confiável:

1. Conecte o celular ao computador via cabo USB
2. Ative o USB Tethering no celular (veja detalhes em `usb-tethering.md`)
3. Abra o navegador no celular
4. Digite o endereço: `http://localhost:5173/`

Veja instruções detalhadas no arquivo `usb-tethering.md`.

## Opção 3: Desativar temporariamente o Firewall

Se o problema for o Firewall do Windows bloqueando a conexão:

1. Execute o PowerShell como Administrador
2. Navegue até a pasta do projeto
3. Execute o script:
   ```
   .\disable-firewall.ps1
   ```

Este script criará uma regra no Firewall para permitir o acesso à porta 5173.

## Opção 4: Configuração Alternativa do Vite

Se as opções anteriores não funcionarem, tente uma configuração alternativa:

1. Execute o script:
   ```
   node alternative-config.js
   ```
2. Reinicie o servidor:
   ```
   npm run dev
   ```

Este script modifica o `vite.config.js` com configurações alternativas que podem resolver problemas de acesso.

## Solução de Problemas

Se ainda estiver tendo problemas:

1. **Verifique a rede Wi-Fi**: Certifique-se de que a rede está configurada como "Rede privada" no Windows
2. **Teste com outro navegador**: Alguns navegadores móveis podem ter restrições
3. **Verifique o endereço IP**: O endereço IP do computador pode mudar se reconectar à rede
4. **Reinicie o servidor**: Pare e inicie novamente o servidor de desenvolvimento
5. **Verifique portas em uso**: Certifique-se de que a porta 5173 não está sendo usada por outro aplicativo

## Restaurando Configurações Originais

Se você usou a Opção 4 e quiser restaurar as configurações originais:

1. Renomeie o arquivo `vite.config.js.backup` para `vite.config.js`
2. Ou use o Git para restaurar o arquivo original:
   ```
   git checkout -- vite.config.js
   ```

## Removendo Regras do Firewall

Se você usou a Opção 3 e quiser remover a regra do Firewall:

1. Execute o PowerShell como Administrador
2. Execute o comando:
   ```
   Remove-NetFirewallRule -DisplayName "Vite Development Server"
   ```