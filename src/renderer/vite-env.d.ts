/// <reference types="vite/client" />

import { PosAPI } from "../../main/preload";

declare global {
  interface Window {
    posAPI: PosAPI;
  }
}
