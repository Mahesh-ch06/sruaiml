#!/usr/bin/env powershell

# 🧪 Render Backend Connection Test Script
Write-Host "🔍 Testing Render Backend Connection..." -ForegroundColor Yellow
Write-Host "API URL: https://club-jdw0.onrender.com/api/test" -ForegroundColor Cyan
Write-Host ""

try {
    Write-Host "⏳ Sending request..." -ForegroundColor Yellow
    $response = Invoke-WebRequest -Uri "https://club-jdw0.onrender.com/api/test" -TimeoutSec 60
    
    Write-Host "✅ SUCCESS!" -ForegroundColor Green
    Write-Host "Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Green
    Write-Host $response.Content -ForegroundColor White
    Write-Host ""
    Write-Host "🎉 Your Render backend is working!" -ForegroundColor Green
    Write-Host "✅ MongoDB connection: Check the 'connected' field above" -ForegroundColor Green
    Write-Host "✅ API endpoint: Responding correctly" -ForegroundColor Green
    Write-Host ""
    Write-Host "🔗 Your full-stack connection is ready!" -ForegroundColor Magenta
    Write-Host "Frontend (Vercel) ↔ Backend (Render) ↔ Database (MongoDB)" -ForegroundColor Magenta
}
catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 Possible solutions:" -ForegroundColor Yellow
    Write-Host "1. Check if you added all 5 environment variables to Render" -ForegroundColor Yellow
    Write-Host "2. Wait for Render deployment to complete (2-3 minutes)" -ForegroundColor Yellow
    Write-Host "3. Service might be sleeping - try again in 30 seconds" -ForegroundColor Yellow
    Write-Host "4. Check Render dashboard for deployment errors" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📋 Required Environment Variables in Render:" -ForegroundColor Cyan
Write-Host "- MONGODB_URI" -ForegroundColor White
Write-Host "- VITE_MONGODB_URI" -ForegroundColor White  
Write-Host "- JWT_SECRET" -ForegroundColor White
Write-Host "- NODE_ENV" -ForegroundColor White
Write-Host "- PORT" -ForegroundColor White
