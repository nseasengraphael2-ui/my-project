// ========================================
// W-TAMASIL SHS - BACKEND SERVER
// Google APIs Integration
// ========================================

const express = require('express');
const multer = require('multer');
const { google } = require('googleapis');
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

// ========== MIDDLEWARE ==========
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Setup file upload
const upload = multer({ storage: multer.memoryStorage() });

// ========== GOOGLE OAUTH SETUP ==========
const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

// Initialize Google APIs
const drive = google.drive({ version: 'v3', auth: oauth2Client });
const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

// ========== AUTHENTICATION ROUTES ==========

// Generate Google Auth URL
app.get('/auth/google', (req, res) => {
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/drive.file',
            'https://www.googleapis.com/auth/spreadsheets',
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/gmail.send'
        ]
    });
    res.json({ url: authUrl });
});

// Handle OAuth callback
app.get('/auth/callback', async (req, res) => {
    const { code } = req.query;
    try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        
        // Store tokens for later use
        res.json({
            success: true,
            message: 'Authentication successful',
            accessToken: tokens.access_token
        });
    } catch (error) {
        console.error('Error during authentication:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
});

// ========== GOOGLE DRIVE ROUTES ==========

// Upload file to Google Drive
app.post('/api/drive/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file provided' });
    }

    try {
        const fileMetadata = {
            name: req.file.originalname,
            parents: [process.env.GOOGLE_DRIVE_FOLDER_ID]
        };

        const media = {
            mimeType: req.file.mimetype,
            body: req.file.buffer
        };

        const response = await drive.files.create({
            resource: fileMetadata,
            media: media,
            fields: 'id, name, webViewLink, createdTime'
        });

        console.log('File uploaded to Google Drive:', response.data);
        res.json({
            success: true,
            fileId: response.data.id,
            fileName: response.data.name,
            webViewLink: response.data.webViewLink,
            createdTime: response.data.createdTime
        });
    } catch (error) {
        console.error('Error uploading to Google Drive:', error);
        res.status(500).json({ error: 'File upload failed' });
    }
});

// List files in Google Drive folder
app.get('/api/drive/files', async (req, res) => {
    try {
        const folderId = req.query.folderId || process.env.GOOGLE_DRIVE_FOLDER_ID;
        
        const response = await drive.files.list({
            q: `'${folderId}' in parents and trashed=false`,
            spaces: 'drive',
            fields: 'files(id, name, mimeType, webViewLink, createdTime, size)',
            pageSize: 100,
            orderBy: 'modifiedTime desc'
        });

        res.json({
            success: true,
            files: response.data.files || []
        });
    } catch (error) {
        console.error('Error listing Google Drive files:', error);
        res.status(500).json({ error: 'Failed to list files' });
    }
});

// Create Google Drive folder
app.post('/api/drive/folder/create', async (req, res) => {
    const { folderName } = req.body;

    if (!folderName) {
        return res.status(400).json({ error: 'Folder name is required' });
    }

    try {
        const fileMetadata = {
            name: folderName,
            mimeType: 'application/vnd.google-apps.folder',
            parents: [process.env.GOOGLE_DRIVE_FOLDER_ID]
        };

        const response = await drive.files.create({
            resource: fileMetadata,
            fields: 'id, name, webViewLink'
        });

        console.log('Folder created:', response.data);
        res.json({
            success: true,
            folderId: response.data.id,
            folderName: response.data.name,
            webViewLink: response.data.webViewLink
        });
    } catch (error) {
        console.error('Error creating Google Drive folder:', error);
        res.status(500).json({ error: 'Folder creation failed' });
    }
});

// Share Google Drive file
app.post('/api/drive/file/share', async (req, res) => {
    const { fileId, email, role } = req.body;

    if (!fileId || !email) {
        return res.status(400).json({ error: 'File ID and email are required' });
    }

    try {
        const response = await drive.permissions.create({
            fileId: fileId,
            resource: {
                type: 'user',
                role: role || 'reader',
                emailAddress: email
            },
            fields: 'id, role, emailAddress'
        });

        console.log('File shared:', response.data);
        res.json({
            success: true,
            permission: response.data
        });
    } catch (error) {
        console.error('Error sharing Google Drive file:', error);
        res.status(500).json({ error: 'File sharing failed' });
    }
});

// ========== GOOGLE SHEETS ROUTES ==========

