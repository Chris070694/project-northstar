const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert');

const read = file => fs.readFileSync(file, 'utf8');
const diary = read('modules/diary.js');
const html = read('index.html');
const sw = read('sw.js');
const app = read('app.js');
const backup = read('modules/backup.js');
const migration = read('supabase/migrations/20261208_diary_v1.sql');

/* Serie und Datum: echte Logik im vm-Context, ohne DOM. */
const context = { localStorage: { getItem: () => null, setItem: () => {} }, $: () => null };
vm.createContext(context);
vm.runInContext(
  diary + '\nglobalThis.api = { diaryStreak, diaryShiftDay, diaryDateKey };',
  context,
);
const { diaryStreak, diaryShiftDay, diaryDateKey } = context.api;

assert.strictEqual(diaryShiftDay('2026-03-01', -1), '2026-02-28', 'Monatswechsel rückwärts');
assert.strictEqual(diaryShiftDay('2026-12-31', 1), '2027-01-01', 'Jahreswechsel vorwärts');
assert.strictEqual(diaryDateKey(new Date(2026, 0, 5)), '2026-01-05', 'Datum mit führender Null');
assert.strictEqual(diaryStreak([], '2026-12-08'), 0, 'Leer = 0');
assert.strictEqual(
  diaryStreak(['2026-12-08', '2026-12-07', '2026-12-06'], '2026-12-08'),
  3,
  'Heute zählt mit',
);
assert.strictEqual(
  diaryStreak(['2026-12-07', '2026-12-06'], '2026-12-08'),
  2,
  'Heute noch offen: Serie läuft bis gestern weiter',
);
assert.strictEqual(
  diaryStreak(['2026-12-08', '2026-12-06'], '2026-12-08'),
  1,
  'Lücke beendet die Serie',
);

/* Einbau */
assert.match(html, /<section id="diary" class="page/, 'Seite fehlt');
assert.match(html, /data-page="diary"/, 'Navigation fehlt');
assert.match(html, /id="diaryCanvas"/, 'Canvas fehlt');
assert.match(html, /modules\/diary\.js\?v=\d+/, 'Script-Tag fehlt');
assert.match(html, /styles-diary\.css\?v=\d+/, 'CSS fehlt');
assert.match(sw, /modules\/diary\.js\?v=\d+/, 'Service Worker kennt diary.js nicht');
assert.match(sw, /styles-diary\.css\?v=\d+/, 'Service Worker kennt styles-diary.css nicht');
assert.match(app, /loadDiary\(\)/, 'loadDiary fehlt in loadAll');
assert.match(app, /renderDiary\(\)/, 'renderDiary fehlt in loadAll');
assert.match(backup, /name:\s*'diary_pages'/, 'Backup kennt diary_pages nicht');

/* Migration */
assert.match(migration, /create table if not exists public\.diary_pages/);
assert.match(migration, /enable row level security/);
assert.match(migration, /unique index if not exists diary_pages_user_day_idx/);
assert.match(migration, /pg_notify\('pgrst',\s*'reload schema'\)/);

/* Erinnerung 18:30 */
const reminder = read('supabase/functions/smart-reminder/index.ts');
const reminders = read('modules/reminders.js');
assert.match(migration, /add column if not exists diary_time time not null default '18:30'/);
assert.match(reminder, /function dueDiaryReminders/);
assert.match(
  reminder,
  /writtenDays\.has\(clock\.date\)/,
  'Erinnerung muss geschriebene Tage überspringen',
);
assert.match(reminder, /from\('diary_pages'\)/);
assert.match(reminders, /diary_time:\s*\$\('#diaryReminderTime'\)\.value/);
assert.match(html, /id="diaryReminderTime"/);

/* Speichern: JSON muss in den Bucket dürfen, Fehler werden wiederholt */
const mediaJson = read('supabase/migrations/20261208_media_json.sql');
assert.match(mediaJson, /application\/json/, 'Bucket muss JSON erlauben');
assert.match(
  diary,
  /diarySaveTimer\s*=\s*setTimeout\(saveDiary,\s*8000\)/,
  'Kein neuer Versuch nach Fehler',
);
assert.match(diary, /async function shrinkDiaryImage/, 'Bilder werden nicht verkleinert');

/* An Claude schicken */
const claudeMigration = read('supabase/migrations/20261209_diary_claude.sql');
assert.match(claudeMigration, /add column if not exists claude_text text/);
assert.match(claudeMigration, /pg_notify\('pgrst',\s*'reload schema'\)/);
assert.match(diary, /async function sendDiaryToClaude/);
assert.match(html, /onclick="sendDiaryToClaude\(\)"/);
const plain = vm.runInContext(
  "diaryPlainText({ items: [{ type: 'text', x: 0, y: 200, text: 'zwei' }, { type: 'stroke', points: [] }, { type: 'text', x: 0, y: 10, text: ' eins ' }] })",
  context,
);
assert.strictEqual(plain, 'eins\n\nzwei', 'Text wird von oben nach unten gelesen');

/* Nutzereingaben im HTML escapen */
assert.match(diary, /escapeHtml\(diaryDayLabel\(page\.day\)\)/);

console.log('diary.test.js: alles grün');
