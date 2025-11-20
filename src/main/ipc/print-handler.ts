import { ipcMain, BrowserWindow } from "electron";
import { getDatabase } from "../db/sqlite";
import { ThermalPrinter, PrinterTypes } from "node-thermal-printer";

export const registerPrintHandlers = () => {
  ipcMain.handle("print:receipt", async (event, transactionId: number) => {
    try {
      const db = getDatabase();

      // Get transaction details
      const transaction: any = db
        .prepare(
          `
        SELECT t.*, u.full_name as cashier_name,
               s1.value as store_name,
               s2.value as store_address,
               s3.value as store_phone
        FROM transactions t
        LEFT JOIN users u ON t.user_id = u.id,
        (SELECT value FROM settings WHERE key = 'store_name') s1,
        (SELECT value FROM settings WHERE key = 'store_address') s2,
        (SELECT value FROM settings WHERE key = 'store_phone') s3
        WHERE t.id = ?
      `
        )
        .get(transactionId);

      if (!transaction) {
        throw new Error("Transaction not found");
      }

      const items = db
        .prepare(
          `
        SELECT * FROM transaction_items WHERE transaction_id = ?
      `
        )
        .all(transactionId);

      transaction.items = items;

      // Try thermal printer first
      try {
        await printThermal(transaction);
        return { success: true };
      } catch (thermalError) {
        console.log("Thermal printer not available, using fallback:", thermalError);

        // Fallback to browser print
        await printHtml(transaction);
        return { success: true };
      }
    } catch (error: any) {
      console.error("Print receipt error:", error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("print:getPrinters", async () => {
    try {
      // This is a placeholder - actual implementation depends on your printer setup
      return ["Thermal Printer", "Default Printer"];
    } catch (error: any) {
      console.error("Get printers error:", error);
      return [];
    }
  });
};

const printThermal = async (transaction: any) => {
  const printer = new ThermalPrinter({
    type: PrinterTypes.EPSON,
    interface: "printer:auto",
    characterSet: "PC437_USA" as any,
    removeSpecialCharacters: false,
    lineCharacter: "-",
    options: {
      timeout: 5000,
    },
  });

  const connected = await printer.isPrinterConnected();

  if (!connected) {
    throw new Error("Printer not connected");
  }

  // Header
  printer.alignCenter();
  printer.setTextSize(1, 1);
  printer.bold(true);
  printer.println(transaction.store_name || "TOKO POS");
  printer.bold(false);
  printer.setTextNormal();
  printer.println(transaction.store_address || "");
  printer.println(transaction.store_phone || "");
  printer.drawLine();

  // Transaction info
  printer.alignLeft();
  printer.println(`Invoice: ${transaction.invoice_number}`);
  printer.println(`Date: ${new Date(transaction.transaction_date).toLocaleString("id-ID")}`);
  printer.println(`Cashier: ${transaction.cashier_name}`);
  if (transaction.customer_name) {
    printer.println(`Customer: ${transaction.customer_name}`);
  }
  printer.drawLine();

  // Items
  printer.bold(true);
  printer.tableCustom([
    { text: "Item", align: "LEFT", width: 0.5 },
    { text: "Qty", align: "CENTER", width: 0.15 },
    { text: "Price", align: "RIGHT", width: 0.15 },
    { text: "Total", align: "RIGHT", width: 0.2 },
  ]);
  printer.bold(false);

  for (const item of transaction.items) {
    printer.tableCustom([
      { text: item.product_name, align: "LEFT", width: 0.5 },
      { text: item.quantity.toString(), align: "CENTER", width: 0.15 },
      { text: formatCurrency(item.price), align: "RIGHT", width: 0.15 },
      { text: formatCurrency(item.subtotal), align: "RIGHT", width: 0.2 },
    ]);
  }

  printer.drawLine();

  // Totals
  printer.alignRight();
  printer.println(`Subtotal: ${formatCurrency(transaction.subtotal)}`);

  if (transaction.discount > 0) {
    printer.println(`Discount: ${formatCurrency(transaction.discount)}`);
  }

  if (transaction.tax > 0) {
    printer.println(`Tax: ${formatCurrency(transaction.tax)}`);
  }

  printer.bold(true);
  printer.setTextSize(1, 1);
  printer.println(`TOTAL: ${formatCurrency(transaction.total)}`);
  printer.setTextNormal();
  printer.bold(false);

  printer.println(`Payment: ${formatCurrency(transaction.payment_amount)}`);
  printer.println(`Change: ${formatCurrency(transaction.change_amount)}`);

  printer.drawLine();

  // Footer
  printer.alignCenter();
  printer.println("Thank you for your purchase!");
  printer.println("Please come again");

  printer.cut();

  await printer.execute();
};

const printHtml = async (transaction: any) => {
  const printWindow = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: false,
    },
  });

  const html = generateReceiptHtml(transaction);

  await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

  printWindow.webContents.print(
    {
      silent: false,
      printBackground: true,
      margins: {
        marginType: "custom",
        top: 0,
        bottom: 0,
        left: 5,
        right: 5,
      },
    },
    (success, errorType) => {
      if (!success) {
        console.error("Print failed:", errorType);
      }
      printWindow.close();
    }
  );
};

const generateReceiptHtml = (transaction: any): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          margin: 0;
          padding: 10px;
          width: 80mm;
        }
        .center { text-align: center; }
        .right { text-align: right; }
        .bold { font-weight: bold; }
        .large { font-size: 16px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 2px 0; }
        .line { border-top: 1px dashed #000; margin: 5px 0; }
      </style>
    </head>
    <body>
      <div class="center bold large">${transaction.store_name || "TOKO POS"}</div>
      <div class="center">${transaction.store_address || ""}</div>
      <div class="center">${transaction.store_phone || ""}</div>
      <div class="line"></div>
      
      <div>Invoice: ${transaction.invoice_number}</div>
      <div>Date: ${new Date(transaction.transaction_date).toLocaleString("id-ID")}</div>
      <div>Cashier: ${transaction.cashier_name}</div>
      ${transaction.customer_name ? `<div>Customer: ${transaction.customer_name}</div>` : ""}
      <div class="line"></div>
      
      <table>
        ${transaction.items
          .map(
            (item: any) => `
          <tr>
            <td colspan="4">${item.product_name}</td>
          </tr>
          <tr>
            <td>${item.quantity} x</td>
            <td class="right">${formatCurrency(item.price)}</td>
            <td></td>
            <td class="right">${formatCurrency(item.subtotal)}</td>
          </tr>
        `
          )
          .join("")}
      </table>
      
      <div class="line"></div>
      
      <table>
        <tr>
          <td>Subtotal:</td>
          <td class="right">${formatCurrency(transaction.subtotal)}</td>
        </tr>
        ${
          transaction.discount > 0
            ? `
        <tr>
          <td>Discount:</td>
          <td class="right">${formatCurrency(transaction.discount)}</td>
        </tr>
        `
            : ""
        }
        ${
          transaction.tax > 0
            ? `
        <tr>
          <td>Tax:</td>
          <td class="right">${formatCurrency(transaction.tax)}</td>
        </tr>
        `
            : ""
        }
        <tr class="bold large">
          <td>TOTAL:</td>
          <td class="right">${formatCurrency(transaction.total)}</td>
        </tr>
        <tr>
          <td>Payment:</td>
          <td class="right">${formatCurrency(transaction.payment_amount)}</td>
        </tr>
        <tr>
          <td>Change:</td>
          <td class="right">${formatCurrency(transaction.change_amount)}</td>
        </tr>
      </table>
      
      <div class="line"></div>
      
      <div class="center">Thank you for your purchase!</div>
      <div class="center">Please come again</div>
    </body>
    </html>
  `;
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};
