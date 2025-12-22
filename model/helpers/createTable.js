import sqlite3 from "sqlite3";
import { execute } from "./db.js";

export const main = async () => {
  const db = new sqlite3.Database("orders.db");

  try {
    // Couriers tablosu
    await execute(
      db,
      `CREATE TABLE IF NOT EXISTS couriers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL
      );`
    );

    // Orders tablosu
    await execute(
      db,
      `CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY,
        address TEXT,
        payment TEXT,
        delivery_time TEXT,
        status TEXT,
        brand TEXT,
        shelf_start TEXT
      );`
    );

    // Order Items tablosu (siparişe ait ürünleri tutar)
    await execute(
      db,
      `CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY,
        order_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );`
    );

    // Baskets tablosu
    await execute(
      db,
      `CREATE TABLE IF NOT EXISTS baskets (
        id INTEGER PRIMARY KEY,
        courier_id INTEGER,
        status TEXT,
        on_the_way_start TEXT,
        FOREIGN KEY (courier_id) REFERENCES couriers(id)
      );`
    );

    // Basket & Orders ilişkisi
    await execute(
      db,
      `CREATE TABLE IF NOT EXISTS baskets_orders (
        basket_id INTEGER,
        order_id INTEGER,
        PRIMARY KEY (basket_id, order_id),
        FOREIGN KEY (basket_id) REFERENCES baskets(id),
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );`
    );

    console.log("Database tables created successfully!");
  } catch (error) {
    console.log("Error setting up tables:", error);
  } finally {
    db.close();
  }
};

export const createDispatchBatchTables = async () => {
  const db = new sqlite3.Database("orders.db");

  try {
    // Dispatch batches (tek bir aktif DRAFT batch mantığı için status tutulur)
    await execute(
      db,
      `
      CREATE TABLE IF NOT EXISTS dispatch_batches (
        id INTEGER PRIMARY KEY,
        courier_id INTEGER,
        status TEXT NOT NULL,
        created_at DATETIME NOT NULL,
        FOREIGN KEY (courier_id) REFERENCES couriers(id)
      );
      `
    );

    // Dispatch batch ↔ orders ilişkisi
    // ⚠️ EN KRİTİK KISIM BURASI
    // Aynı order aynı batch'e ikinci kez EKLENEMEZ
    await execute(
      db,
      `
      CREATE TABLE IF NOT EXISTS dispatch_batch_orders (
        batch_id INTEGER NOT NULL,
        order_id INTEGER NOT NULL,
        PRIMARY KEY (batch_id, order_id),
        FOREIGN KEY (batch_id) REFERENCES dispatch_batches(id),
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );
      `
    );

    console.log("Dispatch batch tables created successfully!");
  } catch (error) {
    console.error("Error creating dispatch batch tables:", error);
  } finally {
    db.close();
  }
};
