# Deployment Guide

## Quick Deploy Options

### 🚀 Option 1: Render.com (RECOMMENDED - Easiest)

**Advantages:**
- ✅ Free tier available
- ✅ Automatic GitHub deployment
- ✅ No credit card required initially
- ✅ Simple UI
- ✅ Custom domain support

**Steps:**
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Select your repository: `Employee-leave-management-system`
5. Configure:
   - **Name**: `employee-leave-management`
   - **Environment**: `Node`
   - **Plan**: `Free`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
6. Add environment variables (if needed)
7. Click "Deploy Web Service"
8. Wait 2-5 minutes for deployment
9. Access at: `https://employee-leave-management.onrender.com`

---

### 🚂 Option 2: Railway.app

**Advantages:**
- ✅ Free $5 credits per month
- ✅ Very beginner-friendly
- ✅ GitHub auto-deploy
- ✅ Good for testing

**Steps:**
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project → Deploy from GitHub repo
4. Select `Employee-leave-management-system`
5. Railway auto-detects Node.js
6. Configure environment variables if needed
7. Deploy automatically
8. Access your deployed app from the Railway dashboard

---

### ☁️ Option 3: Google Cloud Run

**Advantages:**
- ✅ Free tier: 2M requests/month
- ✅ Fast cold starts
- ✅ Scalable
- ⚠️ Requires credit card

**Steps:**
1. Install Google Cloud CLI: [cloud.google.com/sdk](https://cloud.google.com/sdk)
2. Initialize:
   ```bash
   gcloud init
   gcloud auth login
   ```
3. Build Docker image:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT_ID/employee-leave-management
   ```
4. Deploy to Cloud Run:
   ```bash
   gcloud run deploy employee-leave-management \
     --image gcr.io/PROJECT_ID/employee-leave-management \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --port 5000
   ```
5. Note the service URL provided

---

### 🐳 Option 4: Self-Hosted (VPS)

**Advantages:**
- ✅ Full control
- ✅ No platform restrictions
- ✅ Permanent free options (Replit, etc.)

**Using Replit (Free):**
1. Go to [replit.com](https://replit.com)
2. Click "Import from GitHub"
3. Paste: `https://github.com/naveenraj-svg/Employee-leave-management-system`
4. Replit handles deployment automatically
5. Access your app via Replit's URL

**Using DigitalOcean ($5-6/month):**
1. Create droplet (Ubuntu 22.04)
2. SSH into server
3. Clone repository:
   ```bash
   git clone https://github.com/naveenraj-svg/Employee-leave-management-system.git
   cd Employee-leave-management-system
   ```
4. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
5. Install PM2 for process management:
   ```bash
   sudo npm install -g pm2
   ```
6. Setup and run:
   ```bash
   npm install
   npm run build
   pm2 start dist/server.cjs --name "employee-leave"
   pm2 save
   pm2 startup
   ```

---

## Environment Variables

Create a `.env.local` file in production with:

```env
NODE_ENV=production
PORT=5000
VITE_API_URL=https://your-deployed-url.com
```

---

## Monitoring & Logs

### Render.com
- Dashboard → Logs tab shows real-time logs

### Railway
- Railway Dashboard → Deployments → View logs

### Google Cloud Run
- Cloud Console → Cloud Run → Select service → Logs

---

## Custom Domain Setup

### For Render.com:
1. Go to Service Settings
2. Under "Custom Domains", add your domain
3. Add CNAME record pointing to Render's domain

### For Railway:
1. Dashboard → Domain
2. Add custom domain
3. Update DNS records

---

## Performance Tips

1. **Use Gzip compression** - Already enabled in Express
2. **Caching** - Configure in middleware
3. **Database optimization** - If adding database, use connection pooling
4. **CDN** - Consider Cloudflare for static assets

---

## Troubleshooting

### Build fails
```bash
# Clear cache and rebuild
npm run clean
npm install
npm run build
```

### Port already in use
The app uses port 5000. Make sure it's available or update in server.ts

### Environment variables not loading
Ensure variables are set in platform's dashboard, not just locally

### CORS issues
Update server.ts CORS configuration if frontend is on different domain

---

## Next Steps

1. ✅ Choose a platform (Render recommended for easiest setup)
2. ✅ Deploy using steps above
3. ✅ Test the application
4. ✅ Add custom domain (optional)
5. ✅ Setup monitoring and alerts

**Recommended: Start with Render.com for 2 minutes of setup!**
