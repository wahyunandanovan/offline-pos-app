import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import { initDatabase } from "./db/sqlite";
import { runMigrations } from "./db/migrations";
import { registerAuthHandlers } from "./ipc/auth-handler";
import { registerProductHandlers } from "./ipc/product-handler";
import { registerTransactionHandlers } from "./ipc/transaction-handler";
import { registerReportHandlers } from "./ipc/report-handler";
import { registerPrintHandlers } from "./ipc/print-handler";

let mainWindow: BrowserWindow | null = null;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: app.isPackaged
        ? path.join(__dirname, "preload.js")
        : path.join(__dirname, "..", "dist-electron", "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
};

app.whenReady().then(async () => {
  try {
    // Initialize database
    initDatabase();
    await runMigrations();

    // Register IPC handlers
    registerAuthHandlers();
    registerProductHandlers();
    registerTransactionHandlers();
    registerReportHandlers();
    registerPrintHandlers();

    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  } catch (error) {
    console.error("Failed to initialize app:", error);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

export { mainWindow };
