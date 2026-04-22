// firebase/config.js
// Uses Firebase Realtime Database — matches your existing setup

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js";
import { get, getDatabase, onValue, push, ref, remove, update } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-database.js";

// Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyDlbT_ebLAuKeMZ5KLESE6Dn2fxMx3vtaQ",
    authDomain: "mobile-programming-f5543.firebaseapp.com",
    projectId: "mobile-programming-f5543",
    storageBucket: "mobile-programming-f5543.firebasestorage.app",
    messagingSenderId: "1050752095653",
    appId: "1:1050752095653:web:f620f89c4bf4a35c19c44c"
  };

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

// ── TRANSACTIONS ──────────────────────────────────────────────

// Add a new transaction
export function addTransaction(data) {
  const txnRef = ref(db, 'transactions');
  return push(txnRef, { ...data, createdAt: Date.now() });
}

// Listen to all transactions in real time
export function listenTransactions(callback) {
  const txnRef = ref(db, 'transactions');
  return onValue(txnRef, (snap) => {
    const raw = snap.val() || {};
    // Convert object to array, newest first
    const list = Object.entries(raw)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => b.createdAt - a.createdAt);
    callback(list);
  });
}

// Delete a transaction
export function deleteTransaction(id) {
  return remove(ref(db, `transactions/${id}`));
}

// ── PRODUCTS ──────────────────────────────────────────────────

// Add a new product
export function addProduct(data) {
  const prodRef = ref(db, 'products');
  return push(prodRef, { ...data, createdAt: Date.now() });
}

// Listen to all products in real time
export function listenProducts(callback) {
  const prodRef = ref(db, 'products');
  return onValue(prodRef, (snap) => {
    const raw = snap.val() || {};
    const list = Object.entries(raw).map(([id, val]) => ({ id, ...val }));
    callback(list);
  });
}

// Update a product (e.g. change stock)
export function updateProduct(id, data) {
  return update(ref(db, `products/${id}`), data);
}

// Delete a product
export function deleteProduct(id) {
  return remove(ref(db, `products/${id}`));
}

// ── PARTIES ───────────────────────────────────────────────────

// Add a new party (customer or supplier)
export function addParty(data) {
  const partyRef = ref(db, 'parties');
  return push(partyRef, { ...data, createdAt: Date.now() });
}

// Listen to all parties in real time
export function listenParties(callback) {
  const partyRef = ref(db, 'parties');
  return onValue(partyRef, (snap) => {
    const raw = snap.val() || {};
    const list = Object.entries(raw).map(([id, val]) => ({ id, ...val }));
    callback(list);
  });
}

// Get a single party once
export function getPartyOnce(id, callback) {
  get(ref(db, `parties/${id}`)).then((snap) => {
    if (snap.exists()) callback({ id, ...snap.val() });
    else callback(null);
  });
}

// Update party
export function updateParty(id, data) {
  return update(ref(db, `parties/${id}`), data);
}
