// Configuration - Replace with your Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwe-qE4RkuRCbKS7tSz1i0kV0ll_ko8luqK4qU9nijU/exec';

// Generate unique registration number
function generateRegistrationNumber() {
    const prefix = 'TSE';
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${year}${timestamp}${random}`;
}

// Handle form submission
document.getElementById('registrationForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const loadingMessage = document.getElementById('loadingMessage');
    const successMessage = document.getElementById('successMessage');
    const form = document.getElementById('registrationForm');
    
    // Show loading message
    loadingMessage.style.display = 'block';
    successMessage.style.display = 'none';
    
    // Collect form data
    const formData = new FormData(form);
    const registrationNumber = generateRegistrationNumber();
    
    // Prepare data object
    const data = {
        action: 'register',
        registrationNumber: registrationNumber,
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        dateOfBirth: formData.get('dateOfBirth'),
        gender: formData.get('gender'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state'),
        pincode: formData.get('pincode'),
        class: formData.get('class'),
        school: formData.get('school'),
        parentName: formData.get('parentName'),
        parentPhone: formData.get('parentPhone'),
        timestamp: new Date().toISOString(),
        admitCardStatus: 'Pending'
    };
    
    try {
        console.log('Sending data to:', GOOGLE_SCRIPT_URL);
        console.log('Data being sent:', data);
        
        // Send data to Google Sheets
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        if (response.ok) {
            const result = await response.json();
            console.log('Success response:', result);
            
            // Hide loading message
            loadingMessage.style.display = 'none';
            
            // Show success message with registration number
            document.getElementById('registrationNumber').textContent = registrationNumber;
            successMessage.style.display = 'block';
            
            // Reset form
            form.reset();
            
            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth' });
        } else {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            throw new Error(`Registration failed: ${response.status} - ${errorText}`);
        }
    } catch (error) {
        console.error('Full error details:', error);
        loadingMessage.style.display = 'none';
        alert(`Registration failed: ${error.message}. Check browser console for details.`);
    }
});

// Form validation
document.addEventListener('DOMContentLoaded', function() {
    // Phone number validation
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            if (this.value.length > 10) {
                this.value = this.value.slice(0, 10);
            }
        });
    });
    
    // PIN code validation
    const pincodeInput = document.getElementById('pincode');
    pincodeInput.addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
        if (this.value.length > 6) {
            this.value = this.value.slice(0, 6);
        }
    });
    
    // Date of birth validation (must be at least 10 years old)
    const dobInput = document.getElementById('dateOfBirth');
    dobInput.addEventListener('change', function() {
        const today = new Date();
        const birthDate = new Date(this.value);
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < 10) {
            alert('Student must be at least 10 years old to register.');
            this.value = '';
        }
    });
});
