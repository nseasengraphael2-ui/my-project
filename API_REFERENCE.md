# API Reference & Routes

## Base URL
```
Development: http://localhost:3000
Production: https://yourdomain.com
```

## Authentication Routes

### 1. Generate Google Auth URL
```
GET /auth/google

Response:
{
  "url": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

### 2. Handle OAuth Callback
```
GET /auth/callback?code=xxx

Response:
{
  "success": true,
  "message": "Authentication successful",
  "accessToken": "ya29.a0AfH6SMBx..."
}
```

## Google Drive Routes

### 1. Upload File to Google Drive
```
POST /api/drive/upload
Content-Type: multipart/form-data

Body:
- file (required): PDF file
- folderId (optional): Parent folder ID

Response:
{
  "success": true,
  "fileId": "1abc123xyz987",
  "fileName": "transcript.pdf",
  "webViewLink": "https://drive.google.com/file/d/...",
  "createdTime": "2024-02-20T10:30:00.000Z"
}
```

### 2. List Files in Folder
```
GET /api/drive/files?folderId=xxx

Query Parameters:
- folderId (optional): Folder ID to list (default: root folder)

Response:
{
  "success": true,
  "files": [
    {
      "id": "1abc123xyz987",
      "name": "transcript.pdf",
      "mimeType": "application/pdf",
      "webViewLink": "https://drive.google.com/file/d/...",
      "createdTime": "2024-02-20T10:30:00.000Z",
      "size": "2048576"
    }
  ]
}
```

### 3. Create Google Drive Folder
```
POST /api/drive/folder/create
Content-Type: application/json

Body:
{
  "folderName": "Student Applications 2024"
}

Response:
{
  "success": true,
  "folderId": "1abc123xyz987",
  "folderName": "Student Applications 2024",
  "webViewLink": "https://drive.google.com/drive/folders/..."
}
```

### 4. Share Google Drive File
```
POST /api/drive/file/share
Content-Type: application/json

Body:
{
  "fileId": "1abc123xyz987",
  "email": "teacher@school.com",
  "role": "reader" | "commenter" | "writer"
}

Response:
{
  "success": true,
  "permission": {
    "id": "123456",
    "role": "reader",
    "emailAddress": "teacher@school.com"
  }
}
```

## Google Sheets Routes

### 1. Save Application Data
```
POST /api/sheets/save-application
Content-Type: application/json

Body:
{
  "applicationData": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+233912345678",
    "dob": "2006-05-15",
    "gender": "male",
    "currentSchool": "ABC JHS",
    "preferredStream": "science",
    "jssResults": "3.2",
    "englishScore": "75",
    "mathScore": "82",
    "parentName": "Jane Doe",
    "parentEmail": "jane@example.com",
    "scholarshipNeeded": "no"
  }
}

Response:
{
  "success": true,
  "updatedRange": "Applications!A1:P2",
  "updatedRows": 1
}
```

### 2. Get Applications from Sheets
```
GET /api/sheets/applications

Response:
{
  "success": true,
  "data": [
    ["Timestamp", "First Name", "Last Name", ...],
    ["2024-02-20 10:30", "John", "Doe", ...]
  ]
}
```

## Gmail Routes

### 1. Send Generic Email
```
POST /api/email/send
Content-Type: application/json

Body:
{
  "to": "recipient@example.com",
  "subject": "Application Received",
  "body": "Dear John,\n\nThank you for your application.",
  "html": "<h1>Application Received</h1>" (optional)
}

Response:
{
  "success": true,
  "messageId": "17d123456789abcdef"
}
```

### 2. Send Admission Confirmation Email
```
POST /api/email/send-admission-confirmation
Content-Type: application/json

Body:
{
  "applicantEmail": "john@example.com",
  "applicantName": "John Doe",
  "applicationId": "APP1708416600000"
}

Response:
{
  "success": true,
  "messageId": "17d123456789abcdef"
}
```

## Google Calendar Routes

### 1. Create Calendar Event
```
POST /api/calendar/create-event
Content-Type: application/json

Body:
{
  "title": "Entrance Examination",
  "description": "SHS Entrance Exam - Science Stream",
  "startTime": "2024-04-10T08:00:00",
  "endTime": "2024-04-10T11:00:00",
  "attendees": [
    {
      "email": "student@example.com",
      "displayName": "John Doe",
      "responseStatus": "needsAction"
    }
  ]
}

Response:
{
  "success": true,
  "eventId": "abc123def456",
  "eventLink": "https://calendar.google.com/calendar/r/events/abc123def456"
}
```

### 2. List Calendar Events
```
GET /api/calendar/events

Response:
{
  "success": true,
  "events": [
    {
      "id": "abc123def456",
      "summary": "Entrance Examination",
      "start": {
        "dateTime": "2024-04-10T08:00:00+00:00"
      },
      "end": {
        "dateTime": "2024-04-10T11:00:00+00:00"
      }
    }
  ]
}
```

## Utility Routes

### 1. Health Check
```
GET /health

Response:
{
  "status": "Server is running",
  "timestamp": "2024-02-20T10:30:00.000Z",
  "environment": "development"
}
```

### 2. API Status
```
GET /api/status

Response:
{
  "success": true,
  "message": "Elite SHS Academy API is running",
  "version": "1.0.0",
  "googleServicesEnabled": {
    "drive": true,
    "sheets": true,
    "calendar": true,
    "gmail": true
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

### Common Error Codes

| HTTP Code | Error Type | Meaning |
|-----------|-----------|---------|
| 400 | Bad Request | Missing required fields |
| 401 | Unauthorized | Not authenticated |
| 403 | Forbidden | Permission denied |
| 404 | Not Found | Endpoint doesn't exist |
| 500 | Internal Server Error | Server error |

## Request Headers

Required headers for JSON requests:
```
Content-Type: application/json
```

For file uploads:
```
Content-Type: multipart/form-data
```

## Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

## Rate Limiting

- **Drive API**: 1000 requests/minute
- **Sheets API**: 500 requests/100 seconds
- **Gmail API**: 250 messages/day
- **Calendar API**: 500,000 requests/100 seconds

## Timeout

Default request timeout: 30 seconds

## CORS

CORS is enabled for:
- `localhost:3000`
- `localhost:3001`
- Production domain

## Example Usage

### JavaScript Fetch
```javascript
// Upload file to Google Drive
async function uploadFile() {
  const formData = new FormData();
  formData.append('file', document.getElementById('file').files[0]);
  formData.append('folderId', 'YOUR_FOLDER_ID');

  const response = await fetch('/api/drive/upload', {
    method: 'POST',
    body: formData
  });

  const data = await response.json();
  console.log('File uploaded:', data);
}

// Save application data
async function saveApplication(appData) {
  const response = await fetch('/api/sheets/save-application', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ applicationData: appData })
  });

  const data = await response.json();
  console.log('Data saved:', data);
}
```

### cURL Examples
```bash
# Upload file
curl -X POST http://localhost:3000/api/drive/upload \
  -F "file=@transcript.pdf" \
  -F "folderId=YOUR_FOLDER_ID"

# Get API status
curl http://localhost:3000/api/status

# Create event
curl -X POST http://localhost:3000/api/calendar/create-event \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Interview",
    "startTime": "2024-04-10T08:00:00",
    "endTime": "2024-04-10T09:00:00"
  }'
```

## Documentation Versions

- **API Version**: 1.0
- **Last Updated**: 2024-02-20
- **Status**: Stable

---

For more information, see [GOOGLE_SETUP_GUIDE.md](GOOGLE_SETUP_GUIDE.md)
