import { ipcMain } from "electron";
import { getDatabase } from "../db/sqlite";
import bcrypt from "bcryptjs";

let currentUser: any = null;

export const registerAuthHandlers = () => {
  ipcMain.handle("auth:login", async (event, username: string, password: string) => {
    try {
      const db = getDatabase();

      const user = db
        .prepare(
          `
        SELECT id, username, full_name, role, is_active
        FROM users
        WHERE username = ? AND is_active = 1
      `
        )
        .get(username);

      if (!user) {
        return { success: false, error: "Username atau password salah" };
      }

      // Get password hash
      const userWithPassword: any = db
        .prepare(
          `
        SELECT password FROM users WHERE id = ?
      `
        )
        .get((user as any).id);

      const isValidPassword = await bcrypt.compare(password, userWithPassword.password);

      if (!isValidPassword) {
        return { success: false, error: "Username atau password salah" };
      }

      currentUser = user;
      return { success: true, user };
    } catch (error: any) {
      console.error("Login error:", error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("auth:logout", async () => {
    currentUser = null;
  });

  ipcMain.handle("auth:getCurrentUser", async () => {
    return currentUser;
  });
};

export const getCurrentUser = () => currentUser;
