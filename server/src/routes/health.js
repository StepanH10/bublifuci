// GET /api/v1/health – jednoduchá kontrola, že server běží.
// Vrací HTTP 200 a JSON { "status": "ok" }.
import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default router;
