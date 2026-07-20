<div align="center">
  
# 🏠 RentCalc — Smart Rent & Bill Manager

*A powerful, private, and fully offline rent management system built to make the lives of property owners easier.*

[![PWA Ready](https://img.shields.io/badge/PWA-Ready-success?style=for-the-badge&logo=pwa)](https://app.netlify.com/drop)
[![No Database](https://img.shields.io/badge/Database-None%20(Local%20Storage)-blue?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
[![Offline First](https://img.shields.io/badge/Offline-First-orange?style=for-the-badge)](/)

</div>

<br />

## 📖 What is RentCalc?
RentCalc is a web application designed specifically for property owners and landlords. If you rent out houses, floors, or shops and struggle with tracking monthly rent, calculating electricity units, remembering advance payments, or sharing rent slips, **this tool is for you.**

Instead of relying on messy notebooks, complex Excel sheets, or expensive subscription software, RentCalc provides a beautiful, modern interface to manage everything. The best part? **It works entirely on your device without needing an internet connection.** Your data is yours alone.

---

## 🚀 How to Get Started (No Installation Required)

Because RentCalc is a client-side application, you don't need to install any software, set up servers, or create an account. 

### Method 1: The Easiest Way (Double-Click)
1. Download the code folder to your computer.
2. Double-click the `index.html` file. 
3. It will open in your web browser (Chrome, Edge, Safari, etc.) and you can start using it immediately!

### Method 2: Use it on your Mobile Phone (Recommended)
You can easily host this app for free so it works like a native app on your phone:
1. Go to [Netlify Drop](https://app.netlify.com/drop) on your computer.
2. Drag and drop the `Rent calculator` folder onto the webpage.
3. Open the generated link on your phone.
4. **Install it:** Tap the "Share" icon (iPhone) or the three-dot menu (Android) and select **"Add to Home Screen"**. Now it looks and works just like a native app downloaded from the App Store!

---

## 🛠️ Step-by-Step Guide: How to Use It

Using RentCalc is designed to be intuitive and straightforward:

1. **Set Up Your Profile:** Go to the **Owner Profile** tab and add your name, contact details, and terms & conditions. These will appear on the bills you generate.
2. **Add Properties:** Go to the **Properties** tab and add your rental units. You can specify if it's a House, Floor, or Shop. Set the fixed monthly rent and the per-unit rate for electricity.
3. **Add Renters:** Go to the **Renters** tab and assign a renter to a property. You can log their move-in date, Aadhar details, security advance, and the initial meter reading.
4. **Generate Monthly Bills:** Go to the **Billing** tab, select a renter, and enter their *Current Meter Reading*. RentCalc will automatically calculate the units consumed, add the fixed rent, include water charges, and generate a bill.
5. **Share the Bill:** From the bills list, you can click **💬 WhatsApp** to instantly send a formatted text bill to the renter, or click **📄 PDF** to generate a clean, professional PDF invoice. 
6. **Track Payments:** Did they only pay half the rent? No problem. Click **💳 Pay** to record partial payments. RentCalc will remember the outstanding balance and carry it forward.
7. **End of Tenancy:** When a renter leaves, click **End Tenancy**. The app will calculate their final dues, offset it against their security advance, tell you exactly how much to refund, and safely archive their records!

---

## 👨‍💻 For the Technical Folks

If you are a developer looking at this project, here is why you will love it:

- **Zero Backend Architecture:** The entire application state is serialized and managed via HTML5 `localStorage`. This guarantees zero latency and 100% data privacy for the user.
- **Progressive Web App (PWA):** Equipped with a `manifest.json` and a Service Worker (`sw.js`), ensuring caching of all assets (including CDNs) for true offline-first functionality and native installation capabilities.
- **Vanilla Excellence:** Built completely with Vanilla JavaScript, HTML5, and CSS3. No React, no Vue, no build steps (`npm run build`). It's a testament to what modern browsers are capable of out-of-the-box.
- **Advanced Exporting:** 
  - Integrates **SheetJS** to build comprehensive, multi-sheet `.xlsx` files with complex data mapping, auto-sizing columns, and native Excel `SUM()` formulas injected directly into the output.
  - Integrates **jsPDF** for client-side rendering of professional invoices, bypassing the need for a server-side puppeteer/PDF rendering engine.
- **Modern UI/UX:** Features a premium dark-mode glassmorphic aesthetic using CSS variables. Includes advanced UX paradigms like mobile touch-swipe gestures (swipe left/right on rows to trigger actions) utilizing native `touchstart/touchmove/touchend` events.
- **Data Portability:** Complete state import/export functionality via JSON Blob generation, allowing users to backup their `localStorage` state to a `.json` file and restore it across different devices.

---

## 🔒 Data Privacy & Safety

**Your data never leaves your device.** RentCalc does not have a database in the cloud. It does not track you. Everything you type is saved locally inside your browser. 

*💡 Tip: Because data is saved in your browser, if you clear your browser history/cache, you might lose your data! Please use the **"Backup Data"** button in the sidebar regularly to save a backup file to your computer.*
