import { fetchAll, fetchOne, run } from "../helpers/read-data.js";
import { execute } from "../helpers/db.js";
import sqlite3 from "sqlite3";

/**
 * Belirli status'a sahip tüm siparişleri ve itemlerini döner
 * @param {string} status - 'PREPARING', 'ON_THE_SHELF', 'ON_THE_WAY', vs.
 */
export const fetchOrdersByStatus = async (status) => {
  const db = new sqlite3.Database("orders.db");
  const sql = `
    SELECT o.id, o.brand, o.payment, o.address, o.delivery_time, o.shelf_start,
           i.name as item_name
    FROM orders o
    LEFT JOIN order_items i ON o.id = i.order_id
    WHERE o.status = ?
  `;

  try {
    const rows = await fetchAll(db, sql, [status]);
    const ordersMap = new Map();

    rows.forEach((row) => {
      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          brand: row.brand,
          payment: row.payment,
          address: row.address,
          delivery_time: row.delivery_time,
          shelf_start: row.shelf_start,
          items: [],
        });
      }
      if (row.item_name) {
        ordersMap.get(row.id).items.push({ name: row.item_name });
      }
    });

    return Array.from(ordersMap.values());
  } finally {
    db.close();
  }
};

export const fetchBasketsWithOrders = async () => {
  const db = new sqlite3.Database("orders.db");

  try {
    // 1️⃣ Tüm basketleri çek
    const baskets = await fetchAll(db, `SELECT * FROM baskets`);

    const result = [];

    for (const basket of baskets) {
      // 2️⃣ Her basket için basket_orders tablosundan order id’lerini al
      const basketOrders = await fetchAll(
        db,
        `SELECT order_id FROM baskets_orders WHERE basket_id = ?`,
        [basket.id]
      );

      const orders = [];

      for (const bo of basketOrders) {
        // 3️⃣ Her order için order ve order_items bilgilerini al
        const rows = await fetchAll(
          db,
          `
          SELECT o.id as order_id, o.brand, o.payment, o.address, o.delivery_time, o.status,
                 i.name as item_name
          FROM orders o
          LEFT JOIN order_items i ON o.id = i.order_id
          WHERE o.id = ?
        `,
          [bo.order_id]
        );

        if (rows.length === 0) continue;

        const orderMap = {
          id: rows[0].order_id,
          brand: rows[0].brand,
          payment: rows[0].payment,
          address: rows[0].address,
          delivery_time: rows[0].delivery_time,
          on_the_way_start: rows[0].on_the_way_start,
          status: rows[0].status,
          items: [],
        };

        rows.forEach((row) => {
          if (row.item_name) {
            orderMap.items.push({ name: row.item_name });
          }
        });

        orders.push(orderMap);
      }

      // 4️⃣ Kurye bilgisi için (courier_id)
      const courier = await fetchAll(
        db,
        `SELECT name FROM couriers WHERE id = ?`,
        [basket.courier_id]
      );

      result.push({
        id: basket.id,
        status: basket.status,
        on_the_way_start: basket.on_the_way_start,
        courier: courier[0]?.name || "Bilinmiyor",
        orders,
      });
    }

    return result;
  } finally {
    db.close();
  }
};

/**
 * Orders, order_items, baskets ve couriers tablosunu kullanarak arama yapar.
 * @param {string} searchQuery - Arama sorgusu
 * @returns {Promise<Array>} - Eşleşen order objeleri
 */
export const searchOrders = async (searchQuery) => {
  const db = new sqlite3.Database("orders.db");

  try {
    const sql = `
  SELECT 
    o.id AS order_id, 
    o.brand, 
    o.payment, 
    o.address, 
    o.delivery_time, 
    o.status,
    i.name AS item_name,
    b.id AS basket_id,
    c.name AS courier_name
  FROM orders o
  LEFT JOIN order_items i ON o.id = i.order_id
  LEFT JOIN baskets_orders bo ON o.id = bo.order_id
  LEFT JOIN baskets b ON bo.basket_id = b.id
  LEFT JOIN couriers c ON b.courier_id = c.id
  WHERE LOWER(o.brand) LIKE LOWER(?)
     OR LOWER(o.payment) LIKE LOWER(?)
     OR LOWER(o.address) LIKE LOWER(?)
     OR LOWER(i.name) LIKE LOWER(?)
     OR LOWER(c.name) LIKE LOWER(?)
`;
    const likeQuery = `%${searchQuery}%`;
    const rows = await fetchAll(db, sql, [
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
    ]);

    const ordersMap = new Map();

    rows.forEach((row) => {
      if (!ordersMap.has(row.order_id)) {
        ordersMap.set(row.order_id, {
          id: row.order_id,
          brand: row.brand,
          payment: row.payment,
          address: row.address,
          delivery_time: row.delivery_time,
          status: row.status,
          basket: row.basket_id
            ? { id: row.basket_id, courier_name: row.courier_name }
            : null,
          items: [],
        });
      }
      if (row.item_name) {
        ordersMap.get(row.order_id).items.push({ name: row.item_name });
      }
    });

    return Array.from(ordersMap.values());
  } finally {
    db.close();
  }
};

