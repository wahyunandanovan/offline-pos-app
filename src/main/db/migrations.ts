import { getDatabase } from "./sqlite";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

export const runMigrations = async () => {
  const db = getDatabase();

  // Check if migrations have been run
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();

  if (!tables) {
    console.log("Running database migrations...");

    // Read and execute schema
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");

    // Split by semicolon and execute each statement
    const statements = schema
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const statement of statements) {
      db.prepare(statement).run();
    }

    // Seed initial data
    await seedInitialData();

    console.log("Migrations completed successfully");
  } else {
    console.log("Database already initialized");
  }
};

const seedInitialData = async () => {
  const db = getDatabase();

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 10);

  db.prepare(
    `
    INSERT INTO users (username, password, full_name, role)
    VALUES (?, ?, ?, ?)
  `
  ).run("admin", hashedPassword, "Administrator", "admin");

  // Insert sample products
  const sampleProducts = [
    { sku: "PRD001", name: "Coca Cola 330ml", category: "Beverages", price: 5000, cost: 3500, stock: 100 },
    { sku: "PRD002", name: "Indomie Goreng", category: "Food", price: 3000, cost: 2500, stock: 200 },
    { sku: "PRD003", name: "Tissue Nice 250s", category: "Household", price: 15000, cost: 12000, stock: 50 },
    { sku: "PRD004", name: "Aqua 600ml", category: "Beverages", price: 3500, cost: 2500, stock: 150 },
    { sku: "PRD005", name: "Chitato 68g", category: "Snacks", price: 10000, cost: 8000, stock: 75 },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (sku, name, category, price, cost, stock, min_stock)
    VALUES (?, ?, ?, ?, ?, ?, 10)
  `);

  for (const product of sampleProducts) {
    insertProduct.run(product.sku, product.name, product.category, product.price, product.cost, product.stock);
  }

  // Insert default settings
  db.prepare("INSERT INTO settings (key, value) VALUES ('store_name', 'Toko Serbaguna')").run();
  db.prepare("INSERT INTO settings (key, value) VALUES ('store_address', 'Jl. Contoh No. 123')").run();
  db.prepare("INSERT INTO settings (key, value) VALUES ('store_phone', '08123456789')").run();
  db.prepare("INSERT INTO settings (key, value) VALUES ('tax_rate', '0')").run();

  console.log("Initial data seeded successfully");
};
