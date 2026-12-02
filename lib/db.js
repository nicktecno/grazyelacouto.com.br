import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

let sqlInstance = null;
let schemaReadyPromise = null;

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    ""
  ).trim();
}

export function isDatabaseConfigured() {
  return Boolean(getDatabaseUrl());
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (!sqlInstance) {
    sqlInstance = neon(url);
  }
  return sqlInstance;
}

export async function ensureSchema() {
  const sql = getSql();
  if (!sql) return false;

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS moldes_catalog (
          id TEXT PRIMARY KEY,
          position INTEGER NOT NULL DEFAULT 0,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS customers (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL DEFAULT '',
          password_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS customer_auth_codes (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
          customer_email TEXT NOT NULL DEFAULT '',
          customer_name TEXT NOT NULL DEFAULT '',
          stripe_session_id TEXT UNIQUE,
          stripe_payment_intent TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          amount_total INTEGER NOT NULL DEFAULT 0,
          currency TEXT NOT NULL DEFAULT 'brl',
          email_sent_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          paid_at TIMESTAMPTZ
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS order_items (
          id TEXT PRIMARY KEY,
          order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
          molde_id TEXT NOT NULL,
          molde_title TEXT NOT NULL,
          molde_image TEXT NOT NULL DEFAULT '',
          variation_id TEXT NOT NULL DEFAULT '',
          variation_label TEXT NOT NULL DEFAULT '',
          selected_options JSONB NOT NULL DEFAULT '{}'::jsonb,
          unit_amount INTEGER NOT NULL DEFAULT 0,
          files JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS download_logs (
          id TEXT PRIMARY KEY,
          customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
          order_item_id TEXT NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
          file_index INTEGER NOT NULL DEFAULT 0,
          file_label TEXT NOT NULL DEFAULT '',
          file_key TEXT NOT NULL DEFAULT '',
          ip_address TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMPTZ`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS refund_amount INTEGER NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS refund_reason TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS access_revoked_at TIMESTAMPTZ`;

      await sql`CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (LOWER(email))`;
      await sql`CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders (customer_id)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_orders_email ON orders (LOWER(customer_email))`;
      await sql`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_auth_codes_email ON customer_auth_codes (LOWER(email), created_at DESC)`;

      return true;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  return schemaReadyPromise;
}

export function generateId(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(10).toString("hex")}`;
}

export async function findCustomerByEmail(email) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized) return null;

  const rows = await sql`
    SELECT id, email, name, password_hash, created_at, updated_at
    FROM customers
    WHERE LOWER(email) = ${normalized}
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function findCustomerById(id) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();
  if (!id) return null;

  const rows = await sql`
    SELECT id, email, name, password_hash, created_at, updated_at
    FROM customers
    WHERE id = ${id}
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function findOrCreateCustomer({ email, name = "" }) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized) return null;

  const existing = await findCustomerByEmail(normalized);
  if (existing) {
    if (name && name.trim() && (!existing.name || existing.name === "Costureira")) {
      const updated = await sql`
        UPDATE customers
        SET name = ${name.trim()}, updated_at = NOW()
        WHERE id = ${existing.id}
        RETURNING id, email, name, password_hash, created_at, updated_at
      `;
      return updated[0] || existing;
    }
    return existing;
  }

  const id = generateId("cus");
  const cleanName = String(name || "").trim() || normalized.split("@")[0];
  const inserted = await sql`
    INSERT INTO customers (id, email, name)
    VALUES (${id}, ${normalized}, ${cleanName})
    ON CONFLICT (email) DO UPDATE
      SET updated_at = NOW()
    RETURNING id, email, name, password_hash, created_at, updated_at
  `;
  return inserted[0] || null;
}

export async function updateCustomerProfile({ customerId, name, passwordHash }) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();

  if (passwordHash && name !== undefined) {
    const rows = await sql`
      UPDATE customers
      SET name = ${String(name).trim()}, password_hash = ${passwordHash}, updated_at = NOW()
      WHERE id = ${customerId}
      RETURNING id, email, name, (password_hash IS NOT NULL) AS has_password, created_at, updated_at
    `;
    return rows[0] || null;
  }

  if (passwordHash) {
    const rows = await sql`
      UPDATE customers
      SET password_hash = ${passwordHash}, updated_at = NOW()
      WHERE id = ${customerId}
      RETURNING id, email, name, (password_hash IS NOT NULL) AS has_password, created_at, updated_at
    `;
    return rows[0] || null;
  }

  const rows = await sql`
    UPDATE customers
    SET name = ${String(name || "").trim()}, updated_at = NOW()
    WHERE id = ${customerId}
    RETURNING id, email, name, (password_hash IS NOT NULL) AS has_password, created_at, updated_at
  `;
  return rows[0] || null;
}

export async function createPendingOrder({ orderId, items, amountTotal }) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();

  const id = orderId || generateId("ord");
  await sql`
    INSERT INTO orders (id, status, amount_total, currency)
    VALUES (${id}, 'pending', ${Math.round(Number(amountTotal) || 0)}, 'brl')
    ON CONFLICT (id) DO NOTHING
  `;

  for (const item of items) {
    const itemId = generateId("itm");
    await sql`
      INSERT INTO order_items (
        id,
        order_id,
        molde_id,
        molde_title,
        molde_image,
        variation_id,
        variation_label,
        selected_options,
        unit_amount,
        files
      ) VALUES (
        ${itemId},
        ${id},
        ${String(item.moldeId || "")},
        ${String(item.moldeTitle || "Molde Digital")},
        ${String(item.moldeImage || "")},
        ${String(item.variationId || "")},
        ${String(item.variationLabel || "")},
        ${JSON.stringify(item.selectedOptions || {})}::jsonb,
        ${Math.round(Number(item.unitAmount) || 0)},
        ${JSON.stringify(item.files || [])}::jsonb
      )
    `;
  }

  return id;
}

export async function attachStripeSessionToOrder({ orderId, stripeSessionId }) {
  const ready = await ensureSchema();
  if (!ready || !orderId || !stripeSessionId) return;
  const sql = getSql();

  await sql`
    UPDATE orders
    SET stripe_session_id = ${stripeSessionId}
    WHERE id = ${orderId}
  `;
}

export async function getOrderWithItemsById(orderId) {
  const ready = await ensureSchema();
  if (!ready || !orderId) return null;
  const sql = getSql();

  const orders = await sql`SELECT * FROM orders WHERE id = ${orderId} LIMIT 1`;
  const order = orders[0];
  if (!order) return null;

  const items = await sql`
    SELECT * FROM order_items
    WHERE order_id = ${order.id}
    ORDER BY created_at ASC
  `;

  return { order, items };
}

export async function getOrderWithItemsByStripeSession(stripeSessionId) {
  const ready = await ensureSchema();
  if (!ready || !stripeSessionId) return null;
  const sql = getSql();

  const orders = await sql`
    SELECT * FROM orders
    WHERE stripe_session_id = ${stripeSessionId}
    LIMIT 1
  `;
  const order = orders[0];
  if (!order) return null;

  const items = await sql`
    SELECT * FROM order_items
    WHERE order_id = ${order.id}
    ORDER BY created_at ASC
  `;

  return { order, items };
}

export async function markOrderPaid({
  stripeSessionId,
  orderId,
  customerEmail,
  customerName = "",
  paymentIntent = "",
  amountTotal = 0,
  fallbackItems = [],
}) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();

  const normalizedEmail = String(customerEmail || "").trim().toLowerCase();
  const customer = normalizedEmail
    ? await findOrCreateCustomer({ email: normalizedEmail, name: customerName })
    : null;

  let record =
    (orderId && (await getOrderWithItemsById(orderId))) ||
    (stripeSessionId && (await getOrderWithItemsByStripeSession(stripeSessionId)));

  // Se o pedido não existia ainda (ex: checkout legado sem pre-create), cria agora
  if (!record) {
    const newOrderId = orderId || generateId("ord");
    await sql`
      INSERT INTO orders (
        id,
        customer_id,
        customer_email,
        customer_name,
        stripe_session_id,
        stripe_payment_intent,
        status,
        amount_total,
        currency,
        paid_at
      ) VALUES (
        ${newOrderId},
        ${customer?.id || null},
        ${normalizedEmail},
        ${String(customerName || "").trim()},
        ${stripeSessionId || null},
        ${paymentIntent || null},
        'paid',
        ${Math.round(Number(amountTotal) || 0)},
        'brl',
        NOW()
      )
      ON CONFLICT (stripe_session_id) DO UPDATE
        SET status = 'paid',
            customer_id = COALESCE(orders.customer_id, EXCLUDED.customer_id),
            customer_email = COALESCE(NULLIF(orders.customer_email, ''), EXCLUDED.customer_email),
            customer_name = COALESCE(NULLIF(orders.customer_name, ''), EXCLUDED.customer_name),
            stripe_payment_intent = COALESCE(orders.stripe_payment_intent, EXCLUDED.stripe_payment_intent),
            paid_at = COALESCE(orders.paid_at, NOW())
    `;

    const existingItems = await sql`
      SELECT id FROM order_items WHERE order_id = ${newOrderId} LIMIT 1
    `;
    if (existingItems.length === 0 && Array.isArray(fallbackItems)) {
      for (const item of fallbackItems) {
        const itemId = generateId("itm");
        await sql`
          INSERT INTO order_items (
            id,
            order_id,
            molde_id,
            molde_title,
            molde_image,
            variation_id,
            variation_label,
            selected_options,
            unit_amount,
            files
          ) VALUES (
            ${itemId},
            ${newOrderId},
            ${String(item.moldeId || "")},
            ${String(item.moldeTitle || "Molde Digital")},
            ${String(item.moldeImage || "")},
            ${String(item.variationId || "")},
            ${String(item.variationLabel || "")},
            ${JSON.stringify(item.selectedOptions || {})}::jsonb,
            ${Math.round(Number(item.unitAmount) || 0)},
            ${JSON.stringify(item.files || [])}::jsonb
          )
        `;
      }
    }

    record = await getOrderWithItemsById(newOrderId);
  } else {
    await sql`
      UPDATE orders
      SET status = 'paid',
          customer_id = COALESCE(${customer?.id || null}, customer_id),
          customer_email = COALESCE(NULLIF(${normalizedEmail}, ''), customer_email),
          customer_name = COALESCE(NULLIF(${String(customerName || "").trim()}, ''), customer_name),
          stripe_session_id = COALESCE(stripe_session_id, ${stripeSessionId || null}),
          stripe_payment_intent = COALESCE(${paymentIntent || null}, stripe_payment_intent),
          amount_total = CASE WHEN ${Math.round(Number(amountTotal) || 0)} > 0 THEN ${Math.round(Number(amountTotal) || 0)} ELSE amount_total END,
          paid_at = COALESCE(paid_at, NOW())
      WHERE id = ${record.order.id}
    `;

    record = await getOrderWithItemsById(record.order.id);
  }

  return {
    order: record?.order || null,
    items: record?.items || [],
    customer,
    alreadyEmailSent: Boolean(record?.order?.email_sent_at),
  };
}

export async function getOrderById(orderId) {
  const ready = await ensureSchema();
  if (!ready || !orderId) return null;
  const sql = getSql();
  const rows = await sql`SELECT * FROM orders WHERE id = ${orderId} LIMIT 1`;
  return rows[0] || null;
}

export async function markOrderRefunded({
  orderId,
  paymentIntent = "",
  amount = 0,
  reason = "",
}) {
  const ready = await ensureSchema();
  if (!ready) return null;
  const sql = getSql();

  const rows = orderId
    ? await sql`
        UPDATE orders
        SET status = 'refunded',
            refunded_at = COALESCE(refunded_at, NOW()),
            refund_amount = ${Math.round(Number(amount) || 0)},
            refund_reason = ${String(reason || "")}
        WHERE id = ${orderId}
        RETURNING id
      `
    : await sql`
        UPDATE orders
        SET status = 'refunded',
            refunded_at = COALESCE(refunded_at, NOW()),
            refund_amount = ${Math.round(Number(amount) || 0)},
            refund_reason = ${String(reason || "")}
        WHERE stripe_payment_intent = ${paymentIntent}
        RETURNING id
      `;
  return rows[0] || null;
}

export async function markOrderEmailSent(orderId) {
  const ready = await ensureSchema();
  if (!ready || !orderId) return false;
  const sql = getSql();
  const rows = await sql`
    UPDATE orders
    SET email_sent_at = NOW()
    WHERE id = ${orderId} AND email_sent_at IS NULL
    RETURNING id
  `;
  return rows.length > 0;
}

export async function getCustomerLibrary(customerId, customerEmail = "") {
  const ready = await ensureSchema();
  if (!ready) return { orders: [], items: [] };
  const sql = getSql();
  const normalizedEmail = String(customerEmail || "").trim().toLowerCase();

  const orders = await sql`
    SELECT *
    FROM orders
    WHERE status IN ('paid', 'granted')
      AND access_revoked_at IS NULL
      AND (
        customer_id = ${customerId}
        OR (${normalizedEmail} <> '' AND LOWER(customer_email) = ${normalizedEmail})
      )
    ORDER BY COALESCE(paid_at, created_at) DESC
  `;

  if (orders.length === 0) {
    return { orders: [], items: [] };
  }

  // Vincular pedidos antigos do mesmo e-mail ao customer_id
  if (customerId && normalizedEmail) {
    await sql`
      UPDATE orders
      SET customer_id = ${customerId}
      WHERE customer_id IS NULL AND LOWER(customer_email) = ${normalizedEmail}
    `;
  }

  const orderIds = orders.map((o) => o.id);
  const items = await sql`
    SELECT
      oi.*,
      o.status AS order_status,
      o.created_at AS order_created_at,
      o.paid_at AS order_paid_at,
      (SELECT COUNT(*)::int FROM download_logs dl WHERE dl.order_item_id = oi.id) AS download_count
    FROM order_items oi
    INNER JOIN orders o ON o.id = oi.order_id
    WHERE oi.order_id = ANY(${orderIds})
    ORDER BY COALESCE(o.paid_at, o.created_at) DESC, oi.created_at ASC
  `;

  return { orders, items };
}

export async function getOrderItemForCustomer({
  orderItemId,
  customerId,
  customerEmail = "",
  stripeSessionId = "",
}) {
  const ready = await ensureSchema();
  if (!ready || !orderItemId) return null;
  const sql = getSql();
  const normalizedEmail = String(customerEmail || "").trim().toLowerCase();

  const rows = await sql`
    SELECT oi.*, o.customer_id, o.customer_email, o.stripe_session_id, o.status AS order_status
    FROM order_items oi
    INNER JOIN orders o ON o.id = oi.order_id
    WHERE oi.id = ${orderItemId}
      AND o.status IN ('paid', 'granted')
      AND o.access_revoked_at IS NULL
      AND (
        (${customerId || ""} <> '' AND o.customer_id = ${customerId || ""})
        OR (${normalizedEmail} <> '' AND LOWER(o.customer_email) = ${normalizedEmail})
        OR (${stripeSessionId || ""} <> '' AND o.stripe_session_id = ${stripeSessionId || ""})
      )
    LIMIT 1
  `;

  return rows[0] || null;
}

export async function listCustomersForAdmin(limit = 200) {
  const ready = await ensureSchema();
  if (!ready) return [];
  const sql = getSql();

  return sql`
    SELECT
      c.id,
      c.email,
      c.name,
      c.created_at,
      COUNT(DISTINCT o.id)::int AS order_count
    FROM customers c
    LEFT JOIN orders o
      ON o.customer_id = c.id OR LOWER(o.customer_email) = LOWER(c.email)
    GROUP BY c.id
    ORDER BY c.created_at DESC
    LIMIT ${limit}
  `;
}

export async function deleteCustomerForAdmin({
  customerId,
  deleteAccount,
  deleteOrders,
  deleteDownloadLogs,
}) {
  const ready = await ensureSchema();
  if (!ready) {
    throw new Error("Banco de dados não configurado para excluir clientes.");
  }
  if (!customerId) {
    throw new Error("customerId é obrigatório.");
  }
  if (!deleteAccount && !deleteOrders && !deleteDownloadLogs) {
    throw new Error("Selecione ao menos um tipo de dado para excluir.");
  }

  const sql = getSql();
  const customers = await sql`
    SELECT id, email
    FROM customers
    WHERE id = ${customerId}
    LIMIT 1
  `;
  const customer = customers[0];
  if (!customer) return null;

  const normalizedEmail = String(customer.email || "").trim().toLowerCase();
  const result = await sql.transaction((tx) => {
    const queries = [];

    if (deleteOrders) {
      queries.push(tx`
        DELETE FROM orders
        WHERE customer_id = ${customerId}
          OR LOWER(customer_email) = ${normalizedEmail}
        RETURNING id
      `);
    } else if (deleteDownloadLogs) {
      queries.push(tx`
        DELETE FROM download_logs
        WHERE customer_id = ${customerId}
          OR order_item_id IN (
            SELECT oi.id
            FROM order_items oi
            INNER JOIN orders o ON o.id = oi.order_id
            WHERE o.customer_id = ${customerId}
              OR LOWER(o.customer_email) = ${normalizedEmail}
          )
        RETURNING id
      `);
    }

    if (deleteAccount) {
      if (!deleteOrders) {
        queries.push(tx`
          UPDATE orders
          SET customer_id = NULL,
              customer_email = ${`deleted-${customerId}@deleted.invalid`},
              customer_name = 'Conta removida',
              access_revoked_at = NOW()
          WHERE customer_id = ${customerId}
            OR LOWER(customer_email) = ${normalizedEmail}
          RETURNING id
        `);
      }

      queries.push(tx`
        DELETE FROM customer_auth_codes
        WHERE LOWER(email) = ${normalizedEmail}
        RETURNING id
      `);
      queries.push(tx`
        DELETE FROM customers
        WHERE id = ${customerId}
        RETURNING id
      `);
    }

    return queries;
  });

  return {
    accountDeleted: deleteAccount,
    ordersDeleted: deleteOrders
      ? result[0].length
      : 0,
    downloadLogsDeleted:
      deleteDownloadLogs && !deleteOrders ? result[0].length : null,
  };
}

export async function logCustomerDownload({
  customerId = null,
  orderItemId,
  fileIndex = 0,
  fileLabel = "",
  fileKey = "",
  ipAddress = "",
}) {
  const ready = await ensureSchema();
  if (!ready || !orderItemId) return;
  const sql = getSql();
  const id = generateId("dl");
  await sql`
    INSERT INTO download_logs (
      id, customer_id, order_item_id, file_index, file_label, file_key, ip_address
    ) VALUES (
      ${id}, ${customerId}, ${orderItemId}, ${Number(fileIndex) || 0},
      ${String(fileLabel || "")}, ${String(fileKey || "")}, ${String(ipAddress || "")}
    )
  `;
}

export async function grantManualOrder({ email, name = "", items = [] }) {
  const ready = await ensureSchema();
  if (!ready) {
    throw new Error("Banco de dados Neon (DATABASE_URL) não configurado.");
  }
  const sql = getSql();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("E-mail da compradora é obrigatório.");
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Selecione pelo menos um molde para liberar acesso.");
  }

  const customer = await findOrCreateCustomer({
    email: normalizedEmail,
    name,
  });

  const orderId = generateId("ord");
  const totalAmount = items.reduce(
    (acc, it) => acc + (Math.round(Number(it.unitAmount) || 0)),
    0
  );

  await sql`
    INSERT INTO orders (
      id,
      customer_id,
      customer_email,
      customer_name,
      status,
      amount_total,
      currency,
      paid_at
    ) VALUES (
      ${orderId},
      ${customer.id},
      ${normalizedEmail},
      ${customer.name || ""},
      'granted',
      ${totalAmount},
      'brl',
      NOW()
    )
  `;

  for (const item of items) {
    const itemId = generateId("itm");
    await sql`
      INSERT INTO order_items (
        id,
        order_id,
        molde_id,
        molde_title,
        molde_image,
        variation_id,
        variation_label,
        selected_options,
        unit_amount,
        files
      ) VALUES (
        ${itemId},
        ${orderId},
        ${String(item.moldeId || "")},
        ${String(item.moldeTitle || "Molde Digital")},
        ${String(item.moldeImage || "")},
        ${String(item.variationId || "")},
        ${String(item.variationLabel || "")},
        ${JSON.stringify(item.selectedOptions || {})}::jsonb,
        ${Math.round(Number(item.unitAmount) || 0)},
        ${JSON.stringify(item.files || [])}::jsonb
      )
    `;
  }

  return { orderId, customer };
}

export async function listAllOrdersForAdmin(limit = 100) {
  const ready = await ensureSchema();
  if (!ready) return { orders: [], customersCount: 0, configured: false };
  const sql = getSql();

  const orders = await sql`
    SELECT *
    FROM orders
    WHERE status IN ('paid', 'granted', 'refunded')
    ORDER BY COALESCE(paid_at, created_at) DESC
    LIMIT ${limit}
  `;

  const countRows = await sql`SELECT COUNT(*)::int AS total FROM customers`;
  const customersCount = countRows[0]?.total || 0;

  if (orders.length === 0) {
    return { orders: [], customersCount, configured: true };
  }

  const orderIds = orders.map((o) => o.id);
  const items = await sql`
    SELECT
      oi.*,
      (SELECT COUNT(*)::int FROM download_logs dl WHERE dl.order_item_id = oi.id) AS download_count
    FROM order_items oi
    WHERE oi.order_id = ANY(${orderIds})
    ORDER BY oi.created_at ASC
  `;

  const itemsByOrder = {};
  for (const it of items) {
    if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
    itemsByOrder[it.order_id].push(it);
  }

  const enriched = orders.map((o) => ({
    ...o,
    items: itemsByOrder[o.id] || [],
  }));

  return { orders: enriched, customersCount, configured: true };
}
