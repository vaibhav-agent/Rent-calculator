const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('index.html', 'utf-8');
const js = fs.readFileSync('app.js', 'utf-8');

const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/#dashboard" });
const window = dom.window;
const document = window.document;

// Mock localStorage
let store = {};
window.localStorage = {
  getItem: (k) => store[k] || null,
  setItem: (k, v) => store[k] = v,
  clear: () => store = {},
};

window.Intl = global.Intl;

// Create script tag for app.js
const scriptEl = document.createElement("script");
scriptEl.textContent = js;
document.body.appendChild(scriptEl);

// Mocks for globals missing in jsdom
window.alert = console.log;
window.confirm = () => true;

// Wait for DOMContentLoaded logic in app.js
setTimeout(() => {
  console.log("State Initial:", window.getState());
  
  // 1. Save Owner Profile
  const ownerForm = {
    name: { value: "Test Owner" },
    mobile: { value: "9876543210" },
    email: { value: "owner@test.com" }
  };
  window.saveOwnerProfile(ownerForm);
  console.log("Owner Saved:", window.getState().ownerProfile);

  // 2. Save Property
  const propForm = {
    name: { value: "Test House" },
    type: { value: "house" },
    address: { value: "123 Test St" },
    placeRent: { value: "5000" },
    electricityRate: { value: "8" },
    termsAndConditions: { value: "Test terms" }
  };
  window.saveProperty(propForm);
  console.log("Property Added:", window.getState().properties[0].name);

  const propertyId = window.getState().properties[0].id;

  // 3. Add Renter
  const renterForm = {
    propertyId: { value: propertyId },
    name: { value: "Rahul Sharma" },
    mobile: { value: "9876543210" },
    aadhar: { value: "123412341234" },
    permanentAddress: { value: "Delhi" },
    rentStartMonth: { value: "2026-01" },
    advancePaid: { value: "10000" },
    startingMeterReading: { value: "4500" }
  };
  window.saveRenter(renterForm);
  console.log("Renter Added:", window.getState().properties[0].currentRenter.name);

  // 4. Generate Bill
  const billForm = {
    currentReading: { value: "4600" }, // 100 units
    waterCharge: { value: "200" },
    rentPaid: { value: "5000" },
    receivedDate: { value: "2026-02-05" }
  };
  window.finalizeBill(propertyId, billForm);
  
  const bills = window.getState().properties[0].bills;
  console.log("Bill Generated:", bills[0]);

  // Total should be: 5000 (rent) + (100 * 8 = 800 elec) + 200 (water) = 6000
  // Rent paid: 5000
  // Balance: 1000
  console.log("Expected Balance 1000, Actual Balance:", bills[0].balanceAmount);

}, 500);
