# Deployment Guide - Google Integration

## Deployment Platforms

Choose the platform that best fits your needs:

---

## 1. Heroku (Easiest - Recommended for Beginners)

### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git repository

### Steps

1. **Create Heroku App**
```bash
heroku create elite-shs-academy
```

2. **Set Environment Variables**
```bash
heroku config:set GOOGLE_CLIENT_ID=your_client_id
heroku config:set GOOGLE_CLIENT_SECRET=your_client_secret
heroku config:set GOOGLE_REDIRECT_URI=https://elite-shs-academy.herokuapp.com/auth/callback
heroku config:set GOOGLE_DRIVE_FOLDER_ID=your_folder_id
heroku config:set GOOGLE_SHEETS_ID=your_sheets_id
heroku config:set NODE_ENV=production
heroku config:set SCHOOL_EMAIL=admin@eliteshs.edu.gh
```

3. **Deploy**
```bash
git push heroku main
```

4. **View Logs**
```bash
heroku logs --tail
```

### Cost
- Free tier available
- Paid tier starts at $7/month

---

## 2. Google Cloud Run

### Prerequisites
- Google Cloud account
- Google Cloud SDK installed
- Docker (optional)

### Steps

1. **Create Cloud Run Service**
```bash
gcloud run deploy elite-shs-academy \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

2. **Set Environment Variables**
```bash
gcloud run services update elite-shs-academy \
  --set-env-vars="GOOGLE_CLIENT_ID=your_client_id" \
  --region us-central1
```

3. **Set All Variables**
```bash
gcloud run services update elite-shs-academy \
  --set-env-vars="GOOGLE_CLIENT_ID=xxx,GOOGLE_CLIENT_SECRET=yyy,..." \
  --region us-central1
```

### Cost
- Free tier: 2 million requests/month
- Very affordable after free tier

---

## 3. AWS Elastic Beanstalk

### Prerequisites
- AWS account
- AWS CLI installed
- EB CLI installed

### Steps

1. **Initialize Elastic Beanstalk**
```bash
eb init -p "Node.js 18 running on 64bit Amazon Linux 2" elite-shs-academy
```

2. **Create Environment**
```bash
eb create elite-shs-environment
```

3. **Set Environment Variables**
Create `.ebextensions/nodecommand.config`:
```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    NODE_ENV: production
    GOOGLE_CLIENT_ID: YOUR_CLIENT_ID
    GOOGLE_CLIENT_SECRET: YOUR_SECRET
```

4. **Deploy**
```bash
eb deploy
```

### Cost
- EC2 instance: ~$0.012/hour (variable)

---

## 4. DigitalOcean App Platform

### Prerequisites
- DigitalOcean account
- GitHub account (source code)

### Steps

1. **Connect GitHub**
   - Go to DigitalOcean App Platform
   - Click "Create App"
   - Select your GitHub repository

2. **Configure App**
   - Set build command: `npm install`
   - Set run command: `npm start`
   - Expose port 3000

3. **Set Environment Variables**
   - Go to Settings → Environment
   - Add all variables from `.env`

4. **Deploy**
   - Click "Deploy"

### Cost
- $5.83/month for basic app

---

## 5. Railway.app

### Prerequisites
- Railway account
- GitHub repository

### Steps

1. **Connect GitHub**
   - Go to Railway
   - Click "New Project"
   - Import GitHub repository

2. **Add Environment Variables**
```
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=yyy
GOOGLE_REDIRECT_URI=https://yourdomain.railway.app/auth/callback
```

3. **Deploy**
   - Railway auto-deploys on push

### Cost
- $5/month minimum
- Pay per usage

---

## 6. AWS Lambda + API Gateway

### Prerequisites
- AWS account
- Serverless Framework installed

### Steps

1. **Install Serverless**
```bash
npm install -g serverless
```

2. **Setup**
```bash
serverless create --template aws-nodejs --path elite-shs
cd elite-shs
npm install
```

3. **Configure serverless.yml**
```yaml
service: elite-shs-academy

provider:
  name: aws
  runtime: nodejs18.x
  region: us-east-1
  environment:
    GOOGLE_CLIENT_ID: ${env:GOOGLE_CLIENT_ID}
    GOOGLE_CLIENT_SECRET: ${env:GOOGLE_CLIENT_SECRET}

functions:
  api:
    handler: server.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
```

4. **Deploy**
```bash
serverless deploy
```

### Cost
- Lambda: Free tier 1M requests/month
- API Gateway: $3.50 per million requests

---

## 7. Self-Hosted (VPS)

### Prerequisites
- VPS (DigitalOcean, Linode, AWS EC2)
- SSH access
- Domain name

### Steps

1. **SSH into Server**
```bash
ssh root@your_server_ip
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install PM2 (Process Manager)**
```bash
npm install -g pm2
```

4. **Clone Repository**
```bash
git clone your-repo.git
cd your-repo
npm install
```

