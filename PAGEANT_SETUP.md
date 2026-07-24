# Peach Pageant Registration - Implementation Guide

This document outlines how to implement the Peach Pageant registration feature mentioned in the requirements.

## Current Status

The vendor registration is complete and fully functional. The pageant feature is designed in the types but not yet implemented in the UI.

## Adding Pageant Registration

### Step 1: Create Pageant Registration Page

Create `src/pages/PageantRegistration.tsx`:

```typescript
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../utils/firebase';
import { PageantRegistration } from '../utils/types';
import './PageantForm.css';

const PageantRegistration: React.FC = () => {
  const [formData, setFormData] = useState<Partial<PageantRegistration>>({
    pageantCategory: 'youth',
    status: 'registered',
  });

  // Similar form structure to vendor registration
  // But focused on pageant-specific fields
  
  return (
    <div className="pageant-form-container">
      {/* Form implementation */}
    </div>
  );
};

export default PageantRegistration;
```

### Step 2: Update App Navigation

Edit `src/App.tsx` to add pageant link:

```typescript
<div className="nav-links">
  <Link to="/" className="nav-link">Vendor Registration</Link>
  <Link to="/pageant" className="nav-link">Pageant Registration</Link>
  <Link to="/admin" className="nav-link">Admin</Link>
</div>

<Routes>
  <Route path="/" element={<VendorRegistration />} />
  <Route path="/pageant" element={<PageantRegistration />} />
  <Route path="/admin" element={<AdminDashboard />} />
</Routes>
```

### Step 3: Extend Admin Dashboard

Update `src/pages/AdminDashboard.tsx` to show pageant registrations:

```typescript
const [activeTab, setActiveTab] = useState('vendors');

return (
  <div className="admin-dashboard">
    {/* ... header code ... */}
    
    <div className="tab-navigation">
      <button 
        className={activeTab === 'vendors' ? 'active' : ''}
        onClick={() => setActiveTab('vendors')}
      >
        Vendors ({vendors.length})
      </button>
      <button 
        className={activeTab === 'pageant' ? 'active' : ''}
        onClick={() => setActiveTab('pageant')}
      >
        Pageant ({pageants.length})
      </button>
    </div>

    {activeTab === 'vendors' && /* ... vendor table ... */}
    {activeTab === 'pageant' && /* ... pageant table ... */}
  </div>
);
```

### Step 4: Firebase Firestore Setup

Create a new collection in Firestore called `pageants`:

```
pageants/
├── {documentId}
│   ├── participantName: string
│   ├── age: number
│   ├── phone: string
│   ├── email: string
│   ├── pageantCategory: 'youth' | 'teen' | 'adult'
│   ├── bio: string
│   ├── photoUrl: string
│   ├── parentGuardianName: string (required if age < 18)
│   ├── parentGuardianPhone: string
│   ├── parentGuardianEmail: string
│   ├── status: 'registered' | 'confirmed' | 'withdrawn'
│   ├── createdAt: timestamp
│   └── updatedAt: timestamp
```

## Pageant Form Fields

### Required Information
- Full Name *
- Age * (with validation for parent info if < 18)
- Email *
- Phone *
- Category * (Youth 0-12 / Teen 13-17 / Adult 18+)

### Parent/Guardian (required if age < 18)
- Parent/Guardian Name
- Parent/Guardian Phone
- Parent/Guardian Email

### Application Details
- Biography (max 500 characters)
- Contestant Photo (1 high-quality photo)
- Signed Agreement (parents must sign if < 18)

## Admin Features for Pageant

- View all pageant applications
- Filter by category
- Update status (Registered → Confirmed → Withdrawn)
- Send confirmation emails
- Export pageant participant list
- Schedule/assignments tracking

## Email Integration (Optional)

Add email notifications using SendGrid or Resend:

```bash
npm install resend
```

Send confirmation email:
```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'pageant@wvpeachfest.com',
  to: participantEmail,
  subject: 'Peach Pageant Registration Confirmation',
  html: `<p>Thank you for registering for the Peach Pageant!</p>...`
});
```

## Validation Rules

- Age 0-150 (reasonable range)
- Email format validation
- Phone format validation (US phone)
- Name cannot be empty
- Bio max 500 characters
- Photo must be JPG/PNG (max 5MB)
- Parent info required for participants under 18
- Categories must match age ranges

## Security Considerations

- Validate parent consent for minors
- Store parent contact info separately
- Implement COPPA compliance if targeting children
- Photo storage with privacy controls
- Add moderation before public display

## Future Enhancements

- Photo gallery for confirmed participants
- Voting system for pageant
- Email reminders for event date
- Integration with event schedule
- Video submission for preliminary rounds
- Scoring system for judges
- Results announcement page

## Implementation Timeline

- **Phase 1:** Create pageant form (1-2 hours)
- **Phase 2:** Add to admin dashboard (1-2 hours)
- **Phase 3:** Email integration (2-3 hours)
- **Phase 4:** Public gallery/voting (3-4 hours)
- **Phase 5:** Judge scoring system (4-5 hours)

## Files to Create

```
src/
├── pages/
│   ├── PageantRegistration.tsx
│   ├── PageantForm.css
│   └── PageantDetail.tsx (for individual entries)
├── components/
│   ├── PageantFilters.tsx
│   ├── PageantTable.tsx
│   └── PageantGallery.tsx
└── utils/
    └── pageantUtils.ts (validation, formatting)
```

## Testing Checklist

- [ ] Form accepts all valid inputs
- [ ] Validation works for age/parent info
- [ ] Photo upload works
- [ ] Data saves to Firestore
- [ ] Admin can view pageant registrations
- [ ] Filtering works correctly
- [ ] Status updates work
- [ ] Mobile responsive
- [ ] Email notifications (if implemented)

## Support & Questions

Refer to the main README.md for general setup and deployment instructions.
