/* ========================================
   GOOGLE APIs CONFIGURATION & HELPERS
   ======================================== */

// Configuration
const GOOGLE_CONFIG = {
    CLIENT_ID: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
    SCOPES: [
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/photos',
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/gmail.send',
        'https://www.googleapis.com/auth/spreadsheets'
    ],
    DISCOVERY_DOCS: [
        'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
        'https://www.googleapis.com/discovery/v1/apis/photoslibrary/v1/rest',
        'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
        'https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest',
        'https://www.googleapis.com/discovery/v1/apis/sheets/v4/rest'
    ]
};

let gapi_initialized = false;
let gapi_auth = null;

// ========== GOOGLE API INITIALIZATION ==========
function initializeGoogleAPI() {
    gapi.load('client:auth2', () => {
        gapi.client.init({
            clientId: GOOGLE_CONFIG.CLIENT_ID,
            scope: GOOGLE_CONFIG.SCOPES.join(' '),
            discoveryDocs: GOOGLE_CONFIG.DISCOVERY_DOCS
        }).then(() => {
            gapi_initialized = true;
            gapi_auth = gapi.auth2.getAuthInstance();
            console.log('Google API initialized successfully');
            setupGoogleSignIn();
        }).catch(error => {
            console.error('Error initializing Google API:', error);
        });
    });
}

// ========== GOOGLE SIGN-IN SETUP ==========
function setupGoogleSignIn() {
    if (gapi_auth) {
        gapi_auth.isSignedIn.listen(updateSignInUI);
        updateSignInUI(gapi_auth.isSignedIn.get());
    }
}

function updateSignInUI(isSignedIn) {
    const signInButton = document.getElementById('googleSignInButton');
    const signOutButton = document.getElementById('googleSignOutButton');
    const userInfo = document.getElementById('userInfo');

    if (isSignedIn) {
        if (signInButton) signInButton.style.display = 'none';
        if (signOutButton) signOutButton.style.display = 'block';
        
        if (userInfo) {
            const profile = gapi_auth.currentUser.get().getBasicProfile();
            userInfo.innerHTML = `
                <img src="${profile.getImageUrl()}" alt="Profile" style="width: 40px; border-radius: 50%; margin-right: 10px;">
                <span>${profile.getName()}</span>
            `;
        }
    } else {
        if (signInButton) signInButton.style.display = 'block';
        if (signOutButton) signOutButton.style.display = 'none';
        if (userInfo) userInfo.innerHTML = '';
    }
}

// ========== GOOGLE SIGN-IN FUNCTIONS ==========
function googleSignIn() {
    if (gapi_auth) {
        gapi_auth.signIn().then(() => {
            console.log('User signed in successfully');
            updateSignInUI(true);
        }).catch(error => {
            console.error('Sign-in failed:', error);
            showNotification('Sign-in failed. Please try again.', 'error');
        });
    }
}

function googleSignOut() {
    if (gapi_auth) {
        gapi_auth.signOut().then(() => {
            console.log('User signed out');
            updateSignInUI(false);
            clearApplicationData();
        }).catch(error => {
            console.error('Sign-out failed:', error);
        });
    }
}

// ========== GOOGLE DRIVE FILE UPLOAD ==========
async function uploadFileToDrive(file, folderId = null) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const metadata = {
            name: file.name,
            mimeType: file.type
        };

        if (folderId) {
            metadata.parents = [folderId];
        }

        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', file);

        const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: new Headers({ 'Authorization': 'Bearer ' + gapi_auth.currentUser.get().getAuthResponse().id_token }),
            body: form
        });

        if (response.ok) {
            const result = await response.json();
            console.log('File uploaded to Drive:', result);
            showNotification('File uploaded successfully!', 'success');
            return result;
        } else {
            throw new Error('Upload failed');
        }
    } catch (error) {
        console.error('Error uploading to Drive:', error);
        showNotification('Error uploading file to Google Drive', 'error');
        return null;
    }
}

