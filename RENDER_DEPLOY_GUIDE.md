# Free Cloud Deployment Guide (Render.com)

With **Render.com**, your backend runs **100% Free** in the cloud 24/7. Once deployed, you do **NOT** need your PC or RDP anymore!

---

### Step 1: Create a Free Render Account
1. Open [https://render.com](https://render.com) in your browser.
2. Click **"Get Started"** or **"Sign In"** (Sign in with your GitHub account is recommended).

---

### Step 2: Push Backend to GitHub
Open Command Prompt in `c:\Users\ahsan\OneDrive\Desktop\WA Sender\backend`:
```cmd
git init
git add .
git commit -m "SocialLinks Backend"
```
Create a new free repository on [github.com](https://github.com) named `sociallinks-backend`, then run:
```cmd
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/sociallinks-backend.git
git branch -M main
git push -u origin main
```

---

### Step 3: Deploy on Render in 2 Clicks
1. In your Render Dashboard, click **New +** -> **Web Service**.
2. Select your `sociallinks-backend` repository.
3. Settings:
   - **Name:** `sociallinks-api`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Under **Environment Variables**, add:
   - `MONGO_URI` = `mongodb+srv://shshobii_db_user:uptwzHj7sWpeJQYr@cluster0.fkwxyxz.mongodb.net/socialnet?retryWrites=true&w=majority&appName=Cluster0`
   - `JWT_SECRET` = `socialnet_super_secret_jwt_key_2026_change_in_production`
   - `ADMIN_EMAIL` = `admin@socialnet.com`
   - `ADMIN_PASSWORD` = `AdminSecurePassword123!`
5. Click **"Create Web Service"**!

---

### Step 4: Your Permanent Public URL
Within 1-2 minutes, Render will give you a permanent live HTTPS URL, for example:
```text
https://sociallinks-api.onrender.com
```

Once you have this URL, your app is 100% cloud-hosted 24/7 forever, with zero monthly cost and zero maintenance!
