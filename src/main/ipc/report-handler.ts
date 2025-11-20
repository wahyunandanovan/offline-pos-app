import { ipcMain } from "electron";
import { getDatabase } from "../db/sqlite";
import fs from "fs";
import path from "path";
import { app } from "electron";

export const registerReportHandlers = () => {
  ipcMain.handle("reports:dailySales", async (event, date: string) => {
    try {
      const db = getDatabase();

      const report = db
        .prepare(
          `
        SELECT 
          COUNT(*) as total_transactions,
          SUM(total) as total_sales,
          SUM(subtotal) as gross_sales,
          SUM(discount) as total_discount,
          SUM(tax) as total_tax,
          AVG(total) as average_sale
        FROM transactions
        WHERE date(transaction_date) = date(?)
      `
        )
        .get(date);

      const topProducts = db
        .prepare(
          `
        SELECT 
          ti.product_name,
          SUM(ti.quantity) as total_quantity,
          SUM(ti.subtotal) as total_revenue
        FROM transaction_items ti
        JOIN transactions t ON ti.transaction_id = t.id
        WHERE date(t.transaction_date) = date(?)
        GROUP BY ti.product_id, ti.product_name
        ORDER BY total_revenue DESC
        LIMIT 10
      `
        )
        .all(date);

      const hourlyBreakdown = db
        .prepare(
          `
        SELECT 
          strftime('%H', transaction_date) as hour,
          COUNT(*) as transactions,
          SUM(total) as sales
        FROM transactions
        WHERE date(transaction_date) = date(?)
        GROUP BY hour
        ORDER BY hour
      `
        )
        .all(date);

      return {
        summary: report,
        topProducts,
        hourlyBreakdown,
      };
    } catch (error: any) {
      console.error("Daily sales report error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("reports:monthlySales", async (event, month: string) => {
    try {
      const db = getDatabase();

      const report = db
        .prepare(
          `
        SELECT 
          COUNT(*) as total_transactions,
          SUM(total) as total_sales,
          SUM(subtotal) as gross_sales,
          SUM(discount) as total_discount,
          SUM(tax) as total_tax,
          AVG(total) as average_sale
        FROM transactions
        WHERE strftime('%Y-%m', transaction_date) = ?
      `
        )
        .get(month);

      const dailyBreakdown = db
        .prepare(
          `
        SELECT 
          date(transaction_date) as date,
          COUNT(*) as transactions,
          SUM(total) as sales
        FROM transactions
        WHERE strftime('%Y-%m', transaction_date) = ?
        GROUP BY date
        ORDER BY date
      `
        )
        .all(month);

      const categoryBreakdown = db
        .prepare(
          `
        SELECT 
          p.category,
          SUM(ti.quantity) as total_quantity,
          SUM(ti.subtotal) as total_revenue
        FROM transaction_items ti
        JOIN transactions t ON ti.transaction_id = t.id
        JOIN products p ON ti.product_id = p.id
        WHERE strftime('%Y-%m', t.transaction_date) = ?
        GROUP BY p.category
        ORDER BY total_revenue DESC
      `
        )
        .all(month);

      return {
        summary: report,
        dailyBreakdown,
        categoryBreakdown,
      };
    } catch (error: any) {
      console.error("Monthly sales report error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("reports:topProducts", async (event, limit: number) => {
    try {
      const db = getDatabase();

      const products = db
        .prepare(
          `
        SELECT 
          ti.product_id,
          ti.product_name,
          SUM(ti.quantity) as total_sold,
          SUM(ti.subtotal) as total_revenue,
          COUNT(DISTINCT ti.transaction_id) as transaction_count
        FROM transaction_items ti
        JOIN transactions t ON ti.transaction_id = t.id
        WHERE date(t.transaction_date) >= date('now', '-30 days')
        GROUP BY ti.product_id, ti.product_name
        ORDER BY total_revenue DESC
        LIMIT ?
      `
        )
        .all(limit);

      return products;
    } catch (error: any) {
      console.error("Top products report error:", error);
      throw new Error(error.message);
    }
  });

  ipcMain.handle("reports:exportCsv", async (event, reportType: string, params: any) => {
    try {
      const db = getDatabase();
      let data: any[] = [];
      let filename = "";

      if (reportType === "daily") {
        data = db
          .prepare(
            `
          SELECT 
            t.invoice_number,
            t.transaction_date,
            t.customer_name,
            t.subtotal,
            t.discount,
            t.tax,
            t.total,
            t.payment_method,
            u.full_name as cashier
          FROM transactions t
          LEFT JOIN users u ON t.user_id = u.id
          WHERE date(t.transaction_date) = date(?)
          ORDER BY t.transaction_date
        `
          )
          .all(params.date);

        filename = `daily_sales_${params.date}.csv`;
      } else if (reportType === "monthly") {
        data = db
          .prepare(
            `
          SELECT 
            date(t.transaction_date) as date,
            COUNT(*) as transactions,
            SUM(t.total) as total_sales,
            SUM(t.discount) as total_discount
          FROM transactions t
          WHERE strftime('%Y-%m', t.transaction_date) = ?
          GROUP BY date
          ORDER BY date
        `
          )
          .all(params.month);

        filename = `monthly_sales_${params.month}.csv`;
      } else if (reportType === "products") {
        data = db
          .prepare(
            `
          SELECT 
            p.sku,
            p.name,
            p.category,
            p.price,
            p.cost,
            p.stock,
            COALESCE(sales.total_sold, 0) as total_sold,
            COALESCE(sales.revenue, 0) as revenue
          FROM products p
          LEFT JOIN (
            SELECT 
              product_id,
              SUM(quantity) as total_sold,
              SUM(subtotal) as revenue
            FROM transaction_items ti
            JOIN transactions t ON ti.transaction_id = t.id
            WHERE date(t.transaction_date) >= date('now', '-30 days')
            GROUP BY product_id
          ) sales ON p.id = sales.product_id
          WHERE p.is_active = 1
          ORDER BY p.name
        `
          )
          .all();

        filename = "products_report.csv";
      }

      // Convert to CSV
      if (data.length === 0) {
        throw new Error("No data to export");
      }

      const headers = Object.keys(data[0]).join(",");
      const rows = data.map((row) =>
        Object.values(row)
          .map((val) => (typeof val === "string" && val.includes(",") ? `"${val}"` : val))
          .join(",")
      );

      const csv = [headers, ...rows].join("\n");

      // Save to file
      const userDataPath = app.getPath("userData");
      const exportsDir = path.join(userDataPath, "exports");

      if (!fs.existsSync(exportsDir)) {
        fs.mkdirSync(exportsDir, { recursive: true });
      }

      const filepath = path.join(exportsDir, filename);
      fs.writeFileSync(filepath, csv, "utf-8");

      return filepath;
    } catch (error: any) {
      console.error("Export CSV error:", error);
      throw new Error(error.message);
    }
  });
};
