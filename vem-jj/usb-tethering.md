# Acesso ao PWA via USB Tethering

Se você estiver tendo problemas para acessar o PWA pelo Wi-Fi, o USB Tethering é uma alternativa confiável.

## Configuração do USB Tethering

### No Android:

1. Conecte seu celular ao computador via cabo USB
2. Nas configurações do celular, vá para:
   - **Configurações** > **Rede e Internet** > **Ponto de acesso e tethering**
3. Ative a opção **Tethering USB**
4. Seu computador agora estará conectado à internet do celular, mas o importante é que o celular também estará na mesma rede do computador

### No iPhone:

1. Conecte seu iPhone ao computador via cabo USB
2. Nas configurações do iPhone, vá para:
   - **Configurações** > **Acesso Pessoal**
3. Ative a opção **Acesso Pessoal**
4. Se solicitado, permita a conexão USB

## Acessando o PWA via USB Tethering

1. Com o USB Tethering ativado, o servidor de desenvolvimento estará acessível no celular
2. Abra o navegador no celular
3. Digite o endereço: `http://localhost:5173/`

## Vantagens do USB Tethering

- Contorna problemas de firewall e configurações de rede
- Conexão mais estável e rápida
- Não depende da configuração da rede Wi-Fi
- Funciona mesmo em redes restritas

## Solução de Problemas

Se ainda assim não conseguir acessar o PWA:

1. Verifique se o servidor de desenvolvimento está rodando
2. Tente reiniciar o servidor com `npm run dev`
3. Verifique se o USB Tethering está ativado corretamente
4. Tente usar um navegador diferente no celular