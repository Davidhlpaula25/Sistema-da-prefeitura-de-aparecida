# Script de Inicialização Rápida
# Execute este arquivo para configurar o projeto automaticamente

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Sistema de Processos - Prefeitura" -ForegroundColor Cyan
Write-Host "  Script de Inicialização Rápida" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verifica Node.js
Write-Host "[1/6] Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js instalado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "Por favor, instale o Node.js: https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Verifica npm
Write-Host "[2/6] Verificando npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✓ npm instalado: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm não encontrado!" -ForegroundColor Red
    exit 1
}

# Verifica Angular CLI
Write-Host "[3/6] Verificando Angular CLI..." -ForegroundColor Yellow
try {
    $ngVersion = ng version --skip-confirmation 2>$null
    Write-Host "✓ Angular CLI instalado" -ForegroundColor Green
} catch {
    Write-Host "! Angular CLI não encontrado. Instalando..." -ForegroundColor Yellow
    npm install -g @angular/cli
    Write-Host "✓ Angular CLI instalado com sucesso!" -ForegroundColor Green
}

# Instala dependências
Write-Host "[4/6] Instalando dependências do projeto..." -ForegroundColor Yellow
Write-Host "   Isso pode levar alguns minutos..." -ForegroundColor Gray
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependências instaladas com sucesso!" -ForegroundColor Green
} else {
    Write-Host "✗ Erro ao instalar dependências!" -ForegroundColor Red
    exit 1
}

# Verifica configuração do Firebase
Write-Host "[5/6] Verificando configuração do Firebase..." -ForegroundColor Yellow
$envFile = "src\environments\environment.ts"
$content = Get-Content $envFile -Raw

if ($content -match "SUA_API_KEY_AQUI") {
    Write-Host "! ATENÇÃO: Firebase não configurado!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Próximos passos:" -ForegroundColor Cyan
    Write-Host "  1. Crie um projeto no Firebase: https://console.firebase.google.com/" -ForegroundColor White
    Write-Host "  2. Copie as configurações do Firebase" -ForegroundColor White
    Write-Host "  3. Edite: src\environments\environment.ts" -ForegroundColor White
    Write-Host "  4. Cole suas credenciais do Firebase" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "✓ Firebase configurado!" -ForegroundColor Green
}

# Resumo final
Write-Host "[6/6] Configuração concluída!" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRÓXIMOS PASSOS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($content -match "SUA_API_KEY_AQUI") {
    Write-Host "1. Configure o Firebase (veja INSTALACAO.md)" -ForegroundColor Yellow
    Write-Host "2. Execute: npm start" -ForegroundColor White
    Write-Host "3. Acesse: http://localhost:4200" -ForegroundColor White
} else {
    Write-Host "1. Execute: npm start" -ForegroundColor White
    Write-Host "2. Acesse: http://localhost:4200" -ForegroundColor White
    Write-Host "3. Comece a usar o sistema!" -ForegroundColor White
}

Write-Host ""
Write-Host "Documentação disponível em:" -ForegroundColor Cyan
Write-Host "  - README.md           (Visão geral)" -ForegroundColor Gray
Write-Host "  - INSTALACAO.md       (Guia completo)" -ForegroundColor Gray
Write-Host "  - DADOS_TESTE.md      (Exemplos)" -ForegroundColor Gray
Write-Host "  - ESTRUTURA_PROJETO.md (Estrutura)" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Pergunta se deseja iniciar o servidor
Write-Host ""
$resposta = Read-Host "Deseja iniciar o servidor de desenvolvimento agora? (S/N)"

if ($resposta -eq "S" -or $resposta -eq "s") {
    Write-Host ""
    Write-Host "Iniciando servidor..." -ForegroundColor Green
    Write-Host "Acesse: http://localhost:4200" -ForegroundColor Cyan
    Write-Host "Pressione Ctrl+C para parar o servidor" -ForegroundColor Gray
    Write-Host ""
    npm start
} else {
    Write-Host ""
    Write-Host "Para iniciar o servidor manualmente, execute:" -ForegroundColor Yellow
    Write-Host "  npm start" -ForegroundColor White
    Write-Host ""
}
