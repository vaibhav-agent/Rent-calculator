<div align="center">
  
# RentCalc — Smart Rent & Bill Manager

A premium, locally-running web application designed for property owners to seamlessly track renters, calculate monthly utility bills, and manage rent payments. RentCalc works completely offline in your browser, keeping all your data secure, while offering the look and feel of a native app.

</div>

<br />

## ----Key Features----

- ** Property & Renter Management:** Easily assign renters to properties (Houses, Floors, Shops), track advance payments, and log precise move-in dates.
- ** Smart Utility Billing:** Automatically calculate electricity bills based on previous and current meter readings alongside fixed water charges.
- ** Payment Tracking:** Keep a running ledger of partial or full payments, and automatically track outstanding balances.
- ** WhatsApp Integration & PDF Bills:** Share formatted rent bills directly to renters via WhatsApp or export them as clean, print-friendly PDFs.
- ** Excel Ledger Export:** Generate comprehensive Excel reports with complete payment histories and automated `SUM()` formulas.
- ** Move-Out Workflow:** Handle end-of-tenancy settlements flawlessly—automatically calculate advance deductions or refunds and archive renter records.
- ** Local Backup & Restore:** Export all your data safely to a `.json` file and restore it seamlessly across devices.
- ** PWA & Mobile Ready:** Install it as a Progressive Web App (PWA) on your phone. Features intuitive mobile swipe gestures (swipe left to share, right to pay) and a collapsible sidebar.

##  How to Run (No Installation Required)---

Since RentCalc is a client-side application using `localStorage`, there is no complex backend setup required!

**Option 1: Quick Run**
Simply double-click the `index.html` file to open it in your web browser. 

**Option 2: Host for Free (Recommended)**
You can host this project on the web for free so you can access it on your phone:
1. Go to [Netlify Drop](https://app.netlify.com/drop).
2. Drag and drop the `Rent calculator` folder.
3. Open the generated link on your phone and click **"Add to Home Screen"** to install it as an app!

## Tech Stack---

- **HTML5 & CSS3:** Modern Glassmorphism UI, CSS Variables, and Flexbox/Grid layouts.
- **Vanilla JavaScript:** Zero framework dependencies for blazing-fast performance.
- **SheetJS (xlsx):** For generating detailed Excel ledgers.
- **jsPDF & jsPDF-AutoTable:** For creating perfectly formatted PDF bills.

## Privacy & Data---

All data is stored purely in your browser's `localStorage`. No data is ever sent to an external server. Be sure to use the **Backup Data** button regularly to keep your records safe!