// Save application data to Google Sheets
app.post('/api/sheets/save-application', async (req, res) => {
    const { applicationData } = req.body;

    if (!applicationData) {
        return res.status(400).json({ error: 'Application data is required' });
    }

    try {
        const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
        const range = 'Applications!A1';

        const values = [
            [
                new Date().toLocaleString(),
                applicationData.firstName,
                applicationData.lastName,
                applicationData.email,
                applicationData.phone,
                applicationData.dob,
                applicationData.gender,
                applicationData.currentSchool,
                applicationData.preferredStream,
                applicationData.jssResults,
                applicationData.englishScore,
                applicationData.mathScore,
                applicationData.parentName,
                applicationData.parentEmail,
                applicationData.scholarshipNeeded,
                'Pending'
            ]
        ];

        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: spreadsheetId,
            range: range,
            valueInputOption: 'USER_ENTERED',
            resource: { values }
        });

        console.log('Data saved to Google Sheets:', response.data);
        res.json({
            success: true,
            updatedRange: response.data.updates.updatedRange,
            updatedRows: response.data.updates.updatedRows
        });
    } catch (error) {
        console.error('Error saving to Google Sheets:', error);
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// Get applications from Google Sheets
app.get('/api/sheets/applications', async (req, res) => {
    try {
        const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
        const range = 'Applications!A1:P';

        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: spreadsheetId,
            range: range
        });

        res.json({
            success: true,
            data: response.data.values || []
        });
    } catch (error) {
        console.error('Error reading from Google Sheets:', error);
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// ========== GMAIL ROUTES ==========

// Send email via Gmail
app.post('/api/email/send', async (req, res) => {
    const { to, subject, body, html } = req.body;

    if (!to || !subject || (!body && !html)) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const email = `To: ${to}\r\nSubject: ${subject}\r\n\r\n${html || body}`;
        const encodedEmail = Buffer.from(email)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');

        const response = await gmail.users.messages.send({
            userId: 'me',
            resource: {
                raw: encodedEmail
            }
        });

        console.log('Email sent:', response.data);
        res.json({
            success: true,
            messageId: response.data.id
        });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Email send failed' });
    }
});

// Send admission confirmation email
app.post('/api/email/send-admission-confirmation', async (req, res) => {
    const { applicantEmail, applicantName, applicationId } = req.body;

    if (!applicantEmail || !applicantName || !applicationId) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const htmlBody = `
        <h2>Application Confirmation - Elite SHS Academy</h2>
        <p>Dear ${applicantName},</p>
        <p>Thank you for applying to Elite SHS Academy!</p>
        <p>Your application has been successfully received.</p>
        <p><strong>Application ID: ${applicationId}</strong></p>
        <p>We will review your application and contact you within 14 working days with our admission decision.</p>
        <p>If you have any questions, please don't hesitate to contact us at <a href="mailto:admission@eliteshs.edu.gh">admission@eliteshs.edu.gh</a></p>
        <p>Best regards,<br>W-TAMASIL SHS Admissions Team</p>
    `;

    try {
        const email = `To: ${applicantEmail}\r\nSubject: Application Confirmation - Application ID: ${applicationId}\r\n\r\n${htmlBody}`;
        const encodedEmail = Buffer.from(email)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');

        const response = await gmail.users.messages.send({
            userId: 'me',
            resource: {
                raw: encodedEmail
            }
        });

        console.log('Confirmation email sent:', response.data);
        res.json({
            success: true,
            messageId: response.data.id
        });
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        res.status(500).json({ error: 'Email send failed' });
    }
});

// ========== CALENDAR ROUTES ==========

// Create calendar event
app.post('/api/calendar/create-event', async (req, res) => {
    const { title, description, startTime, endTime, attendees } = req.body;

    if (!title || !startTime || !endTime) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const event = {
            summary: title,
            description: description,
            start: {
                dateTime: new Date(startTime).toISOString(),
                timeZone: 'Africa/Accra'
            },
            end: {
                dateTime: new Date(endTime).toISOString(),
                timeZone: 'Africa/Accra'
            },
            attendees: attendees || [],
            reminders: {
                useDefault: true
            }
        };

        const response = await calendar.events.insert({
            calendarId: 'primary',
            resource: event
        });

        console.log('Calendar event created:', response.data);
        res.json({
            success: true,
            eventId: response.data.id,
            eventLink: response.data.htmlLink
        });
    } catch (error) {
        console.error('Error creating calendar event:', error);
        res.status(500).json({ error: 'Event creation failed' });
    }
});

// List calendar events
app.get('/api/calendar/events', async (req, res) => {
    try {
        const response = await calendar.events.list({
            calendarId: 'primary',
            maxResults: 50,
            singleEvents: true,
            orderBy: 'startTime',
            timeMin: new Date().toISOString()
        });

        res.json({
            success: true,
            events: response.data.items || []
        });
    } catch (error) {
        console.error('Error listing calendar events:', error);
        res.status(500).json({ error: 'Failed to list events' });
    }
});

// ========== GENERAL ROUTES ==========

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'Server is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// Get server status
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'W-TAMASIL SHS API is running',
        version: '1.0.0',
        googleServicesEnabled: {
            drive: !!process.env.GOOGLE_DRIVE_FOLDER_ID,
            sheets: !!process.env.GOOGLE_SHEETS_ID,
            calendar: true,
            gmail: true
        }
    });
});

// ========== ERROR HANDLING ==========

app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested endpoint does not exist'
    });
});

// ========== SERVER START ==========

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
    ================================
    W-TAMASIL SHS API Server
    ================================
    Server running on port ${PORT}
    Environment: ${process.env.NODE_ENV}
    Google Services Status:
    - Drive: ${process.env.GOOGLE_DRIVE_FOLDER_ID ? '✓' : '✗'}
    - Sheets: ${process.env.GOOGLE_SHEETS_ID ? '✓' : '✗'}
    - Calendar: ✓
    - Gmail: ✓
    ================================
    `);
});

module.exports = app;
