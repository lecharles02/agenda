# Script para otimizar imagens - Instruções e alternativas
# Como o ImageMagick não está instalado, aqui estão as opções:

Write-Host "=== OTIMIZAÇÃO DE IMAGENS RESPONSIVAS ===" -ForegroundColor Green
Write-Host ""

# Verificar se o arquivo existe
$inputImage = "public/imagens/foto1.webp"
if (-not (Test-Path $inputImage)) {
    Write-Host "Erro: Arquivo $inputImage não encontrado!" -ForegroundColor Red
    exit 1
}

# Mostrar tamanho atual
$currentSize = (Get-Item $inputImage).Length
$currentSizeKB = [math]::Round($currentSize / 1KB, 1)
Write-Host "Tamanho atual da imagem: $currentSizeKB KB" -ForegroundColor Yellow
Write-Host ""

Write-Host "OPÇÕES PARA OTIMIZAÇÃO:" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. ONLINE (Recomendado - Mais Fácil):" -ForegroundColor Green
Write-Host "   • Acesse: https://squoosh.app/" -ForegroundColor White
Write-Host "   • Faça upload da foto1.webp" -ForegroundColor White
Write-Host "   • Crie as seguintes versões:" -ForegroundColor White
Write-Host "     - 320x400px → salve como 'foto1-320w.webp'" -ForegroundColor Cyan
Write-Host "     - 427x533px → salve como 'foto1-427w.webp'" -ForegroundColor Cyan
Write-Host "     - 640x800px → salve como 'foto1-640w.webp'" -ForegroundColor Cyan
Write-Host "   • Use qualidade 80-85% para cada versão" -ForegroundColor White
Write-Host ""

Write-Host "2. FERRAMENTAS LOCAIS:" -ForegroundColor Green
Write-Host "   • ImageMagick: winget install ImageMagick.ImageMagick" -ForegroundColor White
Write-Host "   • GIMP (gratuito): https://www.gimp.org/downloads/" -ForegroundColor White
Write-Host "   • Photoshop (pago)" -ForegroundColor White
Write-Host ""

Write-Host "3. EXTENSÕES VS CODE:" -ForegroundColor Green
Write-Host "   • Image Optimizer" -ForegroundColor White
Write-Host "   • TinyPNG" -ForegroundColor White
Write-Host ""

Write-Host "TAMANHOS ESPERADOS APÓS OTIMIZAÇÃO:" -ForegroundColor Yellow
Write-Host "• foto1-320w.webp: ~45-60 KB" -ForegroundColor Cyan
Write-Host "• foto1-427w.webp: ~80-100 KB (versão principal)" -ForegroundColor Cyan
Write-Host "• foto1-640w.webp: ~120-150 KB" -ForegroundColor Cyan
Write-Host "• Economia total: ~150-200 KB" -ForegroundColor Green
Write-Host ""

Write-Host "APÓS CRIAR AS IMAGENS:" -ForegroundColor Yellow
Write-Host "1. Coloque todas na pasta public/imagens/" -ForegroundColor White
Write-Host "2. Execute: npm run build" -ForegroundColor White
Write-Host "3. Teste no navegador" -ForegroundColor White
Write-Host ""

Write-Host "O código já está configurado para usar as imagens responsivas!" -ForegroundColor Green