# Complete Google Integration Guide

## Overview
This guide provides comprehensive instructions for integrating Google Cloud services (Drive, Sheets, Gmail, Calendar) with the Elite SHS Academy website.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Google Cloud Project Setup](#google-cloud-project-setup)
3. [Enable APIs](#enable-apis)
4. [Create OAuth Credentials](#create-oauth-credentials)
5. [Environment Configuration](#environment-configuration)
6. [Backend Setup](#backend-setup)
7. [Frontend Setup](#frontend-setup)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:
- A Google Account (preferably a business account)
- Node.js (v14 or higher) installed
- npm (v6 or higher)
- A text editor or IDE
- Basic knowledge of Node.js and Express
- A domain name (for production deployment)

---

## Google Cloud Project Setup

### Step 1: Create a Google Cloud Project

1. Visit [Google Cloud Console](https://console.cloud.google.com)
2. Click on the project dropdown at the top
3. Click "NEW PROJECT"
4. Enter project name: "Elite SHS Academy"
5. Click "CREATE"
6. Wait 1-2 minutes for project creation
7. Select the newly created project

### Step 2: Enable Billing (Optional but recommended)
- Go to "Billing" in the sidebar
- Link a billing account (free tier available for many Google services)

---

## Enable APIs

Enable the following APIs in your Google Cloud Project:

### 1. Google Drive API
1. Go to APIs & Services → Library
2. Search for "Google Drive API"
3. Click on the result
4. Click "ENABLE"

### 2. Google Sheets API
1. Search for "Google Sheets API"
2. Click "ENABLE"

### 3. Google Calendar API
1. Search for "Google Calendar API"
2. Click "ENABLE"

### 4. Gmail API
1. Search for "Gmail API"
2. Click "ENABLE"

### 5. Google Photos Library API
1. Search for "Photos Library API"
2. Click "ENABLE"

---

## Create OAuth Credentials

### Step 1: Configure OAuth Consent Screen

1. Go to APIs & Services → OAuth consent screen
2. Select "External"
3. Click "CREATE"
4. Fill in the form:
   - **App name**: Elite SHS Academy
   - **User support email**: admin@eliteshs.edu.gh
   - **App logo**: (optional) Add school logo URL
5. Click "SAVE AND CONTINUE"

### Add Scopes
1. Click "ADD OR REMOVE SCOPES"
2. Select these scopes:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/spreadsheets`
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/photos`
3. Click "UPDATE"
4. Click "SAVE AND CONTINUE"

### Add Test Users
1. Click "ADD USERS"
2. Enter your email address and team members' emails
3. Click "SAVE AND CONTINUE"
4. Review and finish

### Step 2: Create OAuth Client

1. Go to APIs & Services → Credentials
2. Click "CREATE CREDENTIALS" → "OAuth client ID"
3. Select "Web application"
4. Enter name: "Elite SHS Academy Web Client"
5. Add Authorized redirect URIs:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000` (for local testing)
   - `https://yourdomain.com/auth/callback` (production)
   - `https://yourdomain.com` (production)
6. Click "CREATE"
7. Copy the Client ID and Client Secret

---

## Environment Configuration

### Step 1: Create .env File

Create a `.env` file in your project root:

```bash
# Copy from .env.example
cp .env.example .env
```

### Step 2: Fill in Credentials

Edit `.env` with your values:

```
NODE_ENV=development
PORT=3000

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback

# Google Drive
GOOGLE_DRIVE_FOLDER_ID=your_folder_id

# Google Sheets
GOOGLE_SHEETS_ID=your_spreadsheet_id

# School Settings
SCHOOL_NAME=Elite SHS Academy
SCHOOL_EMAIL=admin@eliteshs.edu.gh
APP_SUBMISSION_EMAIL=admission@eliteshs.edu.gh
```

### Step 3: Get Folder IDs

**For Google Drive Folder ID:**
1. Go to [Google Drive](https://drive.google.com)
2. Create a new folder named "Elite SHS Academy Applications"
3. Open the folder
4. Copy the folder ID from the URL: `https://drive.google.com/drive/folders/FOLDER_ID`

**For Google Sheets ID:**
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet named "Elite SHS Applications"
3. Add column headers:
   - Timestamp
   - First Name
   - Last Name
   - Email
   - Phone
   - DOB
   - Gender
   - School
   - Stream
   - GPA
   - English Score
   - Math Score
   - Parent Name
   - Parent Email
   - Needs Scholarship
   - Status
4. Copy the spreadsheet ID from the URL

---

## Backend Setup

### Step 1: Install Dependencies

```bash
npm install
# or if you prefer specific installation:
npm install express googleapis google-auth-library dotenv cors multer nodemailer
```

### Step 2: Verify server.js

Check that `server.js` exists in the project root with all Google API routes.

### Step 3: Start the Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server should start on http://localhost:3000

---

## Frontend Setup

### Step 1: Update HTML Files

The HTML files already include:
- Google Sign-In button
- File upload to Google Drive
- Integration scripts

### Step 2: Update application.html

Make sure `application.html` includes:
```html
<script src="https://accounts.google.com/gsi/client" async defer></script>
<script src="https://apis.google.com/js/api.js"></script>
<script src="google-api.js"></script>
```

### Step 3: Update google-api.js

Replace `YOUR_CLIENT_ID` in `google-api.js`:
```javascript
const GOOGLE_CONFIG = {
    CLIENT_ID: 'your_actual_client_id.apps.googleusercontent.com',
    // ... rest of config
};
```

---

## Testing

### Local Testing Checklist

- [ ] Server starts without errors
- [ ] Google Sign-In button appears on application.html
- [ ] Clicking sign-in redirects to Google Login
- [ ] After login, user info displays
- [ ] Files can be uploaded successfully
- [ ] Files appear in Google Drive folder
- [ ] Application data saves to Google Sheets
- [ ] Confirmation emails send (if Gmail configured)
- [ ] No console errors

### Test Application Submission

1. Navigate to http://localhost:3000/application.html
2. Sign in with Google
3. Fill in the form with test data
4. Upload a test PDF
5. Click "Upload to Drive" for each document
6. Submit the form
7. Verify:
   - Success modal appears
   - Application ID is generated
   - Files are in Google Drive
   - Data is in Google Sheets

---

## Deployment

### Step 1: Choose Hosting

Options:
- [Heroku](https://www.heroku.com)
- [AWS Elastic Beanstalk](https://aws.amazon.com/elasticbeanstalk)
- [Google Cloud Run](https://cloud.google.com/run)
- [DigitalOcean](https://www.digitalocean.com)

### Step 2: Update Configuration

Update `.env` for production:
```
NODE_ENV=production
GOOGLE_REDIRECT_URI=https://yourdomain.com/auth/callback
FRONTEND_URL=https://yourdomain.com
```

### Step 3: Update OAuth Credentials

1. Go back to Google Cloud Console
2. Update OAuth redirect URIs to include production URL
3. Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if needed

### Step 4: Deploy

Follow your hosting provider's deployment instructions.

### Step 5: Test Production

- Visit https://yourdomain.com
- Test the entire application flow
- Verify Google integrations work

---

## Troubleshooting

### Issue: "Invalid Client" Error

**Solution:**
- Check Client ID and Secret are correct
- Verify redirect URI matches exactly
- Check for typos in .env file

### Issue: API Not Enabled

**Solution:**
- Go to Google Cloud Console
- Verify all required APIs are enabled
- Wait 5 minutes for changes to propagate

### Issue: "Permission Denied" Error

**Solution:**
- Check OAuth consent screen is configured
- Verify user is in the test users list
- Re-add yourself as a test user

### Issue: Files Not Uploading to Drive

**Solution:**
- Verify user is signed in
- Check GOOGLE_DRIVE_FOLDER_ID is correct
- Ensure Drive API is enabled
- Check browser console for errors

### Issue: Data Not Saving to Sheets

**Solution:**
- Verify GOOGLE_SHEETS_ID is correct
- Check Sheets API is enabled
- Ensure column headers match exactly
- Check user permissions on spreadsheet

### Issue: Emails Not Sending

**Solution:**
- Verify Gmail API is enabled
- Check user has Gmail enabled
- Verify email format is correct
- Check server logs for errors

### Enable Debug Logging

Add to server.js:
```javascript
// At the top
require('debug').enable('*');

// For specific debugging
console.log('Debug info:', variable);
```

---

## Security Best Practices

1. **Never commit .env file** to version control
2. **Rotate API keys regularly**
3. **Use HTTPS only** in production
4. **Validate all file uploads** on backend
5. **Implement rate limiting** on APIs
6. **Use environment variables** for all secrets
7. **Regular security audits** of your code
8. **Monitor access logs** for unauthorized attempts

---

## Additional Resources

- [Google APIs Documentation](https://developers.google.com/docs)
- [OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Google Drive API Docs](https://developers.google.com/drive/api)
- [Google Sheets API Docs](https://developers.google.com/sheets/api)
- [Gmail API Docs](https://developers.google.com/gmail/api)

---

## Support

For issues or questions:
1. Check Google Cloud Console error logs
2. Review browser console for client-side errors
3. Check server logs for backend errors
4. Visit Google documentation links above
5. Contact Elite SHS Academy admin

---

**Last Updated**: 2024
**Version**: 1.0
**Status**: Documentation Complete
