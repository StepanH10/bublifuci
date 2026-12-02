// CRUD endpointy pro místa kampusu: /api/places
import { Router } from 'express';
import db, { PLACE_TYPES } from '../db.js';

const router = Router();

const NAME_MAX = 100;
const DESCRIPTION_MAX = 1000;

// Předpřipravené SQL dotazy.
const stmt = {
  list: db.prepare('SELECT * FROM places ORDER BY name COLLATE NOCASE'),
  get: db.prepare('SELECT * FROM places WHERE id = ?'),
  insert: db.prepare('INSERT INTO places (name, type, description) VALUES (@name, @type, @description)'),
  update: db.prepare('UPDATE places SET name = @name, type = @type, description = @description WHERE id = @id'),
  remove: db.prepare('DELETE FROM places WHERE id = ?'),
};

// Vrátí { value } s očištěnými daty, nebo { error } s popisem chyby.
function validatePlace(body) {
  if (!body || typeof body !== 'object') return { error: 'Tělo požadavku musí být JSON objekt' };

  const { name, type, description } = body;

  if (typeof name !== 'string' || !name.trim()) return { error: 'Pole "name" je povinné' };
  if (name.trim().length > NAME_MAX) return { error: `Pole "name" může mít nejvýše ${NAME_MAX} znaků` };

  if (!PLACE_TYPES.includes(type)) {
    return { error: `Pole "type" musí být jedno z: ${PLACE_TYPES.join(', ')}` };
  }

  if (description != null && typeof description !== 'string') {
    return { error: 'Pole "description" musí být text' };
  }
  const desc = description?.trim() || null;
  if (desc && desc.length > DESCRIPTION_MAX) {
    return { error: `Pole "description" může mít nejvýše ${DESCRIPTION_MAX} znaků` };
  }

  return { value: { name: name.trim(), type, description: desc } };
}

// Parametr :id musí být kladné celé číslo.
router.param('id', (req, res, next, raw) => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Neplatné ID' });
  }
  req.placeId = id;
  next();
});

router.get('/', (req, res) => {
  res.json(stmt.list.all());
});

router.get('/:id', (req, res) => {
  const place = stmt.get.get(req.placeId);
  if (!place) return res.status(404).json({ error: 'Místo nenalezeno' });
  res.json(place);
});

router.post('/', (req, res) => {
  const { value, error } = validatePlace(req.body);
  if (error) return res.status(400).json({ error });

  const { lastInsertRowid } = stmt.insert.run(value);
  res.status(201).json(stmt.get.get(lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const { value, error } = validatePlace(req.body);
  if (error) return res.status(400).json({ error });

  const { changes } = stmt.update.run({ ...value, id: req.placeId });
  if (!changes) return res.status(404).json({ error: 'Místo nenalezeno' });
  res.json(stmt.get.get(req.placeId));
});

router.delete('/:id', (req, res) => {
  const { changes } = stmt.remove.run(req.placeId);
  if (!changes) return res.status(404).json({ error: 'Místo nenalezeno' });
  res.status(204).end();
});

export default router;