5. **Create PM2 Config**
```bash
pm2 ecosystem.config.js init
```

6. **Edit ecosystem.config.js**
```javascript
module.exports = {
  apps: [{
    name: 'elite-shs',
    script: 'server.js',
    env: {
      NODE_ENV: 'production',
      GOOGLE_CLIENT_ID: 'xxx',
      GOOGLE_CLIENT_SECRET: 'yyy'
    }
  }]
};
```

7. **Start App**
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

8. **Setup SSL with Let's Encrypt**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d yourdomain.com
```

9. **Configure Nginx**
```bash
sudo apt-get install nginx
# Edit /etc/nginx/sites-available/default
# Add SSL and proxy configuration
```

### Cost
- Linode: $5/month
- DigitalOcean: $5/month
- AWS EC2: $8-20/month

---

## SSL Certificates

### Option 1: Let's Encrypt (Free)
```bash
# Ubuntu/Debian
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Option 2: AWS Certificate Manager (Free)
```bash
# In AWS Console:
1. Go to Certificate Manager
2. Request Certificate
3. Validate domain
4. Attach to ALB/CloudFront
```

---

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to MongoDB Atlas
   - Create free cluster
   - Get connection string

2. **Set in .env**
```
DATABASE_URL=mongodb+srv://user:password@cluster.mongodb.net/mydb
```

3. **Test Connection**
```bash
npm test
```

---

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] OAuth redirect URIs updated
- [ ] SSL certificate installed
- [ ] Firewall rules configured
- [ ] Database backup enabled
- [ ] Logging configured
- [ ] Error monitoring setup (Sentry)
- [ ] Performance monitoring enabled
- [ ] CDN configured (optional)
- [ ] Email service verified
- [ ] All tests passing
- [ ] Security audit completed

---

## Post-Deployment Verification

1. **Test Endpoints**
```bash
curl https://yourdomain.com/api/status
```

2. **Test Google Integration**
   - Sign in with Google
   - Upload file
   - Check Google Drive
   - Verify email sends
   - Check Google Sheets

3. **Monitor Logs**
```bash
# Heroku
heroku logs --tail

# AWS
aws logs tail /aws/lambda/function-name --follow

# Self-hosted PM2
pm2 logs elite-shs
```

4. **Load Testing**
```bash
# Using Apache Bench
ab -n 1000 -c 10 https://yourdomain.com

# Using k6
k6 run loadtest.js
```

---

## Scaling Strategies

### Horizontal Scaling
```bash
# Heroku
heroku ps:scale web=2

# AWS ELB
# Auto-scaling group configuration
```

### Vertical Scaling
```bash
# Upgrade instance type on your cloud provider
```

### Database Scaling
```bash
# MongoDB: Enable sharding
# Add read replicas
```

### CDN Setup
```bash
# CloudFront or AWS CloudFront
# Cache static assets
# Reduce origin load
```

---

## Monitoring & Maintenance

### Health Checks
```bash
# Setup health check endpoint
GET /health → returns 200 if healthy
```

### Error Tracking
```javascript
// Install Sentry
npm install @sentry/node

// In server.js
const Sentry = require("@sentry/node");
Sentry.init({ dsn: "your-sentry-dsn" });
```

### Performance Monitoring
- Use DataDog
- Use New Relic
- Use Prometheus

### Log Aggregation
- ELK Stack
- Splunk
- CloudWatch

---

## Rollback Procedure

### Heroku
```bash
heroku rollbacks
heroku rollback v42
```

### Git
```bash
git revert HEAD
git push heroku main
```

### Docker
```bash
docker run -d --name elite-shs-v1 image:v1
```

---

## Backup Strategy

### Database Backups
```bash
# MongoDB Atlas: Automatic daily backups
# AWS: Enable RDS automated backups
```

### File Backups
```bash
# Google Drive: Automatic backup
# S3: Sync regularly
```

### Configuration Backups
```bash
# Keep .env.example updated
# Document all settings
```

---

## Disaster Recovery

### If Service Goes Down

1. **Immediate Actions**
   - Notify users
   - Check logs for errors
   - Check Google Console status

2. **Rollback**
   - Revert to last working version
   - Check environment variables
   - Restart services

3. **Post-Incident**
   - Root cause analysis
   - Update documentation
   - Improve monitoring

---

## Support Resources

- **Heroku Docs**: https://devcenter.heroku.com
- **Google Cloud**: https://cloud.google.com/docs
- **AWS**: https://docs.aws.amazon.com
- **DigitalOcean**: https://docs.digitalocean.com
- **MongoDB**: https://docs.mongodb.com

---

**Recommended**: Start with Heroku for simplicity, migrate to custom infrastructure as you scale.

**Estimated Setup Time**: 30-60 minutes depending on platform

**Estimated Monthly Cost**: $5-50 depending on usage
