import { jsPDF } from 'jspdf';
import type { VendorRegistration } from './types';

type VendorWithId = VendorRegistration & { id: string };

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);

export const downloadVendorInvoice = (vendor: VendorWithId) => {
  const doc = new jsPDF();
  const invoiceDate = new Date();
  const totalFee = Number(vendor.totalFee || 0);
  const amountDue = vendor.isPaid ? 0 : totalFee;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('West Virginia Peach Festival', 20, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Vendor Invoice', 20, 34);

  doc.setFontSize(10);
  doc.text(`Invoice #: INV-${vendor.id.slice(0, 8).toUpperCase()}`, 140, 24);
  doc.text(`Date: ${invoiceDate.toLocaleDateString()}`, 140, 30);

  doc.setDrawColor(220, 220, 220);
  doc.line(20, 40, 190, 40);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Bill To:', 20, 52);

  doc.setFont('helvetica', 'normal');
  doc.text(vendor.businessName || 'N/A', 20, 60);
  doc.text(vendor.ownerFullName || 'N/A', 20, 66);
  doc.text(vendor.email || 'N/A', 20, 72);
  doc.text(vendor.phone || 'N/A', 20, 78);

  const addressLine = [vendor.street, vendor.city, vendor.state, vendor.postalCode]
    .filter(Boolean)
    .join(', ');
  if (addressLine) {
    doc.text(addressLine, 20, 84);
  }

  const tableTop = 102;
  doc.setFillColor(245, 245, 245);
  doc.rect(20, tableTop, 170, 10, 'F');

  doc.setFont('helvetica', 'bold');
  doc.text('Description', 24, tableTop + 7);
  doc.text('Amount', 160, tableTop + 7);

  doc.setFont('helvetica', 'normal');
  doc.rect(20, tableTop + 10, 170, 22);
  doc.text(`Vendor Registration Fee (${vendor.businessType || 'vendor'})`, 24, tableTop + 20);
  doc.text(formatCurrency(totalFee), 160, tableTop + 20);

  doc.setFont('helvetica', 'bold');
  doc.text('Amount Due:', 130, tableTop + 40);
  doc.text(formatCurrency(amountDue), 160, tableTop + 40);

  if (vendor.isPaid) {
    doc.setTextColor(22, 163, 74);
    doc.text('Status: PAID', 20, tableTop + 52);
    doc.setTextColor(0, 0, 0);
  } else {
    doc.setTextColor(220, 38, 38);
    doc.text('Status: PAYMENT DUE', 20, tableTop + 52);
    doc.setTextColor(0, 0, 0);
  }

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.text('Thank you for supporting the West Virginia Peach Festival.', 20, 274);

  const safeName = (vendor.businessName || 'vendor')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  doc.save(`wv-peach-festival-invoice-${safeName || vendor.id}.pdf`);
};
