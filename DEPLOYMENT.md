# Deployment Guide - Zoom Clone

This guide covers how to deploy the Zoom Clone application to production.

## Prerequisites

- GitHub account and Git installed
- Vercel account (for frontend)
- Cloud hosting provider account (Railway, Render, Heroku for backend)
- Node.js and Python development environments

## Frontend Deployment (Vercel)

### Option 1: Deploy from v0 (Recommended)

1. Click the **"Publish"** button in the v0 UI
2. Follow the prompts to connect your GitHub account
3. Select the repository or create a new one
4. Vercel will deploy automatically on each push

### Option 2: Manual Vercel Deployment

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial Zoom Clone deployment"
   git push origin main
   ```

2. **Deploy with Vercel CLI:**
   ```bash
   npm install -g vercel
   vercel login
   vercel deploy
   ```

3. **Configure in Vercel Dashboard:**
   - Set Node version to 18 or higher
   - Set Build command: `pnpm build`
   - Set Start command: `pnpm start`
   - Add environment variables if needed

### Environment Variables

Create `.env.production` for production:

```env
NEXT_PUBLIC_API_URL=https://your-backend-api.com/api
NEXT_PUBLIC_APP_NAME=Zoom Clone
```

## Backend Deployment

### Option 1: Deploy to Railway

Railway is recommended for its simplicity and PostgreSQL support.

1. **Create Railway Account:**
   - Visit [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project:**
   - Click "New Project"
   - Select "GitHub Repo" or "Docker Image"
   - Authorize Railway with GitHub
   - Select your repository

3. **Configure Database:**
   - Click "Add Database"
   - Select "PostgreSQL"
   - Railway will provision a database

4. **Set Environment Variables:**
   ```env
   DATABASE_URL=postgresql://user:password@host:port/dbname
   ENVIRONMENT=production
   CORS_ORIGINS=https://your-frontend.vercel.app
   ```

5. **Deploy:**
   - Push code to GitHub
   - Railway auto-deploys on push
   - View logs in Railway dashboard

### Option 2: Deploy to Render

1. **Create Render Account:**
   - Visit [render.com](https://render.com)
   - Connect GitHub

2. **Create Web Service:**
   - Click "New+" → "Web Service"
   - Connect your GitHub repo
   - Select branch to deploy

3. **Configure:**
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port 8000`
   - Add environment variables
   - Select free or paid plan

4. **Database:**
   - Use Render PostgreSQL add-on
   - Or connect external database

### Option 3: Deploy to Heroku

1. **Install Heroku CLI:**
   ```bash
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Login:**
   ```bash
   heroku login
   ```

3. **Create App:**
   ```bash
   heroku create zoom-clone-api
   ```

4. **Add Database:**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

5. **Deploy:**
   ```bash
   git push heroku main
   ```

6. **View Logs:**
   ```bash
   heroku logs --tail
   ```

## Database Migration

### From SQLite to PostgreSQL

1. **Export SQLite data:**
   ```bash
   sqlite3 zoom.db .dump > zoom_dump.sql
   ```

2. **Import to PostgreSQL:**
   ```bash
   psql -U postgres -d new_db -f zoom_dump.sql
   ```

3. **Update connection string:**
   ```env
   DATABASE_URL=postgresql://user:password@host/dbname
   ```

## Frontend → Backend Connection

1. **Get Backend URL:**
   - From Vercel deployment logs
   - Or from hosting provider dashboard

2. **Update `.env.production`:**
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-api.com/api
   ```

3. **Redeploy Frontend:**
   - Push code to trigger rebuild
   - Or redeploy manually from dashboard

## SSL/HTTPS

Most hosting providers auto-enable HTTPS:
- ✅ Vercel: Automatic SSL
- ✅ Railway: Automatic SSL
- ✅ Render: Automatic SSL
- ✅ Heroku: Automatic SSL

## Domain Setup

### Custom Domain on Vercel

1. Go to project settings
2. Click "Domains"
3. Add your domain
4. Update DNS records:
   ```
   A record: 76.76.19.0
   AAAA record: 2606:4700:4700::1111
   CNAME: cname.vercel-dns.com
   ```

### Custom Domain on Other Hosts

1. Get the application's IP or CNAME record
2. Add DNS records in your domain registrar
3. Wait for propagation (can take up to 48 hours)

## CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Frontend
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
        run: |
          npm install -g vercel
          vercel deploy --prod --token=$VERCEL_TOKEN
      
      - name: Deploy Backend
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
        run: |
          # Backend deployment script
          echo "Deploying backend..."
```

## Monitoring & Logging

### Vercel Analytics

1. Go to project settings
2. Enable "Web Analytics"
3. View insights in dashboard

### Backend Monitoring

Use services like:
- **Sentry** for error tracking
- **LogRocket** for session replay
- **New Relic** for performance
- **DataDog** for infrastructure

Example Sentry integration:

```python
import sentry_sdk
sentry_sdk.init(
    dsn="https://your-key@sentry.io/project",
    environment="production"
)
```

## Scaling Considerations

### Frontend

- Vercel auto-scales globally
- No configuration needed
- Works great with any traffic volume

### Backend

Scaling options:

1. **Vertical**: Upgrade server specs
2. **Horizontal**: Add load balancers
3. **Database**: Use connection pooling (PgBouncer)
4. **Caching**: Add Redis for sessions

## Backup Strategy

### Database Backups

1. **Automated:**
   - Railway: 7-day retention
   - Render: Daily backups
   - Heroku: Database snapshots

2. **Manual Backup:**
   ```bash
   pg_dump dbname > backup.sql
   ```

3. **Restore:**
   ```bash
   psql dbname < backup.sql
   ```

## Security Checklist

- [ ] Enable HTTPS everywhere
- [ ] Set strong database passwords
- [ ] Use environment variables for secrets
- [ ] Enable API rate limiting
- [ ] Add CORS restrictions
- [ ] Set security headers
- [ ] Enable database encryption
- [ ] Use JWT for authentication
- [ ] Add request logging
- [ ] Set up error tracking

## Performance Optimization

### Frontend

1. Image optimization with Next.js
2. Code splitting and lazy loading
3. CSS-in-JS with Tailwind
4. Caching with service workers

### Backend

1. Database indexing
2. Query optimization
3. Connection pooling
4. Redis caching layer
5. CDN for static assets

## Troubleshooting

### Common Issues

**Frontend not connecting to backend:**
- Check CORS settings
- Verify API URL in environment variables
- Check network tab in browser DevTools

**Database connection errors:**
- Verify connection string
- Check firewall rules
- Test with psql/sqlite3 CLI

**High latency:**
- Check database query performance
- Monitor server CPU/memory
- Use CDN for static assets

**Build failures:**
- Check build logs
- Verify dependencies installed
- Check environment variables

## Support

For help with:
- **Vercel:** https://vercel.com/docs
- **Railway:** https://docs.railway.app
- **Render:** https://render.com/docs
- **Heroku:** https://devcenter.heroku.com

## Rollback Procedure

### Frontend Rollback

1. Go to Vercel dashboard
2. Click "Deployments"
3. Find previous working version
4. Click "..." → "Promote to Production"

### Backend Rollback

1. **Railway/Render:** Redeploy from previous commit
2. **Heroku:** 
   ```bash
   heroku releases
   heroku releases:rollback v<number>
   ```

---

**Deployment Ready!** Follow this guide to get your Zoom Clone running in production. Start with the frontend on Vercel, then deploy the backend to your chosen provider.
