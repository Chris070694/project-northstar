const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
const backup=fs.readFileSync(path.join(root,'modules/backup.js'),'utf8');

assert.doesNotMatch(index,/Project Northstar/i);
assert.match(index,/<title>Chrova<\/title>/);
assert.match(index,/apple-mobile-web-app-title" content="Chrova"/);
assert.match(index,/class="brand">[\s\S]*?<span>Chrova<\/span\s*><small>Personal OS<\/small>/);
assert.equal(manifest.name,'Chrova');
assert.equal(manifest.short_name,'Chrova');
assert.match(backup,/app:\s*'CPRB OS'/);

console.log('Chrova branding is consistent: OK');
