import Database from "better-sqlite3";
import path from "path";
import { app } from "electron";
import fs from "fs";

let db: Database.Database | null = null;

export const initDatabase = () => {
  const userDataPath = app.getPath("userData");
  const dbPath = path.join(userDataPath, "pos.db");

  // Ensure directory exists
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }

  db = new Database(dbPath, { verbose: console.log });

  // Enable foreign keys
  db.pragma("foreign_keys = ON");

  // Performance optimizations
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");

  console.log("Database initialized at:", dbPath);

  return db;
};

export const getDatabase = (): Database.Database => {
  if (!db) {
    throw new Error("Database not initialized");
  }
  return db;
};

export const closeDatabase = () => {
  if (db) {
    db.close();
    db = null;
  }
};
