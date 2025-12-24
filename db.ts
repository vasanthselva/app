// services/db.ts - 🔥 FIXED TypeScript + All Functions
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('thangam.db');

// ✅ TYPE SAFE INTERFACES
interface DBRow {
  [key: string]: any;
}

export interface Customer {
  id: number;
  name: string;
  mobile?: string;
  villageId?: number | null;
  villageName?: string | null;
}

export interface Village {
  id: number;
  name: string;
}

export interface Order {
  id: number;
  customerId: number;
  oldAmount: number;
  newAmount: number;
  totalAmount: number;
  createdAt: string;
  description?: string;
}

/* =========================
   INIT DB
========================= */
export const initDB = async () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS villages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT,
      village_id INTEGER,
      village_name TEXT,
      balance REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      description TEXT,
      old_amount REAL DEFAULT 0,
      new_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers (id)
    );
  `);
};

/* =========================
   CUSTOMERS - ✅ ALL FIXED
========================= */
export const getCustomers = (search = ''): Customer[] => {
  const rows = db.getAllSync(
    `SELECT id, name, mobile, village_id as villageId, village_name as villageName FROM customers WHERE name LIKE ? ORDER BY name ASC`,
    [`%${search}%`]
  ) as Customer[];
  return rows;
};

export const getCustomerById = (id: number): Customer | null => {
  const row = db.getFirstSync(
    `SELECT id, name, mobile, village_id as villageId, village_name as villageName FROM customers WHERE id = ?`,
    [id]
  ) as Customer | null;
  return row || null;
};

export const checkCustomerExists = (name: string): boolean => {
  const rows = db.getAllSync(`SELECT id FROM customers WHERE LOWER(name) = LOWER(?)`, [name]);
  return rows.length > 0;
};

export const addCustomer = (name: string, villageId: number | null, mobile?: string): number => {
  const result = db.runSync(
    `INSERT INTO customers (name, mobile, village_id, balance) VALUES (?, ?, ?, 0)`,
    [name, mobile ?? null, villageId]
  );
  return result.lastInsertRowId as number;
};

export const updateCustomer = (
  id: number,
  name: string,
  mobile: string,
  villageId: number | null,
  villageName: string | null
): void => {
  db.runSync(
    `UPDATE customers SET name = ?, mobile = ?, village_id = ?, village_name = ? WHERE id = ?`,
    [name, mobile, villageId, villageName, id]
  );
};

// ✅ FIXED: Balance functions
export const updateCustomerBalance = (customerId: number, newBalance: number): void => {
  db.runSync(`UPDATE customers SET balance = ? WHERE id = ?`, [newBalance, customerId]);
};

export const getCustomerBalance = (customerId: number): number => {
  const row = db.getFirstSync(`SELECT balance FROM customers WHERE id = ?`, [customerId]) as DBRow;
  return row?.balance ?? 0;
};

export const deleteCustomer = (id: number): void => {
  db.runSync(`DELETE FROM customers WHERE id = ?`, [id]);
};

/* =========================
   VILLAGES
========================= */
export const getVillages = (): Village[] => {
  return db.getAllSync(`SELECT * FROM villages ORDER BY name ASC`) as Village[];
};

export const addVillage = (name: string): number => {
  const result = db.runSync(`INSERT INTO villages (name) VALUES (?)`, [name]);
  return result.lastInsertRowId as number;
};

export const deleteVillage = (id: number): void => {
  db.runSync(`DELETE FROM villages WHERE id = ?`, [id]);
};

/* =========================
   ORDERS - ✅ PERFECT FOR add_order.tsx
========================= */
export const addOrder = (customerId: number, amount: number, description: string): number => {
  const oldAmount = getCustomerBalance(customerId);
  const totalAmount = oldAmount + amount;
  const createdAt = new Date().toISOString();

  updateCustomerBalance(customerId, totalAmount);

  const result = db.runSync(
    `INSERT INTO orders (customer_id, description, old_amount, new_amount, total_amount, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [customerId, description, oldAmount, amount, totalAmount, createdAt]
  );

  return result.lastInsertRowId as number;
};

// ✅ FIXED: updateOrder
export const updateOrder = (orderId: number, amount: number, description: string): void => {
  const order = db.getFirstSync(`SELECT customer_id, old_amount FROM orders WHERE id = ?`, [orderId]) as DBRow;
  
  if (order) {
    const customerId = order.customer_id as number;
    const oldOrderAmount = order.old_amount as number;
    const oldBalance = getCustomerBalance(customerId);
    const newBalance = oldBalance - oldOrderAmount + amount;

    db.runSync(
      `UPDATE orders SET description = ?, new_amount = ?, total_amount = ? WHERE id = ?`,
      [description, amount, newBalance, orderId]
    );
    
    updateCustomerBalance(customerId, newBalance);
  }
};

export const getOrdersByCustomer = (customerId: number): Order[] => {
  return db.getAllSync(
    `SELECT id, customer_id as customerId, description, old_amount as oldAmount, new_amount as newAmount, total_amount as totalAmount, created_at as createdAt FROM orders WHERE customer_id = ? ORDER BY created_at DESC`,
    [customerId]
  ) as Order[];
};

/* =========================
   UTILITY
========================= */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
};
