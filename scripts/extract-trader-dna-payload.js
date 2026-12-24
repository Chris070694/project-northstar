#!/usr/bin/env node
/* Liest eine aeltere modules/trader-dna.js von stdin oder aus einer Datei
   und schreibt das private JSON-Payload nach stdout.
   Das Skript enthaelt selbst keine persoenlichen Werte. */

const fs = require('fs');
const vm = require('vm');

function readSource() {
  const file = process.argv[2];
  if (file) return fs.readFileSync(file, 'utf8');
  return fs.readFileSync(0, 'utf8');
}

function grab(src, fnName) {
  const start = src.indexOf('function ' + fnName);
  if (start < 0) throw new Error('Funktion fehlt: ' + fnName);
  const next = src.indexOf('\nfunction ', start + 1);
  return src.slice(start, next < 0 ? src.length : next);
}

function extractArrayLiteral(block, marker) {
  const at = block.indexOf(marker);
  if (at < 0) throw new Error('Abschnitt fehlt: ' + marker);
  const open = block.indexOf('[', at);
  if (open < 0) throw new Error('Liste fehlt: ' + marker);
  let depth = 0;
  for (let i = open; i < block.length; i += 1) {
    const ch = block[i];
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) return block.slice(open, i + 1);
    }
  }
  throw new Error('Liste unvollstaendig: ' + marker);
}

function evalLiteral(literal, sandbox) {
  const ctx = { ...sandbox };
  vm.createContext(ctx);
  return vm.runInContext('(' + literal + ')', ctx);
}

function extractPayload(src) {
  const sandbox = {
    console,
    TDNA_MINUS: '\u2212',
    TDNA_DASH: '\u2013',
    escapeHtml: value => String(value ?? ''),
    $: () => null,
    document: { getElementById: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {} },
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const farbenRaw = vm.runInContext('TDNA_FARBEN', sandbox);
  if (!Array.isArray(farbenRaw) || !farbenRaw.length) {
    throw new Error('TDNA_FARBEN fehlt in der Quelle.');
  }
  const farben = farbenRaw.map(row => ({
    slug: String(row.slug || ''),
    ausdruck: Number(row.ausdruck),
    anteil: String(row.anteil || ''),
    widerstand: Number(row.widerstand),
    umfeld: Number(row.umfeld),
  }));

  const profil = grab(src, 'traderDnaProfilHtml');
  const passung = grab(src, 'traderDnaPassungHtml');
  const psyche = grab(src, 'traderDnaPsycheHtml');
  const shell = grab(src, 'traderDnaShellHtml');

  const profilRows = evalLiteral(extractArrayLiteral(profil, 'traderDnaRows('), sandbox);
  const passungRows = evalLiteral(extractArrayLiteral(passung, 'const rows ='), sandbox);
  const psycheFallen = evalLiteral(extractArrayLiteral(psyche, 'const fallen ='), sandbox);

  const profilNoteMatch = profil.match(/tdna-note">([^<]+)</);
  const passungNoteMatch = passung.match(/tdna-note">([^<]+)</);
  const headingMatch = shell.match(/Dein Awareness-Profil \(([^)]+)\)/);
  const captionMatch = shell.match(/Dein Awareness-Profil \([^)]+\)',\s*'([^']+)'/);
  const fazitLeadMatch = shell.match(/traderDnaCallout\(\s*'([^']+)',\s*'([^']*)'/);
  const fazitNoteMatch = shell.match(/tdna-note">([^<]*Awareness-Analyse[^<]*)</);
  const sourceMatch = shell.match(/<li>(TradeTheTraders[\s\S]*?)<\/li>/);
  const passungHeadingMatch = shell.match(/traderDnaCard\(\s*'tdna-passung',\s*'([^']+)'/);
  const psycheHeadingMatch = shell.match(/traderDnaCard\(\s*'tdna-psyche',\s*'([^']+)'/);

  if (!headingMatch || !fazitLeadMatch || !sourceMatch) {
    throw new Error('Persoenliche Texte konnten nicht vollstaendig gelesen werden.');
  }

  return {
    v: 1,
    analyzedOn: headingMatch[1],
    profilHeading: 'Dein Awareness-Profil (' + headingMatch[1] + ')',
    profilCaption: captionMatch ? captionMatch[1] : '',
    profilRows,
    profilNote: profilNoteMatch ? profilNoteMatch[1] : '',
    fazitLead: fazitLeadMatch[1],
    fazitBody: fazitLeadMatch[2],
    fazitNote: fazitNoteMatch ? fazitNoteMatch[1] : '',
    passungHeading: passungHeadingMatch ? passungHeadingMatch[1] : 'Avatar-Passung',
    passungRows,
    passungNote: passungNoteMatch ? passungNoteMatch[1] : '',
    psycheHeading: psycheHeadingMatch ? psycheHeadingMatch[1] : 'Psychologie-Fallen',
    psycheFallen,
    sourceItem: sourceMatch[1],
    farben,
  };
}

if (require.main === module) {
  try {
    const payload = extractPayload(readSource());
    process.stdout.write(JSON.stringify(payload, null, 2) + '\n');
  } catch (error) {
    console.error(error.message || error);
    process.exit(1);
  }
}

module.exports = { extractPayload };
