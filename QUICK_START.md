# Google Integration Quick Start

## 5-Minute Setup

### 1. Get Google Credentials (5 min)
```bash
# Visit: https://console.cloud.google.com
# Create new project → "W-Tamasile SHS Academy"
# Enable: Drive, Sheets, Calendar, Gmail APIs
# Create OAuth 2.0 Credentials (Web application)
# Redirect URI: http://localhost:3000/auth/callback
```

### 2. Configure Environment (2 min)
```bash
# Copy example to .env
cp .env.example .env

# Edit .env with your credentials
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_DRIVE_FOLDER_ID=your_folder_id
GOOGLE_SHEETS_ID=your_sheets_id
```

### 3. Install & Run (1 min)
```bash
npm install
npm run dev
```

### 4. Test Integration (2 min)
- Open http://localhost:3000/application.html
- Click "Sign In with Google"
- Upload a test file
- Check Google Drive

## File Structure

```
Elite SHS Academy/
├── index.html              # Home page
├── application.html        # App form with Google Drive upload
├── admission.html          # Admission info
├── about.html              # About page
├── programs.html           # Programs page
├── contact.html            # Contact page
├── google-integration.html  # Setup guide
│
├── server.js               # Backend (Node.js)
├── google-api.js           # Google API helper
├── script.js               # Frontend JS
├── styles.css              # Styling
│
├── .env.example            # Config template
├── .env                    # Your actual config (DO NOT COMMIT)
├── package.json            # Dependencies
├── GOOGLE_SETUP_GUIDE.md   # Full guide
│
└── README.md               # Main documentation
```

## Key Features

### Application Form
- ✅ Google Sign-In integration
- ✅ Auto-save form data
- ✅ Upload to Google Drive
- ✅ Email confirmations
- ✅ Data backup to Sheets

### Backend APIs
```
POST   /api/drive/upload              → Upload files to Drive
GET    /api/drive/files               → List Drive files
POST   /api/sheets/save-application   → Save to Sheets
POST   /api/email/send                → Send emails
POST   /api/calendar/create-event     → Create events
```

### Frontend Functions
```javascript
// Google Authentication
googleSignIn()                    // Sign in via Google
googleSignOut()                   // Sign out

// Google Drive
uploadFileToDrive(file)           // Upload file
listGoogleDriveFiles()            // List files
createGoogleDriveFolder()         // Create folder
shareGoogleDriveFile()            // Share file

// Google Sheets
saveDataToGoogleSheet()           // Save data
generateApplicationReport()       // Create report

// Gmail
sendEmailViaGmail()               // Send email

// Google Calendar
addEventToCalendar()              // Add event
```

## Common Issues & Fixes

### "Invalid Client" Error
```
→ Check Client ID and Secret in .env
→ Check redirect URI matches exactly
→ Clear browser cache and try again
```

### API Not Enabled
```
→ Go to Google Cloud Console
→ Verify all required APIs are enabled
→ Wait 5 minutes for changes
```

### Files Not Uploading
```
→ Verify you're signed in with Google
→ Check GOOGLE_DRIVE_FOLDER_ID in .env
→ Check browser console for errors
```

### Data Not Saving to Sheets
```
→ Verify GOOGLE_SHEETS_ID in .env
→ Check column headers match exactly
→ Verify user has edit permission
```

## Production Deployment

### Before Going Live
1. ✅ Update `.env` with production URLs
2. ✅ Update OAuth redirect URIs in Google Console
3. ✅ Enable HTTPS only
4. ✅ Set secure cookies
5. ✅ Enable rate limiting
6. ✅ Test all integrations thoroughly

### Deployment Steps
```bash
# 1. Build and test locally
npm run dev

# 2. Deploy to hosting (e.g., Heroku)
git push heroku main

# 3. Set environment variables
heroku config:set GOOGLE_CLIENT_ID=xxx
heroku config:set GOOGLE_CLIENT_SECRET=yyy

# 4. Test production
https://yourdomain.com
```

## File Upload Limits

- **Google Drive**: 5TB per file
- **Gmail**: 25MB per email
- **Sheets**: 5 million cells
- **Application**: 100MB per upload (configurable)

## Security Checklist

- [ ] `.env` file added to `.gitignore`
- [ ] Never hard-code credentials
- [ ] Use environment variables
- [ ] Enable HTTPS in production
- [ ] Validate all file uploads
- [ ] Implement rate limiting
- [ ] Monitor access logs
- [ ] Regular security audits

## API Rate Limits

- Google Drive: 10,000 requests/day
- Google Sheets: 500 requests/100 seconds
- Gmail: 250 messages/day (free tier)
- Google Calendar: 500,000 requests/100 seconds

## Next Steps

1. Read [GOOGLE_SETUP_GUIDE.md](GOOGLE_SETUP_GUIDE.md) for full details
2. Set up Google Cloud Project
3. Configure OAuth credentials
4. Update `.env` file
5. Run `npm install && npm run dev`
6. Test the application
7. Deploy to production

## Support Links

- [Google Cloud Console](https://console.cloud.google.com)
- [Google API Documentation](https://developers.google.com)
- [OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Email API Support](https://developers.google.com/gmail/api)

---

**Time to setup**: ~15 minutes
**Difficulty**: Easy to Intermediate
**Requirements**: Google Account + Node.js
