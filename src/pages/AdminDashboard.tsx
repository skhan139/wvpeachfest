import React, { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, deleteDoc, addDoc } from 'firebase/firestore';
import { db, auth } from '../utils/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { VendorRegistration } from '../utils/types';
import { downloadVendorInvoice } from '../utils/invoice';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [vendors, setVendors] = useState<(VendorRegistration & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewVendor, setViewVendor] = useState<(VendorRegistration & { id: string }) | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editVendor, setEditVendor] = useState<(VendorRegistration & { id: string }) | null>(null);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [showMassEmailModal, setShowMassEmailModal] = useState(false);
  const [massEmailSubject, setMassEmailSubject] = useState('');
  const [massEmailBody, setMassEmailBody] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [useCustomRegistrationFee, setUseCustomRegistrationFee] = useState(false);
  const [customRegistrationFee, setCustomRegistrationFee] = useState('');
  const [newVendor, setNewVendor] = useState<Partial<VendorRegistration>>({
    businessName: '',
    ownerFullName: '',
    email: '',
    phone: '',
    businessType: 'craft',
    street: '',
    city: '',
    state: 'WV',
    country: 'USA',
    postalCode: '',
    peachItems: '',
    willUseTrailer: false,
    areaSize: 'small',
    electricityNeeded: false,
    productDescription: '',
    paymentMethod: 'check',
    isPaid: false,
    comments: '',
    fireMarshallAgreed: true,
    rulesAndGuidelinesAgreed: true,
    smsNotificationsConsent: false,
    applicationStatus: 'pending',
    registrationFee: 50,
    lateFee: 0,
    totalFee: 50,
    hearAboutUs: 'manual',
    productPhotos: [],
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        loadVendors();
      }
    });

    return () => unsubscribe();
  }, []);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const vendorsRef = collection(db, 'vendors');
      const querySnapshot = await getDocs(vendorsRef);
      const vendorsList: (VendorRegistration & { id: string })[] = [];
      
      querySnapshot.forEach((doc) => {
        vendorsList.push({ ...doc.data() as VendorRegistration, id: doc.id });
      });

      setVendors(vendorsList);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to logout');
    }
  };

  const handleTogglePaid = async (vendorId: string, currentStatus: boolean) => {
    try {
      const vendorRef = doc(db, 'vendors', vendorId);
      await updateDoc(vendorRef, { isPaid: !currentStatus });
      
      setVendors(vendors.map(v => 
        v.id === vendorId ? { ...v, isPaid: !currentStatus } : v
      ));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payment status');
    }
  };

  const handleUpdateStatus = async (vendorId: string, newStatus: 'pending' | 'approved' | 'rejected') => {
    try {
      const vendorRef = doc(db, 'vendors', vendorId);
      await updateDoc(vendorRef, { applicationStatus: newStatus });
      
      setVendors(vendors.map(v => 
        v.id === vendorId ? { ...v, applicationStatus: newStatus } : v
      ));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDelete = async (vendorId: string) => {
    if (window.confirm('Are you sure you want to delete this vendor registration?')) {
      try {
        await deleteDoc(doc(db, 'vendors', vendorId));
        setVendors(vendors.filter(v => v.id !== vendorId));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete vendor');
      }
    }
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    setAddSuccess('');
    setAddLoading(true);

    try {
      // Validate required fields
      if (!newVendor.businessName || !newVendor.ownerFullName || !newVendor.email) {
        setAddError('Please fill in all required fields (Business Name, Owner Name, Email)');
        setAddLoading(false);
        return;
      }

      const vendorData = {
        ...newVendor,
        registrationDate: new Date().toISOString(),
      };

      await addDoc(collection(db, 'vendors'), vendorData);
      
      // Reset form and reload vendors
      setNewVendor({
        businessName: '',
        ownerFullName: '',
        email: '',
        phone: '',
        businessType: 'craft',
        street: '',
        city: '',
        state: 'WV',
        country: 'USA',
        postalCode: '',
        peachItems: '',
        willUseTrailer: false,
        areaSize: 'small',
        electricityNeeded: false,
        productDescription: '',
        paymentMethod: 'check',
        isPaid: false,
        comments: '',
        fireMarshallAgreed: true,
        rulesAndGuidelinesAgreed: true,
        smsNotificationsConsent: false,
        applicationStatus: 'pending',
        registrationFee: 50,
        lateFee: 0,
        totalFee: 50,
        hearAboutUs: 'manual',
        productPhotos: [],
      });
      
      setAddSuccess('Vendor added successfully!');
      setShowAddModal(false);
      await loadVendors();
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Failed to add vendor');
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditVendor = (vendor: VendorRegistration & { id: string }) => {
    setEditVendor(vendor);
    setShowEditModal(true);
    setEditError('');
    setEditSuccess('');
    setUseCustomRegistrationFee(false);
    setCustomRegistrationFee(String(vendor.registrationFee ?? 0));
  };

  const handleViewVendor = (vendor: VendorRegistration & { id: string }) => {
    setViewVendor(vendor);
    setShowViewModal(true);
  };

  const handleUpdateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editVendor) return;

    setEditError('');
    setEditSuccess('');
    setEditLoading(true);

    try {
      const vendorRef = doc(db, 'vendors', editVendor.id);
      const vendorToUpdate: Partial<VendorRegistration & { id: string }> = { ...editVendor };

      if (useCustomRegistrationFee) {
        const parsedFee = Number(customRegistrationFee);
        if (Number.isNaN(parsedFee) || parsedFee < 0) {
          setEditError('Please enter a valid custom registration fee.');
          setEditLoading(false);
          return;
        }

        const safeLateFee = Number(editVendor.lateFee || 0);
        vendorToUpdate.registrationFee = parsedFee;
        vendorToUpdate.totalFee = Number((parsedFee + safeLateFee).toFixed(2));
      }

      await updateDoc(vendorRef, { ...vendorToUpdate });
      
      setEditSuccess('Vendor updated successfully!');
      setShowEditModal(false);
      await loadVendors();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update vendor');
    } finally {
      setEditLoading(false);
    }
  };

  const handlePrintInvoice = (vendor: VendorRegistration & { id: string }) => {
    try {
      downloadVendorInvoice(vendor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate invoice');
    }
  };

  const formatDate = (value: unknown) => {
    if (!value) return 'N/A';
    if (value instanceof Date) return value.toLocaleDateString();
    if (typeof value === 'string' || typeof value === 'number') {
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString();
      }
    }
    return 'N/A';
  };

  const getAllRecipientEmails = () => {
    const emails = vendors
      .map(v => v.email?.trim())
      .filter(Boolean) as string[];
    // unique
    return Array.from(new Set(emails));
  };

  const handleOpenMailClient = () => {
    const recipients = (selectedRecipients.length > 0 ? selectedRecipients : getAllRecipientEmails());
    if (recipients.length === 0) {
      alert('No emails available to send to.');
      return;
    }

    const bcc = recipients.join(',');
    // Guard against extremely long mailto URIs
    const mailtoBase = `mailto:?bcc=${encodeURIComponent(bcc)}`;
    const subjectPart = massEmailSubject ? `&subject=${encodeURIComponent(massEmailSubject)}` : '';
    const bodyPart = massEmailBody ? `&body=${encodeURIComponent(massEmailBody)}` : '';
    const mailto = `${mailtoBase}${subjectPart}${bodyPart}`;

    if (mailto.length > 2000) {
      // Too long for many clients; advise copying instead
      if (!window.confirm('Recipient list is large and may not open in the mail client. Copy emails to clipboard instead?')) {
        return;
      }
      navigator.clipboard.writeText(bcc).then(() => {
        alert('Email addresses copied to clipboard. Paste into your mail client BCC field.');
      }).catch(() => {
        alert('Failed to copy emails to clipboard.');
      });
      return;
    }

    // Open default mail client
    window.open(mailto);
    setShowMassEmailModal(false);
  };

  const handleCopyEmails = async () => {
    const recipients = (selectedRecipients.length > 0 ? selectedRecipients : getAllRecipientEmails());
    if (recipients.length === 0) {
      alert('No emails available to copy.');
      return;
    }

    try {
      await navigator.clipboard.writeText(recipients.join(','));
      alert('Email addresses copied to clipboard.');
    } catch (err) {
      alert('Failed to copy emails to clipboard.');
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    let matches = true;

    // Filter by business type
    if (filterType !== 'all' && vendor.businessType !== filterType) {
      matches = false;
    }

    // Filter by payment status
    if (filterPaymentStatus !== 'all') {
      if (filterPaymentStatus === 'paid' && !vendor.isPaid) {
        matches = false;
      } else if (filterPaymentStatus === 'unpaid' && vendor.isPaid) {
        matches = false;
      }
    }

    // Search by business name, owner name, or email
    if (searchTerm && !vendor.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !vendor.ownerFullName?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !vendor.email?.toLowerCase().includes(searchTerm.toLowerCase())) {
      matches = false;
    }

    return matches;
  });

  if (!user) {
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Admin Login Required</h1>
          <p>Please sign in with your Google account to access the admin dashboard.</p>
          <p className="note">Contact support for admin access.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Admin Dashboard - West Virginia Peach Festival</h1>
        <div className="user-info">
          <span>{user.email}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-container">
        <div className="filters-section">
          <h2>Filters & Search</h2>
          
          <div className="filter-group">
            <label htmlFor="searchTerm">Search by Name/Email/Business:</label>
            <input
              type="text"
              id="searchTerm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="filterType">Business Type:</label>
            <select
              id="filterType"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="craft">Craft Vendor</option>
              <option value="food">Food Truck/Vendor</option>
              <option value="cottage">Cottage Food Vendor</option>
              <option value="flea-market">Flea Market Vendor</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filterPayment">Payment Status:</label>
            <select
              id="filterPayment"
              value={filterPaymentStatus}
              onChange={(e) => setFilterPaymentStatus(e.target.value)}
            >
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          <div className="stats">
            <p><strong>Total Vendors:</strong> {vendors.length}</p>
            <p><strong>Filtered Results:</strong> {filteredVendors.length}</p>
            <p><strong>Paid:</strong> {vendors.filter(v => v.isPaid).length}</p>
            <p><strong>Unpaid:</strong> {vendors.filter(v => !v.isPaid).length}</p>
          </div>
        </div>

        <div className="vendors-section">
          <h2>Vendor Registrations ({filteredVendors.length})</h2>
          
          <button 
            onClick={() => setShowAddModal(true)} 
            className="manually-add-vendor-btn"
          >
            + Manually Add Vendor
          </button>

          <button
            onClick={() => {
              // initialize selection to all recipients when opening
              setSelectedRecipients(getAllRecipientEmails());
              setShowMassEmailModal(true);
            }}
            className="compose-mass-email-btn"
            style={{ marginLeft: 12 }}
          >
            Compose Mass Email
          </button>

          {addSuccess && <div className="success-message">{addSuccess}</div>}
          {addError && <div className="error-message">{addError}</div>}
          
          {loading ? (
            <p>Loading vendors...</p>
          ) : filteredVendors.length === 0 ? (
            <p>No vendors found matching your filters.</p>
          ) : (
            <div className="vendors-table-wrapper">
              <table className="vendors-table">
                <thead>
                  <tr>
                    <th>Business Name</th>
                    <th>Owner</th>
                    <th>Type</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVendors.map((vendor) => (
                    <tr key={vendor.id} className={vendor.isPaid ? 'paid' : 'unpaid'}>
                      <td className="business-name">{vendor.businessName}</td>
                      <td>{vendor.ownerFullName}</td>
                      <td>
                        <span className={`badge badge-${vendor.businessType}`}>
                          {vendor.businessType}
                        </span>
                      </td>
                      <td>{vendor.email}</td>
                      <td>{vendor.phone}</td>
                      <td>${vendor.totalFee?.toFixed(2) || '0.00'}</td>
                      <td>
                        {editingId === vendor.id ? (
                          <select
                            value={vendor.applicationStatus}
                            onChange={(e) => handleUpdateStatus(vendor.id, e.target.value as 'pending' | 'approved' | 'rejected')}
                            onClick={() => setEditingId(null)}
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        ) : (
                          <span 
                            className={`status-badge status-${vendor.applicationStatus}`}
                            onClick={() => setEditingId(vendor.id)}
                            title="Click to edit"
                          >
                            {vendor.applicationStatus}
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleTogglePaid(vendor.id, vendor.isPaid)}
                          className={`payment-btn ${vendor.isPaid ? 'paid' : 'unpaid'}`}
                        >
                          {vendor.isPaid ? '✓ Paid' : 'Mark Paid'}
                        </button>
                      </td>
                      <td className="actions">
                        <button
                          onClick={() => handleViewVendor(vendor)}
                          className="btn-view"
                          title="View details"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleEditVendor(vendor)}
                          className="btn-edit"
                          title="Edit vendor"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handlePrintInvoice(vendor)}
                          className="btn-invoice"
                          title="Print invoice"
                        >
                          Print Invoice
                        </button>
                        <button
                          onClick={() => handleDelete(vendor.id)}
                          className="btn-delete"
                          title="Delete"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showViewModal && viewVendor && (
        <div className="modal-overlay view-overlay">
          <div className="modal-content view-vendor-modal">
            <div className="view-header">
              <h2>Vendor Details</h2>
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="btn-cancel"
              >
                Close
              </button>
            </div>

            <div className="view-subtitle">
              <h3>{viewVendor.businessName || 'Unnamed Business'}</h3>
              <p>Owner: {viewVendor.ownerFullName || 'N/A'}</p>
            </div>

            <div className="vendor-details-grid">
              <div className="detail-card">
                <h4>Contact</h4>
                <p><strong>Email:</strong> {viewVendor.email || 'N/A'}</p>
                <p><strong>Phone:</strong> {viewVendor.phone || 'N/A'}</p>
                <p><strong>SMS Consent:</strong> {viewVendor.smsNotificationsConsent ? 'Yes' : 'No'}</p>
              </div>

              <div className="detail-card">
                <h4>Address</h4>
                <p><strong>Street:</strong> {viewVendor.street || 'N/A'}</p>
                <p><strong>City:</strong> {viewVendor.city || 'N/A'}</p>
                <p><strong>State:</strong> {viewVendor.state || 'N/A'}</p>
                <p><strong>Postal Code:</strong> {viewVendor.postalCode || 'N/A'}</p>
                <p><strong>Country:</strong> {viewVendor.country || 'N/A'}</p>
              </div>

              <div className="detail-card">
                <h4>Vendor Details</h4>
                <p><strong>Type:</strong> {viewVendor.businessType || 'N/A'}</p>
                <p><strong>Peach Items:</strong> {viewVendor.peachItems || 'N/A'}</p>
                <p><strong>Area Size:</strong> {viewVendor.areaSize || 'N/A'}</p>
                <p><strong>Will Use Trailer:</strong> {viewVendor.willUseTrailer ? 'Yes' : 'No'}</p>
                <p><strong>Electricity Needed:</strong> {viewVendor.electricityNeeded ? 'Yes' : 'No'}</p>
                <p><strong>Product Description:</strong> {viewVendor.productDescription || 'N/A'}</p>
              </div>

              <div className="detail-card">
                <h4>Application & Payment</h4>
                <p><strong>Status:</strong> {viewVendor.applicationStatus || 'N/A'}</p>
                <p><strong>Payment Method:</strong> {viewVendor.paymentMethod || 'N/A'}</p>
                <p><strong>Paid:</strong> {viewVendor.isPaid ? 'Yes' : 'No'}</p>
                <p><strong>Registration Fee:</strong> ${Number(viewVendor.registrationFee || 0).toFixed(2)}</p>
                <p><strong>Late Fee:</strong> ${Number(viewVendor.lateFee || 0).toFixed(2)}</p>
                <p><strong>Total Fee:</strong> ${Number(viewVendor.totalFee || 0).toFixed(2)}</p>
                <p><strong>Last 4 (Card):</strong> {viewVendor.lastFourCC || 'N/A'}</p>
              </div>

              <div className="detail-card">
                <h4>Compliance</h4>
                <p><strong>Fire Marshal Agreed:</strong> {viewVendor.fireMarshallAgreed ? 'Yes' : 'No'}</p>
                <p><strong>Rules Agreed:</strong> {viewVendor.rulesAndGuidelinesAgreed ? 'Yes' : 'No'}</p>
                <p><strong>Heard About Us:</strong> {viewVendor.hearAboutUs || 'N/A'}</p>
              </div>

              <div className="detail-card">
                <h4>Metadata</h4>
                <p><strong>Vendor ID:</strong> {viewVendor.id}</p>
                <p><strong>Created:</strong> {formatDate(viewVendor.createdAt)}</p>
                <p><strong>Updated:</strong> {formatDate(viewVendor.updatedAt)}</p>
                <p><strong>Comments:</strong> {viewVendor.comments || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showMassEmailModal && (
        <div className="modal-overlay">
          <div className="modal-content mass-email-modal">
            <div className="view-header">
              <h2>Compose Mass Email</h2>
              <button
                type="button"
                onClick={() => setShowMassEmailModal(false)}
                className="btn-cancel"
              >
                Close
              </button>
            </div>

            <div className="form-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <label style={{ margin: 0 }}>
                  To: (BCC) — {getAllRecipientEmails().length} recipients
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => setSelectedRecipients(getAllRecipientEmails())} className="btn-small">Select All</button>
                  <button type="button" onClick={() => setSelectedRecipients([])} className="btn-small">Deselect All</button>
                  <button type="button" onClick={handleCopyEmails} className="btn-small">Copy Emails</button>
                </div>
              </div>

              <div className="recipient-list">
                {getAllRecipientEmails().map((email) => {
                  const checked = selectedRecipients.includes(email);
                  return (
                    <label key={email} className="recipient-item">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) {
                            setSelectedRecipients(prev => prev.filter(e => e !== email));
                          } else {
                            setSelectedRecipients(prev => [...prev, email]);
                          }
                        }}
                      />
                      <span className="recipient-email">{email}</span>
                    </label>
                  );
                })}
                {getAllRecipientEmails().length === 0 && <p>No recipient emails found.</p>}
              </div>

              <input
                type="text"
                placeholder="Subject"
                value={massEmailSubject}
                onChange={(e) => setMassEmailSubject(e.target.value)}
              />

              <textarea
                placeholder="Message body"
                value={massEmailBody}
                onChange={(e) => setMassEmailBody(e.target.value)}
                rows={6}
              />

              <div className="modal-buttons">
                <button type="button" onClick={handleOpenMailClient} className="btn-primary">Open in Mail Client</button>
                <button type="button" onClick={() => { setMassEmailSubject(''); setMassEmailBody(''); }} className="btn-cancel">Clear</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content add-vendor-modal">
            <h2>Manually Add Vendor</h2>
            <form onSubmit={handleAddVendor}>
              <div className="form-section">
                <h3>Basic Information</h3>
                <input
                  type="text"
                  placeholder="Business Name *"
                  value={newVendor.businessName || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, businessName: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Owner Full Name *"
                  value={newVendor.ownerFullName || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, ownerFullName: e.target.value })}
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={newVendor.email || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={newVendor.phone || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
                />
                <select
                  value={newVendor.businessType || 'craft'}
                  onChange={(e) => setNewVendor({ ...newVendor, businessType: e.target.value as 'craft' | 'food' | 'cottage' | 'flea-market' })}
                >
                  <option value="craft">Craft Vendor</option>
                  <option value="food">Food Truck/Vendor</option>
                  <option value="cottage">Cottage Food Vendor</option>
                  <option value="flea-market">Flea Market Vendor</option>
                </select>
              </div>

              <div className="form-section">
                <h3>Address Information</h3>
                <input
                  type="text"
                  placeholder="Street Address"
                  value={newVendor.street || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, street: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newVendor.city || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, city: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="State"
                  value={newVendor.state || 'WV'}
                  onChange={(e) => setNewVendor({ ...newVendor, state: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Postal Code"
                  value={newVendor.postalCode || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, postalCode: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={newVendor.country || 'USA'}
                  onChange={(e) => setNewVendor({ ...newVendor, country: e.target.value })}
                />
              </div>

              <div className="form-section">
                <h3>Business Details</h3>
                <select
                  value={newVendor.businessType || 'craft'}
                  onChange={(e) => setNewVendor({ ...newVendor, businessType: e.target.value as 'craft' | 'food' | 'cottage' | 'flea-market' })}
                >
                  <option value="craft">Craft Vendor</option>
                  <option value="food">Food Truck/Vendor</option>
                  <option value="cottage">Cottage Food Vendor</option>
                  <option value="flea-market">Flea Market Vendor</option>
                </select>
                <textarea
                  placeholder="Product Description"
                  value={newVendor.productDescription || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, productDescription: e.target.value })}
                  rows={3}
                />
                <textarea
                  placeholder="Comments"
                  value={newVendor.comments || ''}
                  onChange={(e) => setNewVendor({ ...newVendor, comments: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="form-section">
                <h3>Registration Details</h3>
                <select
                  value={newVendor.areaSize || 'small'}
                  onChange={(e) => setNewVendor({ ...newVendor, areaSize: e.target.value })}
                >
                  <option value="small">Small (10x10)</option>
                  <option value="medium">Medium (10x20)</option>
                  <option value="large">Large (20x20)</option>
                </select>
                <input
                  type="number"
                  placeholder="Registration Fee ($)"
                  value={newVendor.registrationFee || 50}
                  onChange={(e) => setNewVendor({ ...newVendor, registrationFee: parseFloat(e.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Late Fee ($)"
                  value={newVendor.lateFee || 0}
                  onChange={(e) => setNewVendor({ ...newVendor, lateFee: parseFloat(e.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Total Fee ($)"
                  value={newVendor.totalFee || 50}
                  onChange={(e) => setNewVendor({ ...newVendor, totalFee: parseFloat(e.target.value) })}
                />
              </div>

              <div className="form-section">
                <h3>Options</h3>
                <label>
                  <input
                    type="checkbox"
                    checked={newVendor.willUseTrailer || false}
                    onChange={(e) => setNewVendor({ ...newVendor, willUseTrailer: e.target.checked })}
                  />
                  Will Use Trailer
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={newVendor.electricityNeeded || false}
                    onChange={(e) => setNewVendor({ ...newVendor, electricityNeeded: e.target.checked })}
                  />
                  Needs Electricity
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={newVendor.isPaid || false}
                    onChange={(e) => setNewVendor({ ...newVendor, isPaid: e.target.checked })}
                  />
                  Payment Received
                </label>
              </div>

              <div className="form-section">
                <h3>Application Status</h3>
                <select
                  value={newVendor.applicationStatus || 'pending'}
                  onChange={(e) => setNewVendor({ ...newVendor, applicationStatus: e.target.value as 'pending' | 'approved' | 'rejected' })}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {addError && <div className="error-message">{addError}</div>}
              {addSuccess && <div className="success-message">{addSuccess}</div>}

              <div className="modal-buttons">
                <button type="submit" disabled={addLoading}>
                  {addLoading ? 'Adding Vendor...' : 'Add Vendor'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && editVendor && (
        <div className="modal-overlay">
          <div className="modal-content edit-vendor-modal">
            <h2>Edit Vendor: {editVendor.businessName}</h2>
            <form onSubmit={handleUpdateVendor}>
              <div className="form-section">
                <h3>Basic Information</h3>
                <input
                  type="text"
                  placeholder="Business Name *"
                  value={editVendor.businessName || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, businessName: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Owner Full Name *"
                  value={editVendor.ownerFullName || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, ownerFullName: e.target.value })}
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={editVendor.email || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, email: e.target.value })}
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={editVendor.phone || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, phone: e.target.value })}
                />
                <select
                  value={editVendor.businessType || 'craft'}
                  onChange={(e) => setEditVendor({ ...editVendor, businessType: e.target.value as 'craft' | 'food' | 'cottage' | 'flea-market' })}
                >
                  <option value="craft">Craft Vendor</option>
                  <option value="food">Food Truck/Vendor</option>
                  <option value="cottage">Cottage Food Vendor</option>
                  <option value="flea-market">Flea Market Vendor</option>
                </select>
              </div>

              <div className="form-section">
                <h3>Address Information</h3>
                <input
                  type="text"
                  placeholder="Street Address"
                  value={editVendor.street || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, street: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="City"
                  value={editVendor.city || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, city: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="State"
                  value={editVendor.state || 'WV'}
                  onChange={(e) => setEditVendor({ ...editVendor, state: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Postal Code"
                  value={editVendor.postalCode || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, postalCode: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={editVendor.country || 'USA'}
                  onChange={(e) => setEditVendor({ ...editVendor, country: e.target.value })}
                />
              </div>

              <div className="form-section">
                <h3>Business Details</h3>
                <select
                  value={editVendor.businessType || 'craft'}
                  onChange={(e) => setEditVendor({ ...editVendor, businessType: e.target.value as 'craft' | 'food' | 'cottage' | 'flea-market' })}
                >
                  <option value="craft">Craft Vendor</option>
                  <option value="food">Food Truck/Vendor</option>
                  <option value="cottage">Cottage Food Vendor</option>
                  <option value="flea-market">Flea Market Vendor</option>
                </select>
                <textarea
                  placeholder="Product Description"
                  value={editVendor.productDescription || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, productDescription: e.target.value })}
                  rows={3}
                />
                <textarea
                  placeholder="Comments"
                  value={editVendor.comments || ''}
                  onChange={(e) => setEditVendor({ ...editVendor, comments: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="form-section">
                <h3>Registration Details</h3>
                <select
                  value={editVendor.areaSize || 'small'}
                  onChange={(e) => setEditVendor({ ...editVendor, areaSize: e.target.value })}
                >
                  <option value="small">Small (10x10)</option>
                  <option value="medium">Medium (10x20)</option>
                  <option value="large">Large (20x20)</option>
                </select>
                <p className="fee-current-display">
                  Current Registration Fee: ${Number(editVendor.registrationFee || 0).toFixed(2)}
                </p>
                <label className="fee-override-toggle">
                  <input
                    type="checkbox"
                    checked={useCustomRegistrationFee}
                    onChange={(e) => setUseCustomRegistrationFee(e.target.checked)}
                  />
                  Override with custom registration fee
                </label>
                {useCustomRegistrationFee && (
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Custom Registration Fee ($)"
                    value={customRegistrationFee}
                    onChange={(e) => setCustomRegistrationFee(e.target.value)}
                  />
                )}
                <input
                  type="number"
                  placeholder="Late Fee ($)"
                  value={editVendor.lateFee || 0}
                  onChange={(e) => setEditVendor({ ...editVendor, lateFee: parseFloat(e.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Total Fee ($)"
                  value={editVendor.totalFee || 50}
                  onChange={(e) => setEditVendor({ ...editVendor, totalFee: parseFloat(e.target.value) })}
                />
              </div>

              <div className="form-section">
                <h3>Options</h3>
                <label>
                  <input
                    type="checkbox"
                    checked={editVendor.willUseTrailer || false}
                    onChange={(e) => setEditVendor({ ...editVendor, willUseTrailer: e.target.checked })}
                  />
                  Will Use Trailer
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={editVendor.electricityNeeded || false}
                    onChange={(e) => setEditVendor({ ...editVendor, electricityNeeded: e.target.checked })}
                  />
                  Needs Electricity
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={editVendor.isPaid || false}
                    onChange={(e) => setEditVendor({ ...editVendor, isPaid: e.target.checked })}
                  />
                  Payment Received
                </label>
              </div>

              <div className="form-section">
                <h3>Application Status</h3>
                <select
                  value={editVendor.applicationStatus || 'pending'}
                  onChange={(e) => setEditVendor({ ...editVendor, applicationStatus: e.target.value as 'pending' | 'approved' | 'rejected' })}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {editError && <div className="error-message">{editError}</div>}
              {editSuccess && <div className="success-message">{editSuccess}</div>}

              <div className="modal-buttons">
                <button type="submit" disabled={editLoading}>
                  {editLoading ? 'Updating Vendor...' : 'Save Changes'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowEditModal(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
