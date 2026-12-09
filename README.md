# PayTrack — Smart Invoice & UPI Payment Management System

> Enterprise-grade Indian Fintech web application for automated invoicing, real-time GST tax calculations, and interactive Mock UPI payment simulation with instant invoice reconciliation.

---

## 🌟 Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS, Recharts, Lucide Icons, jsPDF & jsPDF-Autotable, QRCode
- **Backend:** Node.js, Express 4, RESTful APIs, CORS, Morgan
- **Database:** Supabase PostgreSQL (with automatic persistent local JSON fallback for zero-friction local development)

---

## 🚀 Key Features

### 1. Financial Dashboard
- **Revenue Overview:** Total gross invoiced, settled revenue, and outstanding client balances.
- **Collection Efficiency:** Real-time collection rate percentage and status counts (Paid, Unpaid, Partially Paid, Overdue).
- **Interactive Visualizations:**
  - Monthly Invoiced vs. Collected velocity chart (Bar & Area charts)
  - Real-time recent transaction feeds with status badges
  - Quick action shortcuts to create invoices or trigger mock UPI payments

### 2. GST-Compliant Invoice Management
- **Full Lifecycle CRUD:** Create, view, edit, and delete invoices.
- **Customer Directory:** Client company name, billing address, contact email, phone, and GSTIN/Tax ID.
- **Dynamic Multi-Item Billing:** Unlimited line items with auto-computed amounts, quantity, and unit rates.
- **Automated Tax Computations:**
  - Subtotal calculations
  - Selectable GST slabs (0%, 5%, 12%, 18%, 28%)
  - Custom cash discounts (₹)
  - Taxable value, CGST (50%), SGST (50%), and final gross invoice total
- **Dynamic Status Progression:** `Unpaid` ➔ `Partially Paid` ➔ `Paid` based on payment settlement.
- **Slide-Over Detail Drawer:** Shows complete invoice breakdown, payment progress bars, and linked UPI transaction audit trails.

### 3. Realistic Mock UPI Simulator
- **NPCI & Indian Banking Experience:** Emulates Indian UPI apps (Google Pay, PhonePe, Paytm, BHIM, CRED).
- **Dynamic UPI QR Codes:** Generates scannable NPCI-compliant UPI payment QR codes (`upi://pay?pa=...`).
- **Full & Partial Payment Settlement:** Allows paying full balance or entering partial payment amounts.
- **Transaction Identifiers:** Generates realistic Indian bank UTR numbers (12-digit standard) and unique Transaction IDs (`TXN_YYYYMMDD_XXXXX`).
- **Simulate Success & Failure Scenarios:**
  - Instant successful settlement
  - Controlled failure simulation (Insufficient funds, Bank server timeout, Incorrect MPIN, NPCI error codes)
- **Instant Automatic Reconciliation:** Successful payments instantly deduct from invoice `balance_due`, increase `paid_amount`, and update invoice status.

### 4. Professional PDF Invoice Export
- Vector-crisp, enterprise-grade PDF layout designed with `jsPDF` and `jspdf-autotable`.
- Includes corporate header, tax invoice credentials, client billing addresses, itemized breakdown table, tax summary, terms & conditions, and scannable UPI QR code.

### 5. Supabase PostgreSQL Integration
- Full PostgreSQL schema provided in `server/src/db/schema.sql`.
- Pre-configured Supabase client (`server/src/config/db.js`).
- **Graceful Fallback:** Operates with persistent local storage out-of-the-box if Supabase credentials are not yet supplied, and automatically switches to Supabase when `.env` is configured.

---

## 💻 Quick Start Guide

### 1. Install Dependencies
```bash
# In root directory
npm run install:all
```

### 2. Start Both Server and Client
```bash
npm run dev
```

Or run them individually:
```bash
# Terminal 1: Backend API (runs on http://localhost:5001)
cd server
npm run dev

# Terminal 2: Frontend Client (runs on http://localhost:5173)
cd client
npm run dev
```

Access the web application at: **`http://localhost:5173`**

---

## 🗄️ Supabase PostgreSQL Setup (Optional)

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy the contents of `server/src/db/schema.sql` and run it.
4. Add your Supabase credentials into `server/.env`:
```env
PORT=5001
NODE_ENV=development
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_KEY=your-supabase-anon-or-service-role-key
```
5. Restart the server. PayTrack will immediately connect and persist all data directly to your Supabase PostgreSQL database.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health & Supabase connection status |
| `GET` | `/api/dashboard` | Dashboard metrics, monthly trends, recent transactions |
| `GET` | `/api/invoices` | List invoices with optional `?status=` and `?search=` |
| `GET` | `/api/invoices/:id` | Get single invoice with items and linked transactions |
| `POST` | `/api/invoices` | Create new invoice with auto-calculations |
| `PUT` | `/api/invoices/:id` | Update invoice details or line items |
| `DELETE` | `/api/invoices/:id` | Delete invoice |
| `GET` | `/api/payments/transactions` | List UPI audit logs with optional `?invoice_id=` |
| `POST` | `/api/payments/simulate` | Process mock UPI payment and reconcile invoice |
