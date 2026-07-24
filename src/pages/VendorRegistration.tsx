import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../utils/firebase';
import { VendorRegistration } from '../utils/types';
import './VendorForm.css';

const VendorForm: React.FC = () => {
  const [formData, setFormData] = useState<Partial<VendorRegistration>>({
    businessType: 'craft',
    paymentMethod: 'check',
    willUseTrailer: false,
    electricityNeeded: false,
    fireMarshallAgreed: false,
    rulesAndGuidelinesAgreed: false,
    smsNotificationsConsent: false,
    isPaid: false,
    applicationStatus: 'pending',
    lateFee: 0,
    productPhotos: [],
    healthPermitCertificate: [],
  });

  const [totalFee, setTotalFee] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const calculateFee = (businessType: string, truckSize?: string): number => {
    let fee = 0;
    const today = new Date();
    const deadline = new Date('2026-07-20');
    const isLate = today > deadline;
    
    switch (businessType) {
      case 'craft':
        fee = 70;
        break;
      case 'cottage':
        fee = 70;
        break;
      case 'food':
        if (truckSize === '10-20') fee = 250;
        else if (truckSize === '20-30') fee = 350;
        else if (truckSize === '>30') fee = 450;
        else fee = 250;
        break;
      case 'flea-market':
        fee = 70;
        break;
      default:
        fee = 70;
    }

    if (isLate) {
      fee += 25;
    }

    // Add 3.4% processing fee for credit card
    if (formData.paymentMethod === 'credit-card') {
      fee = fee * 1.034;
    }

    return Math.round(fee * 100) / 100;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const inputElement = e.target as HTMLInputElement;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? inputElement.checked : value
    }));

    // Recalculate fee when relevant fields change
    if (['businessType', 'foodTruckSize', 'paymentMethod'].includes(name)) {
      const newType = name === 'businessType' ? value : (formData.businessType || 'craft');
      const newTruckSize = name === 'foodTruckSize' ? value : (formData.foodTruckSize || '');
      const fee = calculateFee(newType, newTruckSize);
      setTotalFee(fee);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: 'productPhotos' | 'healthPermitCertificate'
  ) => {
    const files = e.target.files;
    if (!files) return;

    try {
      const uploadedUrls: string[] = [];
      
      for (let i = 0; i < Math.min(files.length, fieldName === 'productPhotos' ? 20 : 10); i++) {
        const file = files[i];
        const timestamp = Date.now();
        const storageRef = ref(storage, `vendors/${fieldName}/${timestamp}-${file.name}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        uploadedUrls.push(downloadURL);
      }

      setFormData(prev => ({
        ...prev,
        [fieldName]: [...(prev[fieldName] || []), ...uploadedUrls]
      }));
    } catch (err) {
      setError(`Failed to upload files: ${err}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.businessName || !formData.ownerFullName || !formData.email || !formData.phone) {
        throw new Error('Please fill in all required fields');
      }

      if (!formData.fireMarshallAgreed || !formData.rulesAndGuidelinesAgreed) {
        throw new Error('You must agree to all terms and conditions');
      }

      const vendorData = {
        ...formData,
        registrationFee: calculateFee(formData.businessType, formData.foodTruckSize),
        lateFee: new Date() > new Date('2026-07-20') ? 25 : 0,
        totalFee: totalFee,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'vendors'), vendorData);
      
      setSuccess(true);
      setFormData({
        businessType: 'craft',
        paymentMethod: 'check',
        willUseTrailer: false,
        electricityNeeded: false,
        fireMarshallAgreed: false,
        rulesAndGuidelinesAgreed: false,
        smsNotificationsConsent: false,
        isPaid: false,
        applicationStatus: 'pending',
        lateFee: 0,
        productPhotos: [],
        healthPermitCertificate: [],
      });
      setTotalFee(0);

      // Show success message
      alert(`Registration submitted successfully! Your registration ID is: ${docRef.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vendor-form-container">
      <h1>Vendor Registration - West Virginia Peach Festival</h1>
      
      <div className="info-box">
        <h2>Registration Information</h2>
        <p>This registration serves as an application ONLY. Once confirmed you will receive an email with a payment link.</p>
        <ul>
          <li><strong>Craft Vendor Fee:</strong> $70 (10' x 10' space)</li>
          <li><strong>Food Vendor Fee:</strong> $250+ (up to 30' space)</li>
          <li><strong>Cottage Vendor Fee:</strong> $70</li>
          <li><strong>Late Fee (after July 20):</strong> $25</li>
          <li><strong>Credit Card Processing Fee:</strong> 3.4%</li>
        </ul>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">Registration submitted successfully!</div>}

      <form onSubmit={handleSubmit}>
        {/* How did you learn about us */}
        <fieldset>
          <legend>How did you learn about us? *</legend>
          <select
            name="hearAboutUs"
            value={formData.hearAboutUs || ''}
            onChange={handleInputChange}
            required
          >
            <option value="">Select an option</option>
            <option value="social-media">Social Media</option>
            <option value="word-of-mouth">Word of Mouth</option>
            <option value="previous-vendor">Previous Vendor</option>
            <option value="website">Website</option>
            <option value="newspaper">Newspaper</option>
            <option value="other">Other</option>
          </select>
        </fieldset>

        {/* Business Information */}
        <fieldset>
          <legend>Business Information</legend>
          
          <div className="form-group">
            <label htmlFor="businessName">Business Name *</label>
            <input
              type="text"
              id="businessName"
              name="businessName"
              value={formData.businessName || ''}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="ownerFullName">Owner Full Name *</label>
            <input
              type="text"
              id="ownerFullName"
              name="ownerFullName"
              value={formData.ownerFullName || ''}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="businessType">Type of Business *</label>
            <select
              id="businessType"
              name="businessType"
              value={formData.businessType || 'craft'}
              onChange={handleInputChange}
              required
            >
              <option value="craft">Craft Vendor</option>
              <option value="food">Food Truck/Vendor</option>
              <option value="cottage">Cottage Food Vendor</option>
              <option value="flea-market">Flea Market Vendor</option>
            </select>
          </div>

          {formData.businessType === 'food' && (
            <div className="form-group">
              <label htmlFor="foodTruckSize">Food Truck Size *</label>
              <select
                id="foodTruckSize"
                name="foodTruckSize"
                value={formData.foodTruckSize || ''}
                onChange={handleInputChange}
              >
                <option value="">Select size</option>
                <option value="10-20">10-20 feet ($250)</option>
                <option value="20-30">20-30 feet ($350)</option>
                <option value=">30">Over 30 feet ($450)</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="peachItems">What Peach themed item(s) are you selling?</label>
            <input
              type="text"
              id="peachItems"
              name="peachItems"
              value={formData.peachItems || ''}
              onChange={handleInputChange}
              placeholder="E.g., Peach preserves, peach wine, peach crafts..."
            />
          </div>
        </fieldset>

        {/* Contact Information */}
        <fieldset>
          <legend>Contact Information</legend>

          <div className="form-group">
            <label htmlFor="phone">Phone *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone || ''}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email || ''}
              onChange={handleInputChange}
              required
            />
          </div>
        </fieldset>

        {/* Address Information */}
        <fieldset>
          <legend>Address</legend>

          <div className="form-group">
            <label htmlFor="street">Street Address *</label>
            <input
              type="text"
              id="street"
              name="street"
              value={formData.street || ''}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="state">State</label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state || ''}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="country">Country</label>
              <input
                type="text"
                id="country"
                name="country"
                value={formData.country || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                type="text"
                id="postalCode"
                name="postalCode"
                value={formData.postalCode || ''}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </fieldset>

        {/* Booth Details */}
        <fieldset>
          <legend>Booth & Setup Details</legend>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="willUseTrailer"
                checked={formData.willUseTrailer || false}
                onChange={handleInputChange}
              />
              Will you be using a trailer?
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="areaSize">Area Size Needed *</label>
            <select
              id="areaSize"
              name="areaSize"
              value={formData.areaSize || ''}
              onChange={handleInputChange}
              required
            >
              <option value="">Select size</option>
              <option value="10x10">10' x 10'</option>
              <option value="10x15">10' x 15'</option>
              <option value="10x20">10' x 20'</option>
              <option value="20x20">20' x 20'</option>
              <option value="custom">Custom (specify in comments)</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="electricityNeeded"
                checked={formData.electricityNeeded || false}
                onChange={handleInputChange}
              />
              Electricity Needed?
            </label>
            <small>Note: Craft vendors limited to 110V. Food vendors must use 30-50 amp 220V plug.</small>
          </div>
        </fieldset>

        {/* Product Information */}
        <fieldset>
          <legend>Product Information</legend>

          <div className="form-group">
            <label htmlFor="productDescription">Product Line Description (max 250 characters) *</label>
            <textarea
              id="productDescription"
              name="productDescription"
              value={formData.productDescription || ''}
              onChange={handleInputChange}
              maxLength={250}
              rows={4}
              required
            />
            <small>{formData.productDescription?.length || 0}/250 characters</small>
          </div>

          <div className="form-group">
            <label htmlFor="productPhotos">Submit photos of your setup and product line (max 20 files)</label>
            <input
              type="file"
              id="productPhotos"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => handleFileUpload(e, 'productPhotos')}
            />
            <small>Accepted formats: PDF, DOC/DOCX, JPG/JPEG, PNG, GIF</small>
            {formData.productPhotos && formData.productPhotos.length > 0 && (
              <p>{formData.productPhotos.length} file(s) uploaded</p>
            )}
          </div>

          {(formData.businessType === 'food' || formData.businessType === 'cottage') && (
            <div className="form-group">
              <label htmlFor="healthPermit">WV Health Department Permit/Certificate (max 10 files)</label>
              <input
                type="file"
                id="healthPermit"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => handleFileUpload(e, 'healthPermitCertificate')}
              />
              <small>Food vendors MUST provide valid permit</small>
              {formData.healthPermitCertificate && formData.healthPermitCertificate.length > 0 && (
                <p>{formData.healthPermitCertificate.length} file(s) uploaded</p>
              )}
            </div>
          )}
        </fieldset>

        {/* Payment Information */}
        <fieldset>
          <legend>Payment Information</legend>

          <div className="fee-summary">
            <h3>Registration Fee Summary</h3>
            <p><strong>Total Fee:</strong> ${totalFee.toFixed(2)}</p>
            <p><small>NOTE: FOR CREDIT CARD PAYMENT THERE IS AN ADDITIONAL 3.4% CHARGE</small></p>
          </div>

          <div className="form-group">
            <label htmlFor="paymentMethod">Payment Method *</label>
            <select
              id="paymentMethod"
              name="paymentMethod"
              value={formData.paymentMethod || 'check'}
              onChange={handleInputChange}
              required
            >
              <option value="check">Check (make payable to "West Virginia Peach Festival")</option>
              <option value="credit-card">Credit Card (3.4% processing fee applies)</option>
            </select>
          </div>

          {formData.paymentMethod === 'credit-card' && (
            <div className="form-group">
              <label htmlFor="lastFourCC">Last 4 numbers of credit card</label>
              <input
                type="text"
                id="lastFourCC"
                name="lastFourCC"
                value={formData.lastFourCC || ''}
                onChange={handleInputChange}
                maxLength={4}
                placeholder="1234"
              />
            </div>
          )}
        </fieldset>

        {/* Comments */}
        <fieldset>
          <legend>Comments & Special Requests</legend>

          <div className="form-group">
            <label htmlFor="comments">Additional Comments</label>
            <textarea
              id="comments"
              name="comments"
              value={formData.comments || ''}
              onChange={handleInputChange}
              rows={4}
              placeholder="Let us know if you have any special needs, area preferences, accessibility requirements, etc."
            />
          </div>
        </fieldset>

        {/* Compliance & Agreements */}
        <fieldset>
          <legend>Agreements & Compliance *</legend>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="fireMarshallAgreed"
                checked={formData.fireMarshallAgreed || false}
                onChange={handleInputChange}
                required
              />
              I have read and understood the Fire Marshal Compliance Form *
            </label>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="rulesAndGuidelinesAgreed"
                checked={formData.rulesAndGuidelinesAgreed || false}
                onChange={handleInputChange}
                required
              />
              I have read and agree to the WV Peach Festival Rules and Guidelines *
            </label>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="smsNotificationsConsent"
                checked={formData.smsNotificationsConsent || false}
                onChange={handleInputChange}
              />
              I consent to receive SMS notifications and occasional marketing communication
            </label>
          </div>

          <p className="important-note">
            <strong>Important:</strong> All vendor fees and payments are non-refundable and non-transferable. 
            By submitting this form, you acknowledge and agree to this policy.
          </p>
        </fieldset>

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? 'Submitting...' : 'Submit Registration'}
        </button>
      </form>
    </div>
  );
};

export default VendorForm;
