# EduMaster Deployment Setup Script for Windows
Write-Host "EduMaster Deployment Setup" -ForegroundColor Cyan
Write-Host "=" * 70

# Generate JWT Secret
function Generate-Secret {
    $chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    $secret = -join ((1..32) | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
    return $secret
}

$jwtSecret = Generate-Secret
Write-Host "Generated JWT Secret: $jwtSecret" -ForegroundColor Green

# Create directories
Write-Host "`nCreating directories..." -ForegroundColor Yellow
$directories = @(
    "backend/models",
    "backend/routes",
    "backend/middleware",
    "backend/uploads",
    "frontend/src/components",
    "frontend/src/pages",
    "frontend/src/services",
    "frontend/public",
    "scripts",
    "docs"
)

foreach ($dir in $directories) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Write-Host "Created: $dir" -ForegroundColor Green
}

# Create .gitignore
$gitignoreContent = @"
node_modules/
.env
.env.local
.DS_Store
build/
dist/
uploads/*
!uploads/.gitkeep
*.log
.vercel
.railway
"@
Set-Content -Path ".gitignore" -Value $gitignoreContent
Write-Host "Created: .gitignore" -ForegroundColor Green

# Create backend package.json
$backendPackage = @"
{
  "name": "edumaster-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "multer": "^1.4.5-lts.1",
    "express-validator": "^7.0.1"
  }
}
"@
Set-Content -Path "backend/package.json" -Value $backendPackage
Write-Host "Created: backend/package.json" -ForegroundColor Green

# Create frontend package.json
$frontendPackage = @"
{
  "name": "edumaster-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.10.0",
    "axios": "^1.3.4",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "vercel-build": "react-scripts build"
  }
}
"@
Set-Content -Path "frontend/package.json" -Value $frontendPackage
Write-Host "Created: frontend/package.json" -ForegroundColor Green

# Create SECRETS.txt
$secretsContent = @"
JWT_SECRET=$jwtSecret

IMPORTANT: Keep this secure!
Use this in Railway environment variables.
"@
Set-Content -Path "SECRETS.txt" -Value $secretsContent
Write-Host "Created: SECRETS.txt" -ForegroundColor Green

# Create Quick Start guide
$quickstart = @"
# EduMaster Quick Start

## 1. Install Dependencies
Run: scripts\install_dependencies.bat

## 2. Push to GitHub
Run: scripts\push_to_github.bat

## 3. Setup MongoDB Atlas
- Create account at mongodb.com
- Create free cluster
- Get connection string

## 4. Deploy to Railway
- Login at railway.app with GitHub
- Import your repository
- Set environment variables (see SECRETS.txt)

## 5. Deploy to Vercel
- Login at vercel.com with GitHub
- Import your repository
- Set REACT_APP_API_URL

Done!
"@
Set-Content -Path "QUICKSTART.md" -Value $quickstart
Write-Host "Created: QUICKSTART.md" -ForegroundColor Green

Write-Host "`n" + "=" * 70 -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Read QUICKSTART.md"
Write-Host "2. Your JWT secret is in SECRETS.txt"
Write-Host "3. Run scripts\install_dependencies.bat"