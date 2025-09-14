// Configuration - Replace with your Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwe-qE4RkuRCbKS7tSz1i0kV0ll_ko8luqK4qU9nijU/exec';

// Handle admit card download
document.getElementById('downloadForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const loadingDownload = document.getElementById('loadingDownload');
    const downloadMessage = document.getElementById('downloadMessage');
    const regNumber = document.getElementById('regNumber').value.trim();
    
    if (!regNumber) {
        showMessage('Please enter your registration number.', 'error');
        return;
    }
    
    // Show loading message
    loadingDownload.style.display = 'block';
    downloadMessage.style.display = 'none';
    
    try {
        // Request admit card from Google Sheets
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=getAdmitCard&registrationNumber=${encodeURIComponent(regNumber)}`, {
            method: 'GET'
        });
        
        if (response.ok) {
            const result = await response.json();
            
            loadingDownload.style.display = 'none';
            
            if (result.success && result.admitCardUrl) {
                // Create download link
                const link = document.createElement('a');
                link.href = result.admitCardUrl;
                link.download = `AdmitCard_${regNumber}.pdf`;
                link.target = '_blank';
                
                // Trigger download
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                showMessage('Admit card download started successfully!', 'success');
            } else if (result.message === 'Registration not found') {
                showMessage('Registration number not found. Please check and try again.', 'error');
            } else if (result.message === 'Admit card not uploaded') {
                showMessage('Admit card has not been uploaded yet. Please check back later.', 'error');
            } else {
                showMessage('Unable to download admit card. Please try again later.', 'error');
            }
        } else {
            throw new Error('Download request failed');
        }
    } catch (error) {
        console.error('Error:', error);
        loadingDownload.style.display = 'none';
        showMessage('Download failed. Please check your internet connection and try again.', 'error');
    }
});

// Show message function
function showMessage(text, type) {
    const messageDiv = document.getElementById('downloadMessage');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // Scroll to message
    messageDiv.scrollIntoView({ behavior: 'smooth' });
}

// Registration number input validation
document.addEventListener('DOMContentLoaded', function() {
    const regNumberInput = document.getElementById('regNumber');
    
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
