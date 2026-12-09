import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { formatCurrency, formatDate, generateUpiUri } from './formatters';

export const generateInvoicePDF = async (invoice) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  let currentY = margin;

  // Primary palette (Navy & Slate fintech theme)
  const primaryColor = [15, 23, 42]; // slate-900
  const secondaryColor = [71, 85, 105]; // slate-600
  const lightBg = [248, 250, 252]; // slate-50
  const borderColor = [226, 232, 240]; // slate-200
  const accentEmerald = [5, 150, 105]; // emerald-600

  // 1. Top Decorative Bar
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 5, 'F');

  currentY += 4;

  // 2. Company Brand & Document Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.text('PayTrack', margin, currentY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...secondaryColor);
  doc.text('Smart Invoicing & UPI Financial Solutions', margin, currentY + 13);
  doc.text('GSTIN: 29AAACP9921M1Z5 | Support: finance@paytrack.in', margin, currentY + 17);

  // Invoice Title & Status
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...primaryColor);
  doc.text('TAX INVOICE', pageWidth - margin, currentY + 8, { align: 'right' });

  // Status Badge in PDF
  const statusColor = invoice.status === 'Paid'
    ? [5, 150, 105]
    : invoice.status === 'Partially Paid'
      ? [217, 119, 6]
      : [225, 29, 72];
  
  doc.setFillColor(...statusColor);
  doc.roundedRect(pageWidth - margin - 32, currentY + 11, 32, 6.5, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text((invoice.status || 'UNPAID').toUpperCase(), pageWidth - margin - 16, currentY + 15.5, { align: 'center' });

  currentY += 25;

  // Divider line
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.5);
  doc.line(margin, currentY, pageWidth - margin, currentY);

  currentY += 8;

  // 3. Invoice Metadata & Bill To Boxes
  const boxWidth = (pageWidth - (margin * 2) - 8) / 2;
  const boxHeight = 44;

  // Left Box: Billed To (Client Info)
  doc.setFillColor(...lightBg);
  doc.roundedRect(margin, currentY, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(...borderColor);
  doc.roundedRect(margin, currentY, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...secondaryColor);
  doc.text('BILLED TO', margin + 6, currentY + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...primaryColor);
  doc.text(invoice.client_name || 'Valued Client', margin + 6, currentY + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...secondaryColor);
  doc.text(invoice.client_email || '—', margin + 6, currentY + 18);
  if (invoice.client_phone) {
    doc.text(invoice.client_phone, margin + 6, currentY + 22.5);
  }
  if (invoice.client_gstin) {
    doc.text(`GSTIN: ${invoice.client_gstin}`, margin + 6, currentY + 27);
  }
  if (invoice.client_address) {
    const splitAddr = doc.splitTextToSize(invoice.client_address, boxWidth - 12);
    doc.text(splitAddr.slice(0, 2), margin + 6, currentY + (invoice.client_gstin ? 31.5 : 27));
  }

  // Right Box: Invoice Summary
  const rightBoxX = margin + boxWidth + 8;
  doc.setFillColor(...lightBg);
  doc.roundedRect(rightBoxX, currentY, boxWidth, boxHeight, 2, 2, 'F');
  doc.roundedRect(rightBoxX, currentY, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...secondaryColor);
  doc.text('INVOICE DETAILS', rightBoxX + 6, currentY + 7);

  const drawDetailRow = (label, value, y) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...secondaryColor);
    doc.text(label, rightBoxX + 6, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text(value, rightBoxX + boxWidth - 6, y, { align: 'right' });
  };

  drawDetailRow('Invoice Number', invoice.invoice_number, currentY + 14);
  drawDetailRow('Issue Date', formatDate(invoice.issue_date), currentY + 20);
  drawDetailRow('Due Date', formatDate(invoice.due_date), currentY + 26);
  drawDetailRow('UPI Payment VPA', invoice.upi_id || 'paytrack.business@okhdfcbank', currentY + 32);
  drawDetailRow('Payment Term', 'Net 15 Days', currentY + 38);

  currentY += boxHeight + 8;

  // 4. Line Items Table
  const tableRows = (invoice.items || []).map((item, index) => [
    index + 1,
    item.description,
    item.quantity.toString(),
    formatCurrency(item.unit_price),
    formatCurrency(item.amount || (item.quantity * item.unit_price))
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Description', 'Qty', 'Unit Price', 'Amount']],
    body: tableRows,
    theme: 'plain',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [51, 65, 85],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
    styles: {
      fontSize: 8.5,
      textColor: [15, 23, 42],
      cellPadding: 4,
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    margin: { left: margin, right: margin },
  });

  currentY = doc.lastAutoTable.finalY + 8;

  // 5. Totals & Tax Calculation Section (Right-aligned)
  const totalsWidth = 75;
  const totalsX = pageWidth - margin - totalsWidth;

  const drawTotalLine = (label, value, isBold = false, isHighlight = false) => {
    if (isHighlight) {
      doc.setFillColor(241, 245, 249);
      doc.rect(totalsX - 3, currentY - 4, totalsWidth + 3, 7.5, 'F');
    }
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(isBold ? 9.5 : 8.5);
    doc.setTextColor(isHighlight ? 15 : 71, isHighlight ? 23 : 85, isHighlight ? 42 : 105);
    doc.text(label, totalsX, currentY);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text(value, pageWidth - margin, currentY, { align: 'right' });
    currentY += 6.5;
  };

  drawTotalLine('Subtotal', formatCurrency(invoice.subtotal));
  if (invoice.discount > 0) {
    drawTotalLine('Discount', `- ${formatCurrency(invoice.discount)}`);
  }
  drawTotalLine(`GST (${invoice.gst_rate || 18}%)`, formatCurrency(invoice.gst_amount));
  
  doc.setDrawColor(...borderColor);
  doc.line(totalsX, currentY - 1, pageWidth - margin, currentY - 1);
  currentY += 2;

  drawTotalLine('Total Amount', formatCurrency(invoice.total_amount), true, true);
  drawTotalLine('Paid Amount', formatCurrency(invoice.paid_amount));
  
  // Outstanding Balance
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...(invoice.balance_due > 0 ? [225, 29, 72] : accentEmerald));
  doc.text('Balance Due', totalsX, currentY);
  doc.text(formatCurrency(invoice.balance_due), pageWidth - margin, currentY, { align: 'right' });

  // 6. UPI QR Code & Instructions (Left Side opposite totals)
  try {
    const upiUri = generateUpiUri({
      payeeVpa: invoice.upi_id || 'paytrack.business@okhdfcbank',
      payeeName: 'PayTrack Invoicing',
      amount: invoice.balance_due > 0 ? invoice.balance_due : invoice.total_amount,
      transactionNote: `Payment for ${invoice.invoice_number}`,
      transactionRef: invoice.invoice_number
    });

    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      margin: 1,
      width: 120,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    const qrBoxY = doc.lastAutoTable.finalY + 6;
    doc.setFillColor(...lightBg);
    doc.roundedRect(margin, qrBoxY, 82, 38, 2, 2, 'F');
    doc.roundedRect(margin, qrBoxY, 82, 38, 2, 2, 'S');

    // Embed QR code image
    doc.addImage(qrDataUrl, 'PNG', margin + 3, qrBoxY + 3, 32, 32);

    // QR Explanatory text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...primaryColor);
    doc.text('Scan & Pay via UPI', margin + 38, qrBoxY + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...secondaryColor);
    doc.text('Works with BHIM, Google Pay,', margin + 38, qrBoxY + 13);
    doc.text('PhonePe, Paytm & any UPI app.', margin + 38, qrBoxY + 17);
    doc.text(`VPA: ${invoice.upi_id || 'paytrack.business@okhdfcbank'}`, margin + 38, qrBoxY + 23);
    doc.text(`Amount: ${formatCurrency(invoice.balance_due > 0 ? invoice.balance_due : invoice.total_amount)}`, margin + 38, qrBoxY + 28);
  } catch (err) {
    console.warn('Could not render UPI QR in PDF:', err);
  }

  // 7. Footer & Signature
  const footerY = pageHeight - 20;
  doc.setDrawColor(...borderColor);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...secondaryColor);
  doc.text('Thank you for your business! This is a computer-generated invoice and requires no physical signature.', margin, footerY);
  doc.text(`Generated via PayTrack Fintech on ${new Date().toLocaleDateString('en-IN')}`, margin, footerY + 4);

  // Save the PDF
  doc.save(`${invoice.invoice_number || 'invoice'}_PayTrack.pdf`);
};
