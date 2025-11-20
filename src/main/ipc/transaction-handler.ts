import { ipcMain } from "electron";
import { getDatabase } from "../db/sqlite";
import { getCurrentUser } from "./auth-handler";

export const registerTransactionHandlers = () => {
  ipcMain.handle("transactions:create", async (event, transaction: any) => {
    const db = getDatabase();

    try {
      // Start transaction
      const createTransaction = db.transaction((txData: any) => {
        const user = getCurrentUser();
        if (!user) {
          throw new Error("User not authenticated");
        }

        // Generate invoice number
        const invoiceNumber = generateInvoiceNumber();

        // Insert transaction header
        const result = db
          .prepare(
            `
          INSERT INTO transactions (
            invoice_number, user_id, customer_name,
            subtotal, discount, tax, total,
            payment_method, payment_amount, change_amount, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
          )
          .run(
            invoiceNumber,
            user.id,
            txData.customer_name || null,
            txData.subtotal,
            txData.discount || 0,
            txData.tax || 0,
            txData.total,
            txData.payment_method,
            txData.payment_amount,
            txData.change_amount || 0,
            txData.notes || null
          );

        const transactionId = result.lastInsertRowid;

        // Insert transaction items and update stock
        const insertItem = db.prepare(`
          INSERT INTO transaction_items (
            transaction_id, product_id, product_name, quantity, price, discount, subtotal
          ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        const updateStock = db.prepare(`
          UPDATE products SET stock = stock - ? WHERE id = ?
        `);

        const insertStockMovement = db.prepare(`
          INSERT INTO stock_movements (
            product_id, transaction_id, movement_type, quantity, notes
          ) VALUES (?, ?, 'out', ?, ?)
        `);

        for (const item of txData.items) {
          // Insert item
          insertItem.run(
            transactionId,
            item.product_id,
            item.product_name,
            item.quantity,
            item.price,
            item.discount || 0,
            item.subtotal
          );

          // Update stock
          updateStock.run(item.quantity, item.product_id);

          // Record stock movement
          insertStockMovement.run(item.product_id, transactionId, item.quantity, `Sale - Invoice ${invoiceNumber}`);
        }

        return { id: transactionId, invoice_number: invoiceNumber };
      });

      const result = createTransaction(transaction);
      return result;
    } catch (error: any) {
      console.error("Create transaction error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("transactions:getAll", async (event, filters?: any) => {
    try {
      const db = getDatabase();

      let query = `
        SELECT t.*, u.full_name as cashier_name
        FROM transactions t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE 1=1
      `;

      const params: any[] = [];

      if (filters?.startDate) {
        query += " AND date(t.transaction_date) >= date(?)";
        params.push(filters.startDate);
      }

      if (filters?.endDate) {
        query += " AND date(t.transaction_date) <= date(?)";
        params.push(filters.endDate);
      }

      query += " ORDER BY t.transaction_date DESC LIMIT 100";

      const transactions = db.prepare(query).all(...params);
      return transactions;
    } catch (error: any) {
      console.error("Get transactions error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("transactions:getOne", async (event, id: number) => {
    try {
      const db = getDatabase();

      const transaction = db
        .prepare(
          `
        SELECT t.*, u.full_name as cashier_name
        FROM transactions t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE t.id = ?
      `
        )
        .get(id);

      if (transaction) {
        const items = db
          .prepare(
            `
          SELECT * FROM transaction_items WHERE transaction_id = ?
        `
          )
          .all(id);

        return { ...transaction, items };
      }

      return null;
    } catch (error: any) {
      console.error("Get transaction error:", error);
      throw new Error(error.message);
    }
  });
};

const generateInvoiceNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const time =
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0");

  return `INV${year}${month}${day}${time}`;
};
