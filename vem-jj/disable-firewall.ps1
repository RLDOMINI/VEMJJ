# Script para desativar temporariamente o Firewall do Windows para a porta 5173
# Deve ser executado como administrador

# Verifica se está sendo executado como administrador
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
$isAdmin = $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Este script precisa ser executado como Administrador." -ForegroundColor Red
    Write-Host "Por favor, feche o PowerShell e execute novamente como Administrador." -ForegroundColor Red
    exit
}

# Cria uma regra de entrada para permitir a porta 5173 (Vite)
Write-Host "Criando regra de firewall para a porta 5173 (Vite)..." -ForegroundColor Yellow

try {
    # Verifica se a regra já existe
    $ruleExists = Get-NetFirewallRule -DisplayName "Vite Development Server" -ErrorAction SilentlyContinue
    
    if ($ruleExists) {
        Write-Host "A regra 'Vite Development Server' já existe. Removendo..." -ForegroundColor Cyan
        Remove-NetFirewallRule -DisplayName "Vite Development Server"
    }
    
    # Cria a regra de firewall
    New-NetFirewallRule -DisplayName "Vite Development Server" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -Profile Any -Description "Permite acesso ao servidor de desenvolvimento Vite na porta 5173"
    
    Write-Host "Regra de firewall criada com sucesso!" -ForegroundColor Green
    Write-Host "Agora o servidor Vite deve estar acessível em http://192.168.1.64:5173/" -ForegroundColor Green
} catch {
    Write-Host "Erro ao criar regra de firewall: $_" -ForegroundColor Red
    Write-Host "Tente executar o PowerShell como Administrador." -ForegroundColor Red
}

Write-Host ""
Write-Host "IMPORTANTE: Lembre-se de que esta regra de firewall permanecerá ativa até que você a remova." -ForegroundColor Yellow
Write-Host "Para remover a regra, execute o PowerShell como Administrador e digite:" -ForegroundColor Yellow
Write-Host "Remove-NetFirewallRule -DisplayName \"Vite Development Server\"" -ForegroundColor Cyan

Write-Host ""
Write-Host "Pressione qualquer tecla para sair..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")