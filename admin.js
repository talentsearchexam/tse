// Configuration - Replace with your Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwe-qE4RkuRCbKS7tSz1i0kV0ll_ko8luqK4qU9nijU/exec';

// Handle admit card upload
document.getElementById('uploadForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const loadingUpload = document.getElementById('loadingUpload');
    const uploadMessage = document.getElementById('uploadMessage');
    const regNumber = document.getElementById('adminRegNumber').value.trim();
    const fileInput = document.getElementById('admitCardFile');
    
    if (!regNumber) {
        showUploadMessage('Please enter a registration number.', 'error');
        return;
    }
    
    if (!fileInput.files[0]) {
        showUploadMessage('Please select a PDF file.', 'error');
        return;
    }
    
    const file = fileInput.files[0];
    
    // Validate file type
    if (file.type !== 'application/pdf') {
        showUploadMessage('Please select a valid PDF file.', 'error');
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showUploadMessage('File size must be less than 5MB.', 'error');
        return;
    }
    
    // Show loading message
    loadingUpload.style.display = 'block';
    uploadMessage.style.display = 'none';
    
    try {
        // Convert file to base64
        const base64File = await fileToBase64(file);
        
        // Prepare data
        const data = {
            action: 'uploadAdmitCard',
            registrationNumber: regNumber,
            fileName: file.name,
            fileData: base64File,
            mimeType: file.type
        };
        
        // Send to Google Apps Script
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            const result = await response.json();
            
            loadingUpload.style.display = 'none';
            
            if (result.success) {
                showUploadMessage('Admit card uploaded successfully!', 'success');
                document.getElementById('uploadForm').reset();
                
                // Refresh registrations table if it's visible
                if (document.getElementById('registrationsTable').style.display !== 'none') {
                    loadRegistrations();
                }
            } else if (result.message === 'Registration not found') {
                showUploadMessage('Registration number not found. Please check and try again.', 'error');
            } else {
                showUploadMessage('Upload failed. Please try again.', 'error');
            }
        } else {
            throw new Error('Upload request failed');
        }
    } catch (error) {
        console.error('Error:', error);
        loadingUpload.style.display = 'none';
        showUploadMessage('Upload failed. Please check your internet connection and try again.', 'error');
    }
});

// Handle load registrations
document.getElementById('loadRegistrations').addEventListener('click', loadRegistrations);

async function loadRegistrations() {
    const loadingRegistrations = document.getElementById('loadingRegistrations');
    const registrationsTable = document.getElementById('registrationsTable');
    const tableBody = document.getElementById('studentsTableBody');
    
    loadingRegistrations.style.display = 'block';
    registrationsTable.style.display = 'none';
    
    try {
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=getAllRegistrations`, {
            method: 'GET'
        });
        
        if (response.ok) {
            const result = await response.json();
            
            loadingRegistrations.style.display = 'none';
            
            if (result.success && result.data) {
                // Clear existing table data
                tableBody.innerHTML = '';
                
                // Populate table
                result.data.forEach(student => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${student.registrationNumber}</td>
                        <td>${student.fullName}</td>
                        <td>${student.email}</td>
                        <td>${student.phone}</td>
                        <td>Class ${student.class}</td>
                        <td>
                            <span class="${student.admitCardStatus === 'Uploaded' ? 'status-uploaded' : 'status-pending'}">
                                ${student.admitCardStatus}
                            </span>
                        </td>
                    `;
                    tableBody.appendChild(row);
                });
                
                registrationsTable.style.display = 'block';
            } else {
                alert('Failed to load registrations.');
            }
        } else {
            throw new Error('Load request failed');
        }
    } catch (error) {
        console.error('Error:', error);
        loadingRegistrations.style.display = 'none';
        alert('Failed to load registrations. Please try again.');
    }
}

// Helper functions
function showUploadMessage(text, type) {
    const messageDiv = document.getElementById('uploadMessage');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // Scroll to message
    messageDiv.scrollIntoView({ behavior: 'smooth' });
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
}

// Input validation
document.addEventListener('DOMContentLoaded', function() {
    const regNumberInput = document.getElementById('adminRegNumber');
    
    regNumberInput.addEventListener('input', function() {
        // Convert to uppercase and remove invalid characters
        this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });
    
    regNumberInput.addEventListener('paste', function(e) {
        // Handle paste event
        setTimeout(() => {
            this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        }, 10);
    });
});
