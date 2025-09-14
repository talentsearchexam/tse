# Talent Search Exam (TSE) Registration System

A complete web-based registration system for talent search exams with Google Sheets integration for data storage and PDF admit card management.

## Features

- **Student Registration**: Comprehensive form for student personal details
- **Google Sheets Integration**: Automatic data storage in Google Sheets
- **Unique Registration Numbers**: Auto-generated unique registration numbers
- **Admin Panel**: Upload and manage admit card PDFs
- **Admit Card Download**: Students can download their admit cards using registration numbers
- **Responsive Design**: Mobile-friendly interface
- **Data Validation**: Client-side and server-side validation

## Project Structure

```
TSE/
├── index.html          # Student registration form
├── download.html       # Admit card download page
├── admin.html          # Admin panel for uploading admit cards
├── styles.css          # CSS styling for all pages
├── script.js           # JavaScript for registration form
├── download.js         # JavaScript for download functionality
├── admin.js            # JavaScript for admin panel
├── google-apps-script.js # Google Apps Script backend code
└── README.md           # This documentation file
```

## Setup Instructions

### Step 1: Set up Google Apps Script

1. Go to [Google Apps Script](https://script.google.com/)
2. Click "New Project"
3. Replace the default code with the content from `google-apps-script.js`
4. Save the project with a name like "TSE Registration Backend"

### Step 2: Deploy as Web App

1. In Google Apps Script, click "Deploy" > "New deployment"
2. Choose type: "Web app"
3. Set execute as: "Me"
4. Set access: "Anyone"
5. Click "Deploy"
6. Copy the Web App URL provided

### Step 3: Configure Frontend

1. Open `script.js`, `download.js`, and `admin.js`
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with your Web App URL from Step 2
3. Save all files

### Step 4: Test the System

1. Open `index.html` in a web browser
2. Fill out the registration form and submit
3. Check your Google Drive for a new spreadsheet called "TSE Registration Data"
4. Test the admin panel by uploading a PDF admit card
5. Test the download functionality using a registration number

## Google Sheets Structure

The system automatically creates a Google Sheet with the following columns:

| Column | Description |
|--------|-------------|
| Registration Number | Unique identifier (TSE + Year + Timestamp + Random) |
| Full Name | Student's full name |
| Email | Student's email address |
| Phone | Student's phone number |
| Date of Birth | Student's date of birth |
| Gender | Student's gender |
| Address | Student's address |
| City | Student's city |
| State | Student's state |
| PIN Code | Student's PIN code |
| Class | Student's class/grade |
| School | Student's school name |
| Parent Name | Parent/Guardian name |
| Parent Phone | Parent/Guardian phone |
| Timestamp | Registration timestamp |
| Admit Card Status | Status (Pending/Uploaded) |
| Admit Card URL | Google Drive URL of the admit card PDF |

## Registration Number Format

Registration numbers are generated in the format: `TSE[YEAR][TIMESTAMP][RANDOM]`

Example: `TSE2024123456789012`

- TSE: Prefix
- 2024: Current year
- 123456: Last 6 digits of timestamp
- 789: 3-digit random number

## File Storage

- Admit card PDFs are stored in a Google Drive folder called "TSE_Admit_Cards"
- Files are automatically made publicly accessible with a shareable link
- Old admit cards are automatically replaced when new ones are uploaded

## Security Features

- Input validation on all forms
- File type validation (PDF only)
- File size limits (5MB maximum)
- Registration number format validation
- Age validation (minimum 10 years)

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Mobile Responsiveness

The system is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## Troubleshooting

### Common Issues

1. **"Registration failed" error**
   - Check if the Google Apps Script URL is correctly configured
   - Ensure the Web App is deployed with "Anyone" access
   - Check browser console for detailed error messages

2. **"Admit card not found" error**
   - Verify the registration number is entered correctly
   - Ensure the admit card has been uploaded by admin
   - Check if the student is registered in the system

3. **File upload fails**
   - Ensure the file is a PDF
   - Check file size is under 5MB
   - Verify registration number exists in the system

### Google Apps Script Permissions

When first running the script, Google will ask for permissions:
- Allow access to Google Sheets
- Allow access to Google Drive
- Allow external requests

## Customization

### Adding New Form Fields

1. Add the field to `index.html`
2. Update the JavaScript in `script.js` to include the new field
3. Modify the Google Apps Script to handle the new field
4. Update the Google Sheets headers

### Changing the Design

- Modify `styles.css` to change colors, fonts, and layout
- The CSS uses CSS Grid and Flexbox for responsive design
- Color scheme uses a blue gradient theme

### Modifying Registration Number Format

- Edit the `generateRegistrationNumber()` function in `script.js`
- Update validation in other JavaScript files accordingly

## Support

For technical support or questions about this system, please refer to:
- Google Apps Script documentation
- Google Sheets API documentation
- HTML5 form validation documentation

## License

This project is open source and available under the MIT License.
