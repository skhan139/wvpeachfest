# Getting Started - Next Steps

Your West Virginia Peach Festival registration app is ready to use!

## 🚀 Quick Start (5 minutes)

### 1. Install Dependencies
```bash
cd /Users/samikhan/wvpeachfest
npm install
```

### 2. Set Up Firebase
1. Go to https://console.firebase.google.com/
2. Create a new project (or use existing)
3. Get your credentials from Project Settings
4. Create `.env.local` file in the project root with:
```
VITE_FIREBASE_API_KEY=your_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_id_here
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Run Development Server
```bash
npm run dev
```

The app opens automatically at http://localhost:3000

## 📋 What You Get

### Vendor Registration Form (Home Page)
- Complete form with all festival requirements
- Real-time fee calculation
- File uploads for photos and permits
- 8 form sections (Business Info, Contact, Address, etc.)
- Mobile responsive

### Admin Dashboard (`/admin`)
- View all vendor registrations
- Filter by business type
- Filter by payment status
- Search by name/email
- Update payment status
- Update application status
- Delete registrations

## 📚 Documentation Files

- **README.md** - Complete documentation
- **SETUP.md** - Detailed Firebase setup guide
- **OVERVIEW.md** - Project overview
- **PAGEANT_SETUP.md** - How to add pageant registration
- **FILES.md** - All files included

## ⚙️ Firebase Configuration

### Enable Services
1. **Firestore Database**
   - Build > Firestore Database > Create
   - Start in production mode

2. **Cloud Storage**
   - Build > Storage > Get Started
   - Use default bucket

3. **Authentication** (optional)
   - Build > Authentication > Get Started

### Set Security Rules

**Firestore:**
```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vendors/{document=**} {
      allow read, write;
    }
  }
}
```

**Storage:**
```storage
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /vendors/{allPaths=**} {
      allow read, write;
    }
  }
}
```

## 🎨 Customization

### Change Theme Colors
Edit `src/App.css` and page CSS files:
- Main color: `#8B4513` (saddle brown)
- Light color: `#D2B48C` (tan/peach)

### Update Festival Details
Edit `src/pages/VendorRegistration.tsx`:
- Update deadline (currently July 20, 2026)
- Update fee amounts
- Update festival hours
- Update booth requirements

### Modify Form Fields
Edit `src/utils/types.ts` to add/remove fields

## 🚢 Deployment

### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
npm run build
vercel
```

### Option 2: Firebase Hosting
```bash
npm install -g firebase-tools
firebase init hosting
npm run build
firebase deploy
```

### Option 3: Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

## 📝 Development Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Check TypeScript errors
```

## 🔍 Testing

1. **Test Vendor Form**
   - Navigate to http://localhost:3000
   - Fill form
   - Upload files
   - Submit
   - Check Firestore for data

2. **Test Admin Dashboard**
   - Navigate to http://localhost:3000/admin
   - View registrations
   - Test filters
   - Update payment status

## 📊 Vendor Registration Fields

The form collects:
- Business name and owner info
- Business type (Craft, Food, Cottage, Flea Market)
- Contact information
- Complete address
- Booth details and setup needs
- Product description
- File uploads (photos, health permits)
- Payment method and info
- Agreement checkboxes

## 💰 Fee Structure

Implemented in the form:
- Craft: $70
- Cottage: $70
- Food (10-20'): $250
- Food (20-30'): $350
- Food (>30'): $450
- Late fee: $25 (after July 20)
- Credit card: +3.4%

## ⚠️ Before Going Live

1. Add user authentication to admin panel
2. Update security rules for production
3. Add email notifications
4. Test payment calculation
5. Test file uploads
6. Add CAPTCHA to prevent spam
7. Test on mobile
8. Set up backups

## 🆘 Troubleshooting

**Files not found error:**
- Run `npm install` again
- Restart dev server

**Firebase connection error:**
- Check `.env.local` file exists
- Verify credentials
- Restart dev server
- Check Firestore is enabled

**Styling looks wrong:**
- Clear browser cache (Ctrl+Shift+Delete)
- Restart dev server
- Check CSS files are in correct location

## 📞 Support Resources

- Firebase Documentation: https://firebase.google.com/docs
- React Documentation: https://react.dev
- Vite Documentation: https://vitejs.dev
- TypeScript Documentation: https://www.typescriptlang.org

## 🎯 Next Features to Add

- Email notifications (SendGrid/Resend)
- Payment processing (Stripe/Square)
- Pageant registration (see PAGEANT_SETUP.md)
- Admin authentication
- Vendor dashboard
- Invoice generation
- SMS notifications
- Export to Excel/CSV

## 📂 Project Root Contents

```
/Users/samikhan/wvpeachfest/
├── src/                   # React source code
│   ├── pages/            # Page components
│   ├── utils/            # Firebase & types
│   ├── App.tsx           # Main app
│   └── main.tsx          # Entry point
├── public/               # Static files
├── node_modules/         # Dependencies
├── index.html            # HTML template
├── package.json          # Project config
├── vite.config.ts        # Build config
├── tsconfig.json         # TypeScript config
├── README.md             # Full documentation
├── SETUP.md              # Setup guide
└── .env.example          # Env template
```

## ✅ Checklist for Launch

- [ ] Firebase project created
- [ ] Firestore database enabled
- [ ] Cloud Storage enabled
- [ ] `.env.local` configured
- [ ] Security rules updated
- [ ] Vendor form tested
- [ ] Admin dashboard tested
- [ ] Responsive design tested
- [ ] File uploads working
- [ ] Fee calculation correct
- [ ] Deployed to production
- [ ] Domain configured
- [ ] SSL certificate active

## 🎉 You're All Set!

Your registration app is ready to use. Start the development server and test it out:

```bash
npm run dev
```

For detailed information, see **README.md**

Good luck with the West Virginia Peach Festival! 🍑