/**
 * Tek bir siparişi tüm itemleriyle döner
 * @param {number} orderId
 * @returns {Promise<Object | null>}
 */
export const fetchOrderById = async (orderId) => {
  const db = new sqlite3.Database("orders.db");

  try {
    // 1) Order temel bilgileri (tek satır)
    const orderRows = await fetchAll(
      db,
      `
  SELECT
    o.id,
    o.brand,
    o.payment,
    o.address,
    o.delivery_time,
    o.status
  FROM orders o
  WHERE o.id = ?
  LIMIT 1
  `,
      [orderId]
    );
    if (!orderRows || orderRows.length === 0) return null;
    const row = orderRows[0];

    const order = {
      id: row.id,
      brand: row.brand || null,
      payment: row.payment || null,
      address: row.address || null,
      delivery_time: row.delivery_time || null,
      on_the_way_start: row.on_the_way_start || null,
      shelf_start: row.shelf_start || null,
      status: row.status || null,
      items: [],
      basket: null,
    };

    // 2) Items
    const itemRows = await fetchAll(
      db,
      `
      SELECT name
      FROM order_items
      WHERE order_id = ?
      `,
      [orderId]
    );

    if (itemRows && itemRows.length > 0) {
      order.items = itemRows.map((r) => ({
        name: r.name,
      }));
    }

    // 3) Basket + courier
    const basketRows = await fetchAll(
      db,
      `
      SELECT b.id AS basket_id, c.name AS courier_name
      FROM baskets_orders bo
      JOIN baskets b ON bo.basket_id = b.id
      LEFT JOIN couriers c ON b.courier_id = c.id
      WHERE bo.order_id = ?
      LIMIT 1
      `,
      [orderId]
    );

    if (basketRows && basketRows.length > 0) {
      order.basket = {
        id: basketRows[0].basket_id,
        courier_name: basketRows[0].courier_name || null,
      };
    }

    return order;
  } finally {
    db.close();
  }
};

export const fetchAvailableCouriers = async () => {
  const db = new sqlite3.Database("orders.db");

  const sql = `
    SELECT c.id, c.name
    FROM couriers c
    WHERE c.id NOT IN (SELECT courier_id FROM baskets WHERE courier_id IS NOT NULL)
  `;

  try {
    const rows = await fetchAll(db, sql);
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
    }));
  } finally {
    db.close();
  }
};

/**
 * orderIds + courierId alır,
 * - yeni basket oluşturur (courier_id, status='ON_THE_WAY', on_the_way_start)
 * - orders.status = 'ON_THE_WAY' olarak günceller (orders tablosunda sadece status alanı değişir)
 * - baskets_orders tablosuna kayıt ekler
 * - güncel order'ları döner (orders tablosundaki gerçek alanlarla)
 *
 * @param {number[]} orderIds
 * @param {number} courierId
 * @returns {Promise<Object>}
 */
export const assignOrdersToCourier = async (courierId) => {
  if (!courierId) {
    throw new Error("courierId gerekli.");
  }

  const db = new sqlite3.Database("orders.db");

  try {
    await fetchAll(db, "BEGIN TRANSACTION");

    // 1️⃣ Aktif dispatch batch'i bul
    const batchRows = await fetchAll(
      db,
      `SELECT id FROM dispatch_batches LIMIT 1`
    );

    const batchId = batchRows[0]?.id;
    if (!batchId) {
      throw new Error("Aktif dispatch batch bulunamadı.");
    }

    // 2️⃣ Batch içindeki order'ları al
    const orderRows = await fetchAll(
      db,
      `
      SELECT order_id
      FROM dispatch_batch_orders
      WHERE batch_id = ?
      `,
      [batchId]
    );

    if (orderRows.length === 0) {
      throw new Error("Sepette hiç sipariş yok.");
    }

    const orderIds = orderRows.map((r) => r.order_id);
    const placeholders = orderIds.map(() => "?").join(",");

    // 3️⃣ Basket oluştur
    await fetchAll(
      db,
      `
      INSERT INTO baskets (courier_id, status, on_the_way_start)
      VALUES (?, 'ON_THE_WAY', datetime('now'))
      `,
      [courierId]
    );

    const lastRow = await fetchAll(db, `SELECT last_insert_rowid() AS id`);

    const basketId = lastRow[0]?.id;
    if (!basketId) {
      throw new Error("Basket oluşturulamadı.");
    }

    // 4️⃣ Orders status güncelle
    await fetchAll(
      db,
      `
      UPDATE orders
      SET status = 'ON_THE_WAY'
      WHERE id IN (${placeholders})
      `,
      orderIds
    );

    // 5️⃣ baskets_orders ilişkisini kur
    const insertSql = `
      INSERT INTO baskets_orders (basket_id, order_id)
      VALUES (?, ?)
    `;

    for (const oid of orderIds) {
      await fetchAll(db, insertSql, [basketId, oid]);
    }

    // 6️⃣ (Opsiyonel ama önerilir) batch'i temizle
    await fetchAll(db, `DELETE FROM dispatch_batch_orders WHERE batch_id = ?`, [
      batchId,
    ]);

    await fetchAll(db, `DELETE FROM dispatch_batches WHERE id = ?`, [batchId]);

    await fetchAll(db, "COMMIT");
    // 4️⃣ Batch içeriğini temizle
    await execute(db, `DELETE FROM dispatch_batch_orders WHERE batch_id = ?`, [
      batchId,
    ]);
    await execute(db, `DELETE FROM dispatch_batches WHERE id = ?`, [batchId]);
    return {
      basketId,
      courierId,
      orderIds,
    };
  } catch (err) {
    await fetchAll(db, "ROLLBACK").catch(() => {});
    throw err;
  } finally {
    db.close();
  }
};

