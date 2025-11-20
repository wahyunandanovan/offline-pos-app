import { contextBridge, ipcRenderer } from "electron";

export type PosAPI = {
  // Auth
  login: (username: string, password: string) => Promise<{ success: boolean; user?: any; error?: string }>;
  logout: () => Promise<void>;
  getCurrentUser: () => Promise<any>;

  // Products
  getProducts: () => Promise<any[]>;
  getProduct: (id: number) => Promise<any>;
  createProduct: (product: any) => Promise<any>;
  updateProduct: (id: number, product: any) => Promise<any>;
  deleteProduct: (id: number) => Promise<void>;
  searchProducts: (query: string) => Promise<any[]>;

  // Transactions
  createTransaction: (transaction: any) => Promise<any>;
  getTransactions: (filters?: any) => Promise<any[]>;
  getTransaction: (id: number) => Promise<any>;

  // Reports
  getDailySales: (date: string) => Promise<any>;
  getMonthlySales: (month: string) => Promise<any>;
  getTopProducts: (limit: number) => Promise<any[]>;
  exportCsv: (reportType: string, params: any) => Promise<string>;

  // Print
  printReceipt: (transactionId: number) => Promise<{ success: boolean; error?: string }>;
  getPrinters: () => Promise<string[]>;
};

const posAPI: PosAPI = {
  // Auth
  login: (username, password) => ipcRenderer.invoke("auth:login", username, password),
  logout: () => ipcRenderer.invoke("auth:logout"),
  getCurrentUser: () => ipcRenderer.invoke("auth:getCurrentUser"),

  // Products
  getProducts: () => ipcRenderer.invoke("products:getAll"),
  getProduct: (id) => ipcRenderer.invoke("products:getOne", id),
  createProduct: (product) => ipcRenderer.invoke("products:create", product),
  updateProduct: (id, product) => ipcRenderer.invoke("products:update", id, product),
  deleteProduct: (id) => ipcRenderer.invoke("products:delete", id),
  searchProducts: (query) => ipcRenderer.invoke("products:search", query),

  // Transactions
  createTransaction: (transaction) => ipcRenderer.invoke("transactions:create", transaction),
  getTransactions: (filters) => ipcRenderer.invoke("transactions:getAll", filters),
  getTransaction: (id) => ipcRenderer.invoke("transactions:getOne", id),

  // Reports
  getDailySales: (date) => ipcRenderer.invoke("reports:dailySales", date),
  getMonthlySales: (month) => ipcRenderer.invoke("reports:monthlySales", month),
  getTopProducts: (limit) => ipcRenderer.invoke("reports:topProducts", limit),
  exportCsv: (reportType, params) => ipcRenderer.invoke("reports:exportCsv", reportType, params),

  // Print
  printReceipt: (transactionId) => ipcRenderer.invoke("print:receipt", transactionId),
  getPrinters: () => ipcRenderer.invoke("print:getPrinters"),
};

contextBridge.exposeInMainWorld("posAPI", posAPI);

// export type { PosAPI };
