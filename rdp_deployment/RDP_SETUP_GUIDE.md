# Windows RDP Deployment Guide - SocialNet Backend API

Follow this step-by-step guide to run the **SocialNet** backend API on your Windows RDP.

---

## Step 1: Install Prerequisites on the RDP
1. Log in to your Windows RDP.
2. Download and install **Node.js (LTS version)** from [https://nodejs.org](https://nodejs.org).
3. Verify installation in Command Prompt:
   ```cmd
   node -v
   npm -v
   ```

---

## Step 2: Database Setup (Recommended: MongoDB Atlas Free Tier)
Running a database directly on a cheap/shared RDP can result in data loss if the server crashes or restarts. We strongly recommend **MongoDB Atlas (Free M0 Cluster)**:
1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account.
2. Create a Free Shared Cluster.
3. Under **Network Access**, add IP `0.0.0.0/0` (Allow access from anywhere).
4. Under **Database Access**, create a user (e.g., `socialadmin`) and note the password.
5. Click **Connect** > **Drivers** > copy the connection string:
   ```
   mongodb+srv://socialadmin:<password>@cluster0.abcde.mongodb.net/socialnet?retryWrites=true&w=majority
   ```

*(Alternative: You can install MongoDB Community Server for Windows directly on the RDP if preferred).*

---

## Step 3: Transfer & Configure the Backend Code
1. Copy the `backend/` folder to your RDP (e.g. `C:\socialnet-backend`).
2. Open `C:\socialnet-backend\.env` in Notepad:
   - Set `MONGO_URI` to your MongoDB connection string.
   - Set `PORT=5000`.
   - Set `ADMIN_PASSWORD` to a secure admin password.

---

## Step 4: Open Windows Firewall Port 5000 (To accept incoming requests)
1. On the RDP, search for **Windows Defender Firewall with Advanced Security**.
2. Click **Inbound Rules** > **New Rule...**.
3. Select **Port** > Click **Next**.
4. Select **TCP**, enter **Specific local ports: `5000`** > Click **Next**.
5. Select **Allow the connection** > Click **Next**.
6. Check Domain, Private, and Public > Click **Next**.
7. Name it **SocialNet API Port 5000** and click **Finish**.

---

## Step 5: Start the Server

### Option A: Simple One-Click Run
Inside `rdp_deployment/`, double click `run_server.bat`. It will automatically install packages and launch the server.

### Option B: Professional 24/7 Auto-Restart with PM2 (Recommended)
Open Command Prompt as Administrator on RDP:
```cmd
npm install -g pm2
npm install -g pm2-windows-service

cd C:\socialnet-backend
npm install --omit=dev

REM Start with PM2
pm2 start src/server.js --name "socialnet-api"

REM Save process list to auto-start on RDP reboot
pm2 save
```

---

## Step 6: Public Access / Domain (SSL HTTPS)

If your RDP has a **Public IP**:
Your API will be accessible at: `http://YOUR_RDP_IP:5000/api/v1`

If your RDP is behind NAT (Private IP only) OR you want **Free HTTPS / SSL**:
Use **Cloudflare Tunnel (Free)**:
1. Download `cloudflared` for Windows on your RDP.
2. Run:
   ```cmd
   cloudflared tunnel --url http://localhost:5000
   ```
3. Cloudflare gives you an instant, secure public HTTPS URL (e.g., `https://random-name.trycloudflare.com`). Put this URL into Flutter app's `lib/core/constants/api_constants.dart`!
