# Quick Start Guide

## Step 1: Firebase Setup

### Create Firebase Project
1. Visit https://console.firebase.google.com/
2. Click "Create a project"
3. Name it "wvpeachfest"
4. Continue through setup (disable Google Analytics for now)

### Get Your Credentials
1. Go to Project Settings (gear icon) > General tab
2. Scroll down to "Your apps" section
3. Click the web icon (</>) to create a web app
4. Copy the Firebase config object

### Enable Services

**Firestore Database:**
1. Left sidebar > Build > Firestore Database
2. Create database > Start in production mode
3. Set location and create

**Cloud Storage:**
1. Left sidebar > Build > Storage
2. Get started > Select default bucket > Done

**Authentication:**
1. Left sidebar > Build > Authentication
2. Get started (optional - for admin features)

## Step 2: Environment Variables

Create `.env.local` in the project root:

```
VITE_FIREBASE_API_KEY=<your_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_auth_domain>
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_storage_bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_messaging_sender_id>
VITE_FIREBASE_APP_ID=<your_app_id>
```

## Step 3: Security Rules

### Firestore Rules
Go to Firestore > Rules and update:

```firestore-rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vendors/{document=**} {
      allow read, write;
    }
  }
}
```

### Storage Rules
Go to Storage > Rules and update:

```storage-rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /vendors/{allPaths=**} {
      allow read, write;
    }
  }
}
```

## Step 4: Install & Run

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Opens automatically at http://localhost:3000
```

## Step 5: Test the App

1. Go to http://localhost:3000
2. Fill out vendor registration form
3. Submit (data saves to Firestore)
4. Go to http://localhost:3000/admin
5. See registrations in the dashboard

## Customization

### Update Theme Colors
Edit these files to change the peach/brown theme:
- `src/App.css` - Navigation and footer
- `src/pages/VendorForm.css` - Registration form
- `src/pages/AdminDashboard.css` - Admin panel

### Add Festival Information
Edit `src/pages/VendorForm.tsx` - Update the `info-box` section with current festival details

### Modify Fee Structure
Edit `src/pages/VendorRegistration.tsx` - Update the `calculateFee()` function

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Firebase Hosting
```bash
firebase deploy
```

### Netlify
```bash
netlify deploy --prod --dir=dist
```

## Troubleshooting

**"Cannot find module 'react'"**
```bash
npm install
```

**Firebase connection errors**
- Check `.env.local` file exists and has correct values
- Restart dev server
- Verify Firestore & Storage are enabled

**File upload not working**
- Check Storage bucket is created
- Verify Storage security rules allow uploads

## Support

See README.md for full documentation.
