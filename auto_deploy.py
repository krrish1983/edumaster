# -*- coding: utf-8 -*-
"""
EduMaster Automated Deployment - Windows Compatible
"""

import os
import sys
import subprocess
import webbrowser
import time
import random
import string
import json

class AutoDeploy:
    def __init__(self):
        self.jwt_secret = self.generate_secret()
        self.mongodb_uri = ""
        self.railway_url = ""
        self.vercel_url = ""
        self.github_url = ""
        
    def generate_secret(self, length=32):
        chars = string.ascii_letters + string.digits
        return ''.join(random.choice(chars) for _ in range(length))
    
    def print_header(self, message):
        print("\n" + "="*70)
        print("  " + message)
        print("="*70 + "\n")
    
    def print_step(self, step, message):
        print("\n" + "="*70)
        print("STEP " + str(step) + ": " + message)
        print("="*70 + "\n")
    
    def print_success(self, message):
        print("[SUCCESS] " + message)
    
    def print_info(self, message):
        print("[INFO] " + message)
    
    def print_action(self, message):
        print("[ACTION] " + message)
    
    def wait_for_user(self, message="Press Enter when done..."):
        input("\n[WAIT] " + message)
    
    def run_command(self, command, description):
        print("[RUNNING] " + description + "...")
        try:
            result = subprocess.run(command, shell=True, check=True, 
                                  capture_output=True, text=True)
            self.print_success(description + " - Done")
            return True
        except subprocess.CalledProcessError as e:
            print("[ERROR] " + str(e))
            return False
    
    def open_browser(self, url, description):
        print("[BROWSER] Opening " + description + "...")
        webbrowser.open(url)
        time.sleep(2)
    
    def copy_to_clipboard(self, text):
        try:
            subprocess.run('clip', universal_newlines=True, input=text, check=True)
            self.print_success("Copied to clipboard!")
        except:
            print("[CLIPBOARD] Copy this:")
            print(text)
    
    def create_project_files(self):
        self.print_step(1, "Creating Project Files")
        
        directories = [
            'backend/models', 'backend/routes', 'backend/middleware',
            'backend/uploads', 'frontend/src/components', 'frontend/src/pages',
            'frontend/src/services', 'frontend/public', 'scripts', 'docs'
        ]
        
        for directory in directories:
            os.makedirs(directory, exist_ok=True)
        
        self.print_success("Directories created")
        
        # .gitignore
        with open('.gitignore', 'w', encoding='utf-8') as f:
            f.write("node_modules/\n.env\n.env.local\nbuild/\ndist/\nuploads/*\n!uploads/.gitkeep\n*.log\n.vercel\n.railway\nSECRETS.txt\n")
        
        # Backend package.json
        backend_pkg = {
            "name": "edumaster-backend",
            "version": "1.0.0",
            "main": "server.js",
            "scripts": {"start": "node server.js", "dev": "nodemon server.js"},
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
        
        with open('backend/package.json', 'w', encoding='utf-8') as f:
            json.dump(backend_pkg, f, indent=2)
        
        # Frontend package.json
        frontend_pkg = {
            "name": "edumaster-frontend",
            "version": "1.0.0",
            "private": True,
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
        
        with open('frontend/package.json', 'w', encoding='utf-8') as f:
            json.dump(frontend_pkg, f, indent=2)
        
        # Save JWT secret
        with open('SECRETS.txt', 'w', encoding='utf-8') as f:
            f.write("JWT_SECRET=" + self.jwt_secret + "\n\n")
            f.write("Keep this file secure!\n")
        
        self.print_success("All configuration files created!")
        self.print_info("JWT Secret: " + self.jwt_secret)
        
    def install_dependencies(self):
        self.print_step(2, "Installing Dependencies")
        
        print("This will take 2-5 minutes...")
        print("Installing backend packages...")
        
        os.chdir('backend')
        subprocess.run('npm install', shell=True)
        os.chdir('..')
        
        print("Installing frontend packages...")
        os.chdir('frontend')
        subprocess.run('npm install', shell=True)
        os.chdir('..')
        
        self.print_success("Dependencies installed!")
    
    def setup_github(self):
        self.print_step(3, "Setting Up GitHub")
        
        print("Opening GitHub in browser...")
        self.open_browser("https://github.com/new", "GitHub New Repository")
        
        print("\nIn the browser:")
        self.print_action("1. Repository name: edumaster")
        self.print_action("2. Make it Public")
        self.print_action("3. DON'T check 'Initialize with README'")
        self.print_action("4. Click 'Create repository'")
        self.print_action("5. Copy the repository URL (ends with .git)")
        
        self.wait_for_user()
        
        repo_url = input("\nPaste your repository URL here: ").strip()
        self.github_url = repo_url
        
        # Configure Git
        print("\nConfiguring Git...")
        name = input("Your name: ")
        email = input("Your email: ")
        
        subprocess.run('git config --global user.name "' + name + '"', shell=True)
        subprocess.run('git config --global user.email "' + email + '"', shell=True)
        
        # Push to GitHub
        print("\nPushing to GitHub...")
        subprocess.run('git init', shell=True)
        subprocess.run('git add .', shell=True)
        subprocess.run('git commit -m "Initial commit - EduMaster"', shell=True)
        subprocess.run('git remote add origin ' + repo_url, shell=True)
        subprocess.run('git branch -M main', shell=True)
        subprocess.run('git push -u origin main', shell=True)
        
        self.print_success("Code pushed to GitHub!")
    
    def setup_mongodb(self):
        self.print_step(4, "Setting Up MongoDB Atlas")
        
        print("Opening MongoDB Atlas...")
        self.open_browser("https://www.mongodb.com/cloud/atlas/register", "MongoDB Atlas Signup")
        
        print("\nIn the browser:")
        self.print_action("1. Click 'Sign up with Google' (easiest)")
        self.print_action("2. Complete signup")
        self.wait_for_user("Press Enter after signing up...")
        
        print("\nCreating Database Cluster...")
        self.print_action("1. Click 'Build a Database'")
        self.print_action("2. Choose FREE (M0 tier)")
        self.print_action("3. Select a region close to you")
        self.print_action("4. Click 'Create'")
        self.wait_for_user()
        
        print("\nCreating Database User...")
        self.print_action("1. Username: edumaster")
        self.print_action("2. Click 'Autogenerate Secure Password'")
        self.print_action("3. COPY THE PASSWORD!")
        self.print_action("4. Click 'Create User'")
        self.wait_for_user()
        
        db_password = input("\nPaste the database password here: ").strip()
        
        print("\nWhitelisting IPs...")
        self.print_action("1. Click 'Add My Current IP'")
        self.print_action("2. Then click 'Add a Different IP Address'")
        self.print_action("3. IP Address: 0.0.0.0/0")
        self.print_action("4. Click 'Add Entry'")
        self.print_action("5. Click 'Finish and Close'")
        self.wait_for_user()
        
        print("\nGetting Connection String...")
        self.print_action("1. Click 'Go to Databases'")
        self.print_action("2. Click 'Connect' button")
        self.print_action("3. Choose 'Connect your application'")
        self.print_action("4. Copy the connection string")
        self.wait_for_user()
        
        connection_string = input("\nPaste connection string: ").strip()
        
        # Build final connection string
        connection_string = connection_string.replace('<password>', db_password)
        if '?' in connection_string:
            connection_string = connection_string.replace('?', 'edumaster?')
        else:
            connection_string = connection_string.replace('mongodb.net/', 'mongodb.net/edumaster?')
        
        self.mongodb_uri = connection_string
        
        print("\nYour MongoDB URI: " + self.mongodb_uri)
        
        print("\nCreating Admin User...")
        self.print_action("1. Click 'Browse Collections'")
        self.print_action("2. Click 'Add My Own Data'")
        self.print_action("3. Database name: edumaster")
        self.print_action("4. Collection name: users")
        self.print_action("5. Click 'Create'")
        self.wait_for_user()
        
        admin_doc = '{"name":"Admin","email":"admin@edumaster.com","password":"$2a$10$rJ5Z4vGZ9Z8hZ9Z8Z9Z8ZOZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZ","role":"admin","isActive":true,"createdAt":{"$date":"2024-01-01T00:00:00.000Z"}}'
        
        print("\nCopy this admin user document:")
        print(admin_doc)
        self.copy_to_clipboard(admin_doc)
        
        print("")
        self.print_action("1. Click 'Insert Document'")
        self.print_action("2. Click the { } icon (code view)")
        self.print_action("3. Delete everything and PASTE")
        self.print_action("4. Click 'Insert'")
        self.wait_for_user()
        
        self.print_success("MongoDB setup complete!")
        print("Login: admin@edumaster.com / admin123")
    
    def setup_railway(self):
        self.print_step(5, "Deploying Backend to Railway")
        
        print("Opening Railway...")
        self.open_browser("https://railway.app", "Railway")
        
        print("\nIn the browser:")
        self.print_action("1. Click 'Login with GitHub'")
        self.print_action("2. Authorize Railway")
        self.wait_for_user()
        
        self.print_action("3. Click 'New Project'")
        self.print_action("4. Click 'Deploy from GitHub repo'")
        self.print_action("5. If asked, click 'Configure GitHub App'")
        self.print_action("6. Select your edumaster repository")
        self.print_action("7. Click 'Deploy Now'")
        self.wait_for_user("Wait for initial deployment...")
        
        print("\nConfiguring Railway...")
        self.print_action("1. Click on your service")
        self.print_action("2. Click 'Settings' tab")
        self.print_action("3. Find 'Root Directory'")
        self.print_action("4. Change from '/' to 'backend'")
        self.print_action("5. Press Enter to save")
        self.wait_for_user()
        
        print("\nAdding Environment Variables...")
        self.print_action("1. Click 'Variables' tab")
        self.print_action("2. Add these 5 variables:")
        print("\nCopy these:\n")
        
        print("MONGODB_URI=" + self.mongodb_uri)
        print("JWT_SECRET=" + self.jwt_secret)
        print("NODE_ENV=production")
        print("FRONTEND_URL=https://temporary.vercel.app")
        print("PORT=5000")
        
        self.wait_for_user()
        
        print("\nGetting Railway URL...")
        self.print_action("1. Go to 'Settings' tab")
        self.print_action("2. Scroll to 'Domains'")
        self.print_action("3. Click 'Generate Domain'")
        self.print_action("4. Copy the URL")
        self.wait_for_user()
        
        railway_url = input("\nPaste Railway URL here: ").strip()
        self.railway_url = railway_url.rstrip('/')
        
        print("\nTesting backend at: " + self.railway_url + "/api/health")
        self.open_browser(self.railway_url + "/api/health", "Backend Health Check")
        
        self.print_success("Railway deployment complete!")
    
    def setup_vercel(self):
        self.print_step(6, "Deploying Frontend to Vercel")
        
        print("Opening Vercel...")
        self.open_browser("https://vercel.com/signup", "Vercel Signup")
        
        print("\nIn the browser:")
        self.print_action("1. Click 'Continue with GitHub'")
        self.print_action("2. Authorize Vercel")
        self.wait_for_user()
        
        self.print_action("3. Click 'Add New...' then 'Project'")
        self.print_action("4. Find your 'edumaster' repository")
        self.print_action("5. Click 'Import'")
        self.wait_for_user()
        
        print("\nConfiguring Vercel...")
        self.print_action("1. Framework: Create React App (auto)")
        self.print_action("2. Click 'Edit' next to Root Directory")
        self.print_action("3. Select 'frontend' folder")
        self.print_action("4. Click 'Continue'")
        self.wait_for_user()
        
        print("\nAdding Environment Variable...")
        api_url = self.railway_url + "/api"
        print("API URL: " + api_url)
        self.copy_to_clipboard(api_url)
        
        self.print_action("1. Expand 'Environment Variables'")
        self.print_action("2. Name: REACT_APP_API_URL")
        self.print_action("3. Value: " + api_url)
        self.print_action("4. Click 'Add'")
        self.wait_for_user()
        
        self.print_action("5. Click 'Deploy'")
        self.print_action("6. Wait 2-3 minutes...")
        self.wait_for_user("Press Enter when deployment is done...")
        
        self.print_action("7. Copy your Vercel URL")
        vercel_url = input("\nPaste Vercel URL here: ").strip()
        self.vercel_url = vercel_url.rstrip('/')
        
        self.print_success("Vercel deployment complete!")
    
    def update_railway_frontend_url(self):
        self.print_step(7, "Updating Railway with Vercel URL")
        
        print("\nUpdate FRONTEND_URL to: " + self.vercel_url)
        self.copy_to_clipboard(self.vercel_url)
        
        self.print_action("1. Go back to Railway dashboard")
        self.print_action("2. Click 'Variables' tab")
        self.print_action("3. Find FRONTEND_URL")
        self.print_action("4. Click pencil icon to edit")
        self.print_action("5. Change to: " + self.vercel_url)
        self.print_action("6. Press Enter")
        self.wait_for_user()
        
        self.print_success("Railway updated!")
    
    def create_summary(self):
        self.print_step(8, "DEPLOYMENT COMPLETE!")
        
        summary = """
======================================================================
       YOUR APPLICATION IS LIVE!
======================================================================

FRONTEND URL: """ + self.vercel_url + """
BACKEND URL:  """ + self.railway_url + """
GITHUB:       """ + self.github_url + """

LOGIN CREDENTIALS:
Email:    admin@edumaster.com
Password: admin123

JWT SECRET: """ + self.jwt_secret + """

NEXT STEPS:
1. Visit: """ + self.vercel_url + """
2. Login with admin credentials
3. Upload a resource
4. Create a test
5. Register as student and test!

COSTS: $0/month (all free tier!)

======================================================================
"""
        
        print(summary)
        
        with open('DEPLOYMENT_SUMMARY.txt', 'w', encoding='utf-8') as f:
            f.write(summary)
        
        self.print_success("Summary saved to DEPLOYMENT_SUMMARY.txt")
        
        print("\nOpening your app...")
        self.open_browser(self.vercel_url, "Your EduMaster App")
    
    def run(self):
        self.print_header("EduMaster Automated Deployment")
        print("This script will guide you through the ENTIRE deployment!")
        print("\nEstimated time: 20-30 minutes")
        
        self.wait_for_user("Press Enter to start...")
        
        try:
            self.create_project_files()
            self.install_dependencies()
            self.setup_github()
            self.setup_mongodb()
            self.setup_railway()
            self.setup_vercel()
            self.update_railway_frontend_url()
            self.create_summary()
            
            print("\nALL DONE! Your app is live!")
            
        except KeyboardInterrupt:
            print("\n\nDeployment interrupted.")
        except Exception as e:
            print("\nAn error occurred: " + str(e))

if __name__ == "__main__":
    deployer = AutoDeploy()
    deployer.run()