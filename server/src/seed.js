// Naplní databázi ukázkovými místy (jen pokud je tabulka prázdná).
import db from './db.js';

const SAMPLE_PLACES = [
  { name: 'Budova A', type: 'building', description: 'Hlavní budova s aulou a recepcí' },
  { name: 'Budova B', type: 'building', description: 'Učebny a kanceláře mentorů' },
  { name: 'Kolej Sever', type: 'dorm', description: 'Ubytování pro studenty prvního ročníku' },
  { name: 'Robotická laboratoř', type: 'lab', description: 'Laboratoř v přízemí budovy B' },
  { name: 'Hackathon v aule', type: 'event', description: 'Celodenní akce v aule budovy A' },
];

const { count } = db.prepare('SELECT COUNT(*) AS count FROM places').get();

if (count > 0) {
  console.log(`Databáze už obsahuje ${count} míst, seed přeskočen.`);
} else {
  const insert = db.prepare('INSERT INTO places (name, type, description) VALUES (@name, @type, @description)');
  db.transaction((rows) => rows.forEach((row) => insert.run(row)))(SAMPLE_PLACES);
  console.log(`Vloženo ${SAMPLE_PLACES.length} ukázkových míst.`);
}

db.close();
