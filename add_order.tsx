// services/db.ts
import * as SQLite from 'expo-sqlite';

/* =====================================================
   DATABASE
===================================================== */
const db = SQLite.openDatabaseSync('thangam.db');

/* =====================================================
   TYPES
===================================================== */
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
}

/* =====================================================
   INIT
===================================================== */
export const initDB = (): void => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS villages (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT,
      village_id INTEGER,
      village_name TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      old_amount REAL DEFAULT 0,
      new_amount REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
};

/* =====================================================
   VILLAGES
===================================================== */
export const getVillages = (): Village[] => {
  return db.getAllSync(`SELECT * FROM villages`) as Village[];
};

/* =====================================================
   CUSTOMERS
===================================================== */
export const getCustomers = (search = ''): Customer[] => {
  return db.getAllSync(
    `
    SELECT 
      id,
      name,
      mobile,
      village_id AS villageId,
      village_name AS villageName
    FROM customers
    WHERE name LIKE ?
    ORDER BY name ASC
  `,
    [`%${search}%`]
  ) as Customer[];
};

export const getCustomerById = (id: number): Customer | null => {
  const rows = db.getAllSync(
    `
    SELECT 
      id,
      name,
      mobile,
      village_id AS villageId,
      village_name AS villageName
    FROM customers
    WHERE id = ?
  `,
    [id]
  ) as Customer[];

  return rows.length ? rows[0] : null;
};

export const checkCustomerExists = (
  name: string,
  villageId?: number
): boolean => {
  const rows = db.getAllSync(
    `
    SELECT id FROM customers
    WHERE LOWER(name) = LOWER(?)
    ${villageId ? 'AND village_id = ?' : ''}
  `,
    villageId ? [name, villageId] : [name]
  );
  return rows.length > 0;
};

export const addCustomer = (
  name: string,
  mobile: string | undefined,
  villageId: number
): number => {
  const result = db.runSync(
    `
    INSERT INTO customers (name, mobile, village_id)
    VALUES (?, ?, ?)
  `,
    [name, mobile ?? null, villageId]
  );

  return result.lastInsertRowId as number;
};

export const updateCustomer = (
  id: number,
  name: string,
  mobile: string,
  villageId: number,
  villageName: string
): void => {
  db.runSync(
    `
    UPDATE customers
    SET 
      name = ?,
      mobile = ?,
      village_id = ?,
      village_name = ?
    WHERE id = ?
  `,
    [name, mobile, villageId, villageName, id]
  );
};

export const deleteCustomer = (id: number): void => {
  db.runSync(`DELETE FROM customers WHERE id = ?`, [id]);
};

/* =====================================================
   ORDERS
===================================================== */

/**
 * 🔥 DEFAULT EXPORT (IMPORTANT)
 * This matches:
 *   import addOrder from '../../services/db'
 */
const addOrder = (
  customerId: number,
  oldAmount: number,
  newAmount: number,
  totalAmount: number,
  createdAt: string
): number => {
  const result = db.runSync(
    `
    INSERT INTO orders
      (customer_id, old_amount, new_amount, total_amount, created_at)
    VALUES (?, ?, ?, ?, ?)
  `,
    [customerId, oldAmount, newAmount, totalAmount, createdAt]
  );

  return result.lastInsertRowId as number;
};

export default addOrder;