export const moveOrderToShelf = async (orderId) => {
  const db = new sqlite3.Database("orders.db");

  const sql = `
    UPDATE orders
    SET status = ?, shelf_start = datetime('now')
    WHERE id = ?
  `;

  try {
    await fetchAll(db, sql, ["ON_THE_SHELF", orderId]);
  } finally {
    db.close();
  }
};

export const toggleOrderInDispatchBatch = async (orderId) => {
  const db = new sqlite3.Database("orders.db");

  try {
    // 1️⃣ Aktif batch var mı?
    let rows = await fetchAll(db, `SELECT id FROM dispatch_batches LIMIT 1`);

    let batchId;

    if (rows.length === 0) {
      await execute(
        db,
        `
        INSERT INTO dispatch_batches (created_at, status)
        VALUES (datetime('now'), 'DRAFT')
        `
      );
      const last = await fetchAll(db, `SELECT last_insert_rowid() AS id`);
      batchId = last[0].id;
    } else {
      batchId = rows[0].id;
    }

    // 2️⃣ Order batch’te var mı?
    const exists = await fetchAll(
      db,
      `
      SELECT 1 FROM dispatch_batch_orders
      WHERE batch_id = ? AND order_id = ?
      `,
      [batchId, orderId]
    );

    if (exists.length > 0) {
      // VARSA → ÇIKAR
      await execute(
        db,
        `
        DELETE FROM dispatch_batch_orders
        WHERE batch_id = ? AND order_id = ?
        `,
        [batchId, orderId]
      );
    } else {
      // YOKSA → EKLE
      await execute(
        db,
        `
        INSERT INTO dispatch_batch_orders (batch_id, order_id)
        VALUES (?, ?)
        `,
        [batchId, orderId]
      );
    }

    // 3️⃣ Batch içindeki order’lar
    const batchOrders = await fetchAll(
      db,
      `
      SELECT o.id, o.brand
      FROM dispatch_batch_orders dbo
      JOIN orders o ON o.id = dbo.order_id
      WHERE dbo.batch_id = ?
      `,
      [batchId]
    );

    // 4️⃣ Batch boş mu?
    const hasItems = batchOrders.length > 0;

    return {
      batchId,
      batchOrders,
      hasItems,
    };
  } finally {
    db.close();
  }
};
export async function fetchActiveDispatchBatch() {
  const db = new sqlite3.Database("orders.db");

  try {
    const batchRows = await fetchAll(
      db,
      `SELECT id FROM dispatch_batches WHERE status = 'DRAFT' LIMIT 1`
    );

    if (batchRows.length === 0) {
      return { id: null, orders: [] };
    }

    const batchId = batchRows[0].id;

    const orders = await fetchAll(
      db,
      `
      SELECT o.id, o.brand, o.address
      FROM dispatch_batch_orders dbo
      JOIN orders o ON o.id = dbo.order_id
      WHERE dbo.batch_id = ?
      `,
      [batchId]
    );

    return { id: batchId, orders };
  } finally {
    db.close();
  }
}

export async function completeDelivery(orderId) {
  if (!orderId) {
    throw new Error("orderId zorunlu");
  }

  const db = new sqlite3.Database("orders.db");

  try {
    const result = await execute(
      db,
      `
      UPDATE orders
      SET status = 'COMPLETED'
      WHERE id = ?
      `,
      [orderId]
    );

    return result;
  } finally {
    db.close();
  }
}
