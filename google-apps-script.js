// Google Apps Script Code
// This code should be deployed as a Web App in Google Apps Script

// Configuration
const SHEET_NAME = 'TSE_Registrations';
const DRIVE_FOLDER_NAME = 'TSE_Admit_Cards';

// Main function to handle all requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    switch (data.action) {
      case 'register':
        return registerStudent(data);
      case 'uploadAdmitCard':
        return uploadAdmitCard(data);
      default:
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: 'Invalid action'
        })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    console.error('Error in doPost:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Server error'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const action = e.parameter.action;
    
    switch (action) {
      case 'getAdmitCard':
        return getAdmitCard(e.parameter.registrationNumber);
      case 'getAllRegistrations':
        return getAllRegistrations();
      default:
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: 'Invalid action'
        })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    console.error('Error in doGet:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Server error'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Register a new student
function registerStudent(data) {
  try {
    const sheet = getOrCreateSheet();
    
    // Check if registration number already exists
    const existingData = sheet.getDataRange().getValues();
    for (let i = 1; i < existingData.length; i++) {
      if (existingData[i][0] === data.registrationNumber) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: 'Registration number already exists'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    // Add new registration
    sheet.appendRow([
      data.registrationNumber,
      data.fullName,
      data.email,
      data.phone,
      data.dateOfBirth,
      data.gender,
      data.address,
      data.city,
      data.state,
      data.pincode,
      data.class,
      data.school,
      data.parentName,
      data.parentPhone,
      data.timestamp,
      data.admitCardStatus,
      '' // Admit card URL (empty initially)
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      registrationNumber: data.registrationNumber
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error in registerStudent:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Registration failed'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Upload admit card PDF
function uploadAdmitCard(data) {
  try {
    const sheet = getOrCreateSheet();
    const folder = getOrCreateFolder();
    
    // Find the student record
    const sheetData = sheet.getDataRange().getValues();
    let studentRowIndex = -1;
    
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === data.registrationNumber) {
        studentRowIndex = i + 1; // +1 because sheet rows are 1-indexed
        break;
      }
    }
    
    if (studentRowIndex === -1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Registration not found'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Convert base64 to blob and create file
    const fileBlob = Utilities.newBlob(
      Utilities.base64Decode(data.fileData),
      data.mimeType,
      `${data.registrationNumber}_AdmitCard.pdf`
    );
    
    // Delete existing file if it exists
    const existingFileUrl = sheet.getRange(studentRowIndex, 17).getValue();
    if (existingFileUrl) {
      try {
        const fileId = extractFileIdFromUrl(existingFileUrl);
        if (fileId) {
          DriveApp.getFileById(fileId).setTrashed(true);
        }
      } catch (e) {
        console.log('Could not delete existing file:', e);
      }
    }
    
    // Create new file in Drive
    const file = folder.createFile(fileBlob);
    
    // Make file publicly viewable
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    // Update sheet with file URL and status
    const fileUrl = file.getDownloadUrl();
    sheet.getRange(studentRowIndex, 16).setValue('Uploaded'); // Status
    sheet.getRange(studentRowIndex, 17).setValue(fileUrl); // File URL
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      fileUrl: fileUrl
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error in uploadAdmitCard:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Upload failed'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Get admit card for download
function getAdmitCard(registrationNumber) {
  try {
    const sheet = getOrCreateSheet();
    const sheetData = sheet.getDataRange().getValues();
    
    // Find the student record
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === registrationNumber) {
        const admitCardStatus = sheetData[i][15];
        const admitCardUrl = sheetData[i][16];
        
        if (admitCardStatus === 'Uploaded' && admitCardUrl) {
          return ContentService.createTextOutput(JSON.stringify({
            success: true,
            admitCardUrl: admitCardUrl
          })).setMimeType(ContentService.MimeType.JSON);
        } else {
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            message: 'Admit card not uploaded'
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Registration not found'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error in getAdmitCard:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Download failed'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Get all registrations for admin panel
function getAllRegistrations() {
  try {
    const sheet = getOrCreateSheet();
    const sheetData = sheet.getDataRange().getValues();
    
    if (sheetData.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        data: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const registrations = [];
    for (let i = 1; i < sheetData.length; i++) {
      registrations.push({
        registrationNumber: sheetData[i][0],
        fullName: sheetData[i][1],
        email: sheetData[i][2],
        phone: sheetData[i][3],
        dateOfBirth: sheetData[i][4],
        gender: sheetData[i][5],
        address: sheetData[i][6],
        city: sheetData[i][7],
        state: sheetData[i][8],
        pincode: sheetData[i][9],
        class: sheetData[i][10],
        school: sheetData[i][11],
        parentName: sheetData[i][12],
        parentPhone: sheetData[i][13],
        timestamp: sheetData[i][14],
        admitCardStatus: sheetData[i][15] || 'Pending'
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      data: registrations
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error in getAllRegistrations:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Failed to load registrations'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Helper function to get or create the spreadsheet
function getOrCreateSheet() {
  let sheet;
  
  try {
    // Try to get existing sheet
    sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  } catch (e) {
    // If no active spreadsheet, create a new one
    const spreadsheet = SpreadsheetApp.create('TSE Registration Data');
    sheet = spreadsheet.getActiveSheet();
    sheet.setName(SHEET_NAME);
  }
  
  if (!sheet) {
    // Create new sheet if it doesn't exist
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(SHEET_NAME);
  }
  
  // Check if headers exist, if not add them
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Registration Number',
      'Full Name',
      'Email',
      'Phone',
      'Date of Birth',
      'Gender',
      'Address',
      'City',
      'State',
      'PIN Code',
      'Class',
      'School',
      'Parent Name',
      'Parent Phone',
      'Timestamp',
      'Admit Card Status',
      'Admit Card URL'
    ]);
    
    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, 17);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('white');
  }
  
  return sheet;
}

// Helper function to get or create the Drive folder
function getOrCreateFolder() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return DriveApp.createFolder(DRIVE_FOLDER_NAME);
  }
}

// Helper function to extract file ID from Google Drive URL
function extractFileIdFromUrl(url) {
  const match = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}
