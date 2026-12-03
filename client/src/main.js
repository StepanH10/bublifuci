// Vstupní bod frontendu: výpis míst jako karet a formulář pro přidání nového.
import './styles/main.scss';
import { api } from './api.js';

const TYPE_LABELS = {
  building: 'Budova',
  dorm: 'Kolej',
  lab: 'Laboratoř',
  event: 'Akce',
};

const listEl = document.querySelector('#places-list');
const statusEl = document.querySelector('#places-status');
const form = document.querySelector('#place-form');
const messageEl = document.querySelector('#form-message');
const placesHeading = document.querySelector('#places-heading');

// Pomocník pro vytvoření elementu s třídou a textem (textContent = bezpečné proti XSS).
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// Karta místa podle komponenty „Place card“ z Figmy.
function renderPlace(place) {
  const typeLabel = TYPE_LABELS[place.type] ?? place.type;

  const card = el('article', 'place-card');
  card.setAttribute('aria-label', place.name);

  // Ikona: první písmeno názvu jako „kód budovy“
  const icon = el('div', 'place-card__icon', place.name.trim().charAt(0).toUpperCase());
  icon.setAttribute('aria-hidden', 'true');

  const text = el('div', 'place-card__text');
  text.append(
    el('h3', 'place-card__name', place.name),
    el('p', 'place-card__meta', place.description || typeLabel),
  );

  const del = el('button', 'button button--ghost button--sm place-card__action', 'Smazat');
  del.type = 'button';
  del.setAttribute('aria-label', `Smazat ${place.name}`);
  del.addEventListener('click', () => removePlace(place));

  const aside = el('div', 'place-card__aside');
  aside.append(el('span', 'place-card__tag', typeLabel), del);

  card.append(icon, text, aside);

  const li = el('li');
  li.append(card);
  return li;
}

// Načte místa z API a vykreslí je.
async function loadPlaces() {
  try {
    const places = await api.listPlaces();
    listEl.replaceChildren(...places.map(renderPlace));
    statusEl.textContent = places.length ? '' : 'Zatím tu nejsou žádná místa.';
  } catch (err) {
    statusEl.textContent = `Nepodařilo se načíst místa: ${err.message}`;
  }
}

async function removePlace(place) {
  if (!confirm(`Opravdu smazat „${place.name}“?`)) return;
  try {
    await api.deletePlace(place.id);
    showMessage(`Místo „${place.name}“ bylo smazáno.`);
    await loadPlaces();
    // Smazaná karta zmizela – fokus přesuneme na nadpis seznamu
    placesHeading.focus();
  } catch (err) {
    statusEl.textContent = `Smazání se nezdařilo: ${err.message}`;
  }
}

// --- Stavy formuláře ---
function setFieldError(field, hasError) {
  const wrapper = form.querySelector(`[data-field="${field}"]`);
  if (!wrapper) return;
  wrapper.classList.toggle('input--error', hasError);
  wrapper.querySelector('.input__control').setAttribute('aria-invalid', String(hasError));
}

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.className = `form-message${isError ? ' form-message--error' : ''}`;
}

// Při psaní chybu u pole zrušíme
form.addEventListener('input', (event) => {
  const field = event.target.closest('[data-field]')?.dataset.field;
  if (field) setFieldError(field, false);
});

// Odeslání formuláře -> POST /api/places -> obnovení seznamu.
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));

  setFieldError('name', false);
  setFieldError('description', false);

  // Rychlá kontrola na klientu, zbytek validuje server
  if (!data.name.trim()) {
    setFieldError('name', true);
    showMessage('Vyplň název místa.', true);
    form.elements.name.focus();
    return;
  }

  try {
    const created = await api.createPlace(data);
    form.reset();
    showMessage(`Místo „${created.name}“ bylo přidáno.`);
    await loadPlaces();
  } catch (err) {
    // Chyba ze serveru zmiňuje název pole, např. Pole "name" je povinné
    const field = ['name', 'description'].find((f) => err.message.includes(`"${f}"`));
    if (field) setFieldError(field, true);
    showMessage(err.message, true);
  }
});

// Zavolá GET /api/v1/health a zobrazí odpověď jako „Status: OK“.
async function loadHealth() {
  const healthEl = document.querySelector('#health-status');
  try {
    const data = await api.health(); // { status: 'ok' }
    healthEl.textContent = `Status: ${data.status.toUpperCase()}`;
  } catch {
    healthEl.textContent = 'Status: nedostupný';
  }
}

loadPlaces();
loadHealth();
