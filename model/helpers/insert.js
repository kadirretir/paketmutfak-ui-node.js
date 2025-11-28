import sqlite3 from "sqlite3";
import { execute } from "./db.js"; // senin execute helper'ın

export const main = async () => {
  const db = new sqlite3.Database("orders.db");

  try {
    // --- Couriers ---
    await execute(db, `INSERT OR IGNORE INTO couriers(id, name) VALUES(?, ?)`, [
      1,
      "Cemrehan Çavdar",
    ]);
    await execute(db, `INSERT OR IGNORE INTO couriers(id, name) VALUES(?, ?)`, [
      2,
      "Yasin Beyazlı",
    ]);
    await execute(db, `INSERT OR IGNORE INTO couriers(id, name) VALUES(?, ?)`, [
      3,
      "Duhan Günsel",
    ]);

    // --- Orders ---
    await execute(
      db,
      `INSERT OR IGNORE INTO orders(id, address, payment, delivery_time, status, brand, shelf_start) VALUES(?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        "Sahte Sokak, No: 123 Daire: 4 Kadıköy, İstanbul,",
        "Credit Card",
        "2025-10-15T16:25:00.000Z",
        "ON_THE_WAY",
        "Şerifali Köfte",
        null,
      ]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO orders(id, address, payment, delivery_time, status, brand, shelf_start) VALUES(?, ?, ?, ?, ?, ?, ?)`,
      [
        2,
        "Bağdat Caddesi, Bağdat Sokak, No: 1, Daire: 1, Kadıköy, İstanbul",
        "Cash",
        "2025-10-15T16:00:00.000Z",
        "COMPLETED",
        "Soul Bowl",
        null,
      ]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO orders(id, address, payment, delivery_time, status, brand, shelf_start) VALUES(?, ?, ?, ?, ?, ?, ?)`,
      [
        3,
        "Bağdat Caddesi, Bağdat Sokak, No: 1, Daire: 1, Ataşehir, İstanbul",
        "Cash",
        "2025-10-15T16:00:00.000Z",
        "ON_THE_SHELF",
        "Birader Burger",
        "2025-10-18T14:25:00.000Z",
      ]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO orders(id, address, payment, delivery_time, status, brand, shelf_start) VALUES(?, ?, ?, ?, ?, ?, ?)`,
      [
        4,
        "Bağdat Caddesi, Bağdat Sokak, No: 1, Daire: 1, Kadıköy, İstanbul",
        "Cash",
        "2025-10-17T12:00:00.000Z",
        "ON_THE_SHELF",
        "Birader Burger",
        "2025-10-18T13:25:00.000Z",
      ]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO orders(id, address, payment, delivery_time, status, brand, shelf_start) VALUES(?, ?, ?, ?, ?, ?, ?)`,
      [
        5,
        "Başka bir Sok, No: 456 Bina: 7 Daire: 8 Bina Adı: Uzun Apartmanı, Kadıköy, İstanbul",
        "Credit Card",
        "2025-10-18T14:15:00.000Z",
        "PREPARING",
        "Şerifin Izgarası",
        null,
      ]
    );

    // --- Order Items ---
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [1, 1, "Şerifali Köfte"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [2, 1, "Mercimek Çorbası"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [3, 2, "Adana Kebap"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [4, 2, "Baklava"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [5, 5, "Tavuklu Salata"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [6, 5, "Ayran"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [7, 3, "Adana Kebap"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [8, 3, "Baklava"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [9, 4, "Adana Kebap"]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO order_items(id, order_id, name) VALUES(?, ?, ?)`,
      [10, 4, "Baklava"]
    );

    // --- Baskets ---
    await execute(
      db,
      `INSERT OR IGNORE INTO baskets(id, courier_id, status, on_the_way_start) VALUES(?, ?, ?, ?)`,
      [1, 1, "ON_THE_WAY", "2025-10-18T15:00:00.000Z"]
    );

    // --- Basket Orders ---
    await execute(
      db,
      `INSERT OR IGNORE INTO baskets_orders(basket_id, order_id) VALUES(?, ?)`,
      [1, 1]
    );
    await execute(
      db,
      `INSERT OR IGNORE INTO baskets_orders(basket_id, order_id) VALUES(?, ?)`,
      [1, 2]
    );

    console.log("Tüm veriler başarıyla eklendi!");
  } catch (err) {
    console.log("Hata:", err);
  } finally {
    db.close();
  }
};

main();
