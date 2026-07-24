# West Virginia Peach Festival Registration App

A comprehensive React + Firebase registration application for the West Virginia Peach Festival, featuring vendor registration and an admin dashboard for managing registrations.

## Features

### Vendor Registration
- Complete vendor registration form with multiple business types (Craft, Food, Cottage, Flea Market)
- Real-time fee calculation based on business type and payment method
- File upload support for business photos and health permits
- Multiple form sections for easy navigation
- Automatic late fee calculation (after July 20, 2026)
- Credit card processing fee calculation (3.4%)

### Admin Dashboard
- View all vendor registrations
- Filter vendors by business type and payment status
- Search vendors by name, email, or business name
- Update vendor payment status (Paid/Unpaid)
- Update application status (Pending/Approved/Rejected)
- Delete vendor registrations
- Real-time statistics

## Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Firebase project with Firestore, Authentication, and Storage enabled

## Installation

1. **Clone or download the project**
   ```bash
   cd /Users/samikhan/wvpeachfest
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase configuration**
   - Create a `.env.local` file in the project root
   - Copy the contents from `.env.example`
   - Fill in your Firebase project credentials from [Firebase Console](https://console.firebase.google.com/)

   Example `.env.local`:
   ```
   VITE_FIREBASE_API_KEY=AIzaSyDemoKeyPlaceholder
   VITE_FIREBASE_AUTH_DOMAIN=wvpeachfest.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=wvpeachfest
   VITE_FIREBASE_STORAGE_BUCKET=wvpeachfest.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```
The application will open at http://localhost:3000

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Follow the setup wizard

### 2. Enable Firestore Database
1. In Firebase Console, go to Build > Firestore Database
2. Click "Create database"
3. Start in production mode with these initial security rules:

```firestore-rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to read and write vendors
    match /vendors/{document=**} {
      allow read, write;
    }
  }
}
```

### 3. Enable Cloud Storage
1. In Firebase Console, go to Build > Cloud Storage
2. Click "Create bucket"
3. Update storage rules:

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

### 4. Enable Authentication
1. In Firebase Console, go to Build > Authentication
2. Click "Get started"
3. Enable email/password and Google sign-in if needed

## Project Structure

```
src/
├── components/        # Reusable React components
├── pages/            # Full page components
│   ├── VendorRegistration.tsx
│   ├── VendorForm.css
│   ├── AdminDashboard.tsx
│   └── AdminDashboard.css
├── utils/
│   ├── firebase.ts    # Firebase configuration
│   └── types.ts       # TypeScript interfaces
├── App.tsx           # Main app component
├── App.css
├── main.tsx          # React entry point
└── index.css

public/               # Static assets
index.html           # HTML template
vite.config.ts       # Vite configuration
tsconfig.json        # TypeScript configuration
package.json         # Project dependencies
```

## Data Structure

### Vendors Collection
```typescript
{
  businessName: string
  ownerFullName: string
  businessType: 'craft' | 'food' | 'cottage' | 'flea-market'
  email: string
  phone: string
  street: string
  city: string
  state: string
  country: string
  postalCode: string
  peachItems: string
  willUseTrailer: boolean
  areaSize: string
  electricityNeeded: boolean
  productDescription: string
  productPhotos: string[] // URLs from Firebase Storage
  healthPermitCertificate: string[] // URLs from Firebase Storage
  paymentMethod: 'check' | 'credit-card'
  lastFourCC?: string
  isPaid: boolean
  comments: string
  fireMarshallAgreed: boolean
  rulesAndGuidelinesAgreed: boolean
  smsNotificationsConsent: boolean
  applicationStatus: 'pending' | 'approved' | 'rejected'
  registrationFee: number
  lateFee: number
  totalFee: number
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

## Fee Structure

- **Craft Vendor:** $70 (10' x 10' space)
- **Food Vendor:** $250+ (up to 30' space, additional $100 per 10')
- **Cottage Vendor:** $70
- **Late Fee:** $25 (for applications after July 20, 2026)
- **Credit Card Processing:** 3.4% added to total

## Important Notes

- All vendor fees and payments are non-refundable and non-transferable
- Vendors set up: Thursday noon to 7:00 pm
- Festival Hours:
  - Friday: 11:00 AM - 10:00 PM
  - Saturday: 9:00 AM - 10:00 PM
  - Sunday: 11:00 AM - 5:30 PM (10:00 AM worship service)
- No vehicles permitted on grounds until after 5:30 PM Sunday

## Vendor Requirements

### Craft Vendors
- Only 26 inside spaces available
- Must be paid vendors to have reserved spaces
- Limited to 110V electricity

### Food Vendors
- Must provide valid WV Health Department Permit/Certificate
- Must register with Mineral County Health Dept (7-10 days before festival)
- Must have commercial liability insurance
- All must use 30-50 amp, 220V plug

### Cottage Food Vendors
- Homemade packaged foods with ingredient labels
- No dairy products
- No refrigerated items (except chocolates)
- No cut/exposed food items

## Deployment

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

## Troubleshooting

### Environment variables not loading
- Make sure the file is named `.env.local` (not `.env`)
- Restart the dev server after creating/modifying `.env.local`
- Check that variable names start with `VITE_`

### Firebase authentication errors
- Verify your Firebase configuration in `.env.local`
- Check that Firestore, Storage, and Authentication are enabled
- Review Firebase security rules

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Delete `node_modules` and `package-lock.json`, then reinstall
- Check TypeScript errors with `npm run lint`

## Support & Feedback

For issues or questions, please contact the West Virginia Peach Festival organizers.

## License

ISC

---

**Last Updated:** July 22, 2026
