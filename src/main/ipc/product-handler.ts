import { ipcMain } from "electron";
import { getDatabase } from "../db/sqlite";

export const registerProductHandlers = () => {
  ipcMain.handle("products:getAll", async () => {
    try {
      const db = getDatabase();
      const products = db
        .prepare(
          `
        SELECT * FROM products
        WHERE is_active = 1
        ORDER BY name ASC
      `
        )
        .all();

      return products;
    } catch (error: any) {
      console.error("Get products error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("products:getOne", async (event, id: number) => {
    try {
      const db = getDatabase();
      const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
      return product;
    } catch (error: any) {
      console.error("Get product error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("products:create", async (event, product: any) => {
    try {
      const db = getDatabase();

      const result = db
        .prepare(
          `
        INSERT INTO products (sku, name, description, category, price, cost, stock, min_stock)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `
        )
        .run(
          product.sku,
          product.name,
          product.description || null,
          product.category || null,
          product.price,
          product.cost || 0,
          product.stock || 0,
          product.min_stock || 0
        );

      return { id: result.lastInsertRowid, ...product };
    } catch (error: any) {
      console.error("Create product error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("products:update", async (event, id: number, product: any) => {
    try {
      const db = getDatabase();

      db.prepare(
        `
        UPDATE products
        SET sku = ?, name = ?, description = ?, category = ?, 
            price = ?, cost = ?, stock = ?, min_stock = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `
      ).run(
        product.sku,
        product.name,
        product.description || null,
        product.category || null,
        product.price,
        product.cost || 0,
        product.stock || 0,
        product.min_stock || 0,
        id
      );

      return { id, ...product };
    } catch (error: any) {
      console.error("Update product error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("products:delete", async (event, id: number) => {
    try {
      const db = getDatabase();

      // Soft delete
      db.prepare("UPDATE products SET is_active = 0 WHERE id = ?").run(id);
    } catch (error: any) {
      console.error("Delete product error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("products:search", async (event, query: string) => {
    try {
      const db = getDatabase();

      const products = db
        .prepare(
          `
        SELECT * FROM products
        WHERE is_active = 1
        AND (name LIKE ? OR sku LIKE ? OR category LIKE ?)
        ORDER BY name ASC
        LIMIT 50
      `
        )
        .all(`%${query}%`, `%${query}%`, `%${query}%`);

      return products;
    } catch (error: any) {
      console.error("Search products error:", error);
      throw new Error(error.message);
    }
  });
};
