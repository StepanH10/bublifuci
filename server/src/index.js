// Vstupní bod serveru: spustí Express aplikaci na zvoleném portu.
import { PORT, IS_PROD, DB_PATH } from './config.js';
import app from './app.js';

app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  console.log(`Databáze: ${DB_PATH}`);
});