// ========== GOOGLE DRIVE FILE PICKER ==========
function openGoogleFilePicker(onSelect = null) {
    if (!gapi_initialized) {
        showNotification('Google API not initialized', 'error');
        return;
    }

    const picker = new FilePicker({
        apiKey: GOOGLE_CONFIG.CLIENT_ID.split('.')[0],
        onSelect: (file) => {
            console.log('File selected:', file);
            if (onSelect) onSelect(file);
        },
        onCancel: () => {
            console.log('File picker cancelled');
        }
    });
    picker.setVisible(true);
}

// ========== GOOGLE PHOTOS INTEGRATION ==========
async function getPhotosFromGoogle() {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return [];
    }

    try {
        const response = await gapi.client.photoslibrary.mediaItems.list({
            pageSize: 50,
            fields: 'mediaItems(id,filename,mediaMetadata(photo))'
        });

        if (response.result.mediaItems) {
            console.log('Photos retrieved:', response.result.mediaItems);
            return response.result.mediaItems;
        } else {
            return [];
        }
    } catch (error) {
        console.error('Error fetching photos:', error);
        showNotification('Error fetching photos from Google Photos', 'error');
        return [];
    }
}

// ========== GOOGLE CALENDAR INTEGRATION ==========
async function addEventToCalendar(eventDetails) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const event = {
            summary: eventDetails.title,
            description: eventDetails.description,
            start: {
                dateTime: new Date(eventDetails.startTime).toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            end: {
                dateTime: new Date(eventDetails.endTime).toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            attendees: eventDetails.attendees || []
        };

        const response = await gapi.client.calendar.events.insert({
            calendarId: 'primary',
            resource: event
        });

        console.log('Event created:', response.result);
        showNotification('Event added to calendar!', 'success');
        return response.result;
    } catch (error) {
        console.error('Error creating calendar event:', error);
        showNotification('Error adding event to calendar', 'error');
        return null;
    }
}

// ========== GOOGLE SHEETS INTEGRATION ==========
async function saveDataToGoogleSheet(spreadsheetId, data) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const range = 'Sheet1!A1';
        const valueRange = {
            range: range,
            majorDimension: 'ROWS',
            values: data
        };

        const response = await gapi.client.sheets.spreadsheets.values.update({
            spreadsheetId: spreadsheetId,
            range: range,
            valueInputOption: 'USER_ENTERED',
            resource: valueRange
        });

        console.log('Data saved to Google Sheets:', response.result);
        showNotification('Data saved to Google Sheets!', 'success');
        return response.result;
    } catch (error) {
        console.error('Error saving to Google Sheets:', error);
        showNotification('Error saving data to Google Sheets', 'error');
        return null;
    }
}

// ========== GMAIL INTEGRATION ==========
async function sendEmailViaGmail(to, subject, body) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const email = `To: ${to}\r\nSubject: ${subject}\r\n\r\n${body}`;
        const encodedEmail = btoa(email).replace(/\+/g, '-').replace(/\//g, '_');

        const response = await gapi.client.gmail.users.messages.send({
            userId: 'me',
            resource: {
                raw: encodedEmail
            }
        });

        console.log('Email sent:', response.result);
        showNotification('Email sent successfully!', 'success');
        return response.result;
    } catch (error) {
        console.error('Error sending email:', error);
        showNotification('Error sending email via Gmail', 'error');
        return null;
    }
}

// ========== CREATE GOOGLE DRIVE FOLDER ==========
async function createGoogleDriveFolder(folderName, parentFolderId = null) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const fileMetadata = {
            name: folderName,
            mimeType: 'application/vnd.google-apps.folder'
        };

        if (parentFolderId) {
            fileMetadata.parents = [parentFolderId];
        }

        const response = await gapi.client.drive.files.create({
            resource: fileMetadata,
            fields: 'id, name, webViewLink'
        });

        console.log('Folder created:', response.result);
        showNotification('Google Drive folder created!', 'success');
        return response.result;
    } catch (error) {
        console.error('Error creating folder:', error);
        showNotification('Error creating Google Drive folder', 'error');
        return null;
    }
}

