// Načtení konfigurace z .env (v kořeni repozitáře) a výchozí hodnoty.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(__dirname, '..');

// .env je v kořeni monorepa; proměnné z prostředí (např. Docker) mají přednost.
dotenv.config({ path: path.resolve(SERVER_ROOT, '..', '.env'), quiet: true });

export const PORT = Number(process.env.PORT) || 3000;
export const IS_PROD = process.env.NODE_ENV === 'production';
// Relativní cesta k DB se bere vůči složce server/.
export const DB_PATH = path.resolve(SERVER_ROOT, process.env.DB_PATH || './data/app.db');
