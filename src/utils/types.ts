export interface VendorRegistration {
  id?: string;
  // How did you learn about us
  hearAboutUs: string;
  
  // Business Information
  businessName: string;
  ownerFullName: string;
  businessType: 'craft' | 'food' | 'cottage' | 'flea-market';
  
  // Contact Information
  phone: string;
  email: string;
  
  // Address Information
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  
  // Business Details
  peachItems: string;
  willUseTrailer: boolean;
  areaSize: string;
  electricityNeeded: boolean;
  
  // For Food Trucks
  foodTruckSize?: string;
  
  // Files & Documentation
  productPhotos: string[]; // file URLs
  productDescription: string;
  healthPermitCertificate?: string[]; // file URLs (for food vendors)
  
  // Payment Information
  lastFourCC?: string;
  paymentMethod: 'check' | 'credit-card';
  isPaid: boolean;
  
  // Comments
  comments: string;
  
  // Compliance
  fireMarshallAgreed: boolean;
  rulesAndGuidelinesAgreed: boolean;
  smsNotificationsConsent: boolean;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  applicationStatus: 'pending' | 'approved' | 'rejected';
  registrationFee: number;
  lateFee: number;
  totalFee: number;
  // Optional map position in percentage coordinates { x: 0-100, y: 0-100 }
  mapPosition?: { x: number; y: number };
  // Optional geo coordinates for placing marker on an actual map
  geoPosition?: { lat: number; lng: number };
}

export interface PageantRegistration {
  id?: string;
  participantName: string;
  age: number;
  phone: string;
  email: string;
  parentGuardianName?: string;
  parentGuardianPhone?: string;
  parentGuardianEmail?: string;
  pageantCategory: 'youth' | 'teen' | 'adult';
  bio: string;
  photoUrl: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'registered' | 'confirmed' | 'withdrawn';
}

export interface AdminUser {
  uid: string;
  email: string;
  role: 'admin' | 'moderator';
  createdAt: Date;
}