// ========== LIST GOOGLE DRIVE FILES ==========
async function listGoogleDriveFiles(folderId = null, pageSize = 50) {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return [];
    }

    try {
        let query = "'root' in parents and trashed=false";
        if (folderId) {
            query = `'${folderId}' in parents and trashed=false`;
        }

        const response = await gapi.client.drive.files.list({
            q: query,
            spaces: 'drive',
            fields: 'files(id, name, mimeType, webViewLink, createdTime, modifiedTime)',
            pageSize: pageSize,
            orderBy: 'modifiedTime desc'
        });

        console.log('Files retrieved:', response.result.files);
        return response.result.files || [];
    } catch (error) {
        console.error('Error listing Drive files:', error);
        showNotification('Error retrieving Google Drive files', 'error');
        return [];
    }
}

// ========== SHARE GOOGLE DRIVE FILE ==========
async function shareGoogleDriveFile(fileId, email, role = 'reader') {
    if (!gapi_initialized || !gapi_auth || !gapi_auth.isSignedIn.get()) {
        showNotification('Please sign in with Google first', 'error');
        return null;
    }

    try {
        const response = await gapi.client.drive.permissions.create({
            fileId: fileId,
            resource: {
                type: 'user',
                role: role,
                emailAddress: email
            },
            fields: 'id'
        });

        console.log('File shared:', response.result);
        showNotification('File shared successfully!', 'success');
        return response.result;
    } catch (error) {
        console.error('Error sharing file:', error);
        showNotification('Error sharing Google Drive file', 'error');
        return null;
    }
}

// ========== APPLICATION FORM AUTO-SAVE TO SHEETS ==========
async function autoSaveApplicationToSheets(spreadsheetId, formData) {
    const row = [
        new Date().toLocaleString(),
        formData.firstName,
        formData.lastName,
        formData.email,
        formData.phone,
        formData.dob,
        formData.gender,
        formData.preferredStream,
        formData.jssResults,
        formData.englishScore,
        formData.mathScore,
        formData.parentName,
        formData.scholarshipNeeded
    ];

    return await saveDataToGoogleSheet(spreadsheetId, [row]);
}

// ========== GENERATE GOOGLE SHEETS REPORT ==========
async function generateApplicationReport(spreadsheetId, startDate, endDate) {
    // This would create a summary report of applications received
    // Implementation depends on your specific reporting needs
    console.log('Generating report for applications from', startDate, 'to', endDate);
}

// ========== UTILITY FUNCTIONS ==========
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function clearApplicationData() {
    localStorage.removeItem('applicationFormData');
    console.log('Application data cleared');
}

// ========== EVENT LISTENERS ==========
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Google API when page loads
    if (document.querySelector('[data-google-api]')) {
        initializeGoogleAPI();
    }

    // Setup sign-in button if exists
    const signInBtn = document.getElementById('googleSignInButton');
    if (signInBtn) {
        signInBtn.addEventListener('click', googleSignIn);
    }

    // Setup sign-out button if exists
    const signOutBtn = document.getElementById('googleSignOutButton');
    if (signOutBtn) {
        signOutBtn.addEventListener('click', googleSignOut);
    }
});

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeGoogleAPI,
        googleSignIn,
        googleSignOut,
        uploadFileToDrive,
        getPhotosFromGoogle,
        addEventToCalendar,
        saveDataToGoogleSheet,
        sendEmailViaGmail,
        createGoogleDriveFolder,
        listGoogleDriveFiles,
        shareGoogleDriveFile,
        autoSaveApplicationToSheets
    };
}
