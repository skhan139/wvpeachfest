# West Virginia Peach Festival Registration App - Overview

## What This App Does

This is a complete vendor and pageant registration system for the West Virginia Peach Festival, built with React and Firebase.

## Key Components

### 1. **Vendor Registration Form** (`/`)
- Complete form for vendor applications
- Supports 4 vendor types: Craft, Food, Cottage, Flea Market
- Dynamic fee calculation based on:
  - Business type
  - Food truck size (for food vendors)
  - Payment method (credit card adds 3.4%)
  - Late registration (adds $25 after July 20)
- File upload for product photos and health permits
- Comprehensive agreement checkboxes
- Stores all data in Firestore

### 2. **Admin Dashboard** (`/admin`)
- View all vendor registrations
- Filter by:
  - Business type
  - Payment status (Paid/Unpaid)
  - Search by name, email, or business
- Real-time statistics
- Update payment status with one click
- Update application status (Pending/Approved/Rejected)
- Delete registrations

## Project Structure

```
src/
├── pages/
│   ├── VendorRegistration.tsx    # Main vendor form
│   ├── VendorForm.css
│   ├── AdminDashboard.tsx        # Admin panel
│   └── AdminDashboard.css
├── utils/
│   ├── firebase.ts               # Firebase setup
│   └── types.ts                  # TypeScript types
├── App.tsx                       # Main app router
├── App.css
├── main.tsx                      # Entry point
└── index.css
```

## Technologies Used

- **React 19**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool
- **Firebase**: Backend services
  - Firestore: Database
  - Storage: File uploads
  - Authentication: User login (optional)
- **React Router**: Page navigation
- **CSS3**: Styling with peach theme

## Vendor Registration Features

✅ Comprehensive form with 8+ sections
✅ Real-time fee calculation
✅ Photo and document uploads (up to 20 files)
✅ Business type-specific fields
✅ Address collection
✅ Terms and agreements
✅ SMS notification consent
✅ Input validation
✅ Success notifications

## Admin Dashboard Features

✅ View all vendor applications
✅ Search and filter registrations
✅ Update payment status (Paid/Unpaid)
✅ Update application status (Pending/Approved/Rejected)
✅ Delete registrations
✅ Live statistics
✅ Business type badges
✅ Status indicators
✅ Responsive design

## Fee Structure Implemented

- Craft Vendor: $70
- Cottage Vendor: $70
- Food Truck (10-20'): $250
- Food Truck (20-30'): $350
- Food Truck (>30'): $450
- Late Fee: $25 (after July 20, 2026)
- Credit Card Processing: 3.4%

## Firebase Firestore Schema

**vendors** collection:
```
{
  businessName: string
  ownerFullName: string
  businessType: enum (craft|food|cottage|flea-market)
  email: string
  phone: string
  address: {...}
  businessDetails: {...}
  productPhotos: string[] (URLs)
  healthPermitCertificate: string[] (URLs)
  isPaid: boolean
  applicationStatus: enum (pending|approved|rejected)
  totalFee: number
  createdAt: timestamp
  updatedAt: timestamp
  ...more fields
}
```

## How to Deploy

### Option 1: Vercel (Easiest)
```bash
npm run build
vercel
```

### Option 2: Firebase Hosting
```bash
firebase init hosting
firebase deploy
```

### Option 3: Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

## Environment Setup

Create `.env.local` with Firebase credentials:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Check TypeScript errors
```

## What to Customize

1. **Festival Details** - Edit info boxes and dates in VendorRegistration.tsx
2. **Fees** - Update calculateFee() function
3. **Theme Colors** - Modify CSS files (brown #8B4513 and peach theme)
4. **Business Types** - Add/remove vendor categories in types.ts
5. **Form Fields** - Add new fields to VendorRegistration interface

## Next Steps

1. Set up Firebase project (see SETUP.md)
2. Create `.env.local` with credentials
3. Run `npm install && npm run dev`
4. Test vendor form
5. Test admin dashboard
6. Deploy to production

## API Endpoints

Since this uses Firebase, there are no traditional API endpoints. All data is stored directly in Firestore:

- Read/Write: `vendors` collection
- Upload: Firebase Storage → `vendors/productPhotos` and `vendors/healthPermitCertificate`

## Notes

- Forms are fully responsive (mobile, tablet, desktop)
- All times reference July 20, 2026 deadline
- Fees auto-calculate on form changes
- No email sending implemented yet (add SendGrid/Resend for that)
- Admin page is public (add authentication to restrict access)

## Security Considerations

⚠️ **Before Production:**
1. Add authentication to admin page
2. Update Firestore/Storage security rules
3. Add rate limiting for form submissions
4. Implement email verification
5. Add CAPTCHA to prevent spam

See README.md for complete documentation.
