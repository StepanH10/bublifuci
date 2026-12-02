// Vstupní bod frontendu: výpis míst a formulář pro přidání nového.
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

// Vytvoří <li> pro jedno místo (textContent = bezpečné proti XSS).
function renderPlace(place) {
  const li = document.createElement('li');
  li.className = 'place';

  const title = document.createElement('h3');
  title.textContent = place.name;

  const badge = document.createElement('span');
  badge.className = `badge badge--${place.type}`;
  badge.textContent = TYPE_LABELS[place.type] ?? place.type;
  title.append(' ', badge);

  li.append(title);

  if (place.description) {
    const desc = document.createElement('p');
    desc.textContent = place.description;
    li.append(desc);
  }

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'place__delete';
  del.textContent = 'Smazat';
  del.setAttribute('aria-label', `Smazat ${place.name}`);
  del.addEventListener('click', () => removePlace(place));
  li.append(del);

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
    await loadPlaces();
  } catch (err) {
    statusEl.textContent = `Smazání se nezdařilo: ${err.message}`;
  }
}

// Odeslání formuláře -> POST /api/places -> obnovení seznamu.
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));

  messageEl.className = 'message';
  try {
    const created = await api.createPlace(data);
    form.reset();
    messageEl.textContent = `Místo „${created.name}“ bylo přidáno.`;
    messageEl.classList.add('message--success');
    await loadPlaces();
  } catch (err) {
    messageEl.textContent = err.message;
    messageEl.classList.add('message--error');
  }
});

loadPlaces();
