/* Anzeigename und Einladungscodes. Der Name steht in profiles und in den
   Nutzer-Metadaten, damit die Begrüßung auch ohne extra Abfrage da ist. */

let accountDisplayName = '';
let accountIsOwner = null;

function accountInitials(name, email) {
  const source = String(name || email || '').trim();
  const parts = source.split(/[\s@._+-]+/).filter(Boolean);
  const letters = (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
  return (letters || '?').toUpperCase();
}

async function loadAccount() {
  accountDisplayName = String(currentUser?.user_metadata?.display_name || '').trim();
  accountIsOwner = null;
  if (!currentUser?.id || typeof sb === 'undefined' || !sb) return;
  const { data, error } = await sb
    .from('profiles')
    .select('display_name, is_owner')
    .eq('user_id', currentUser.id)
    .maybeSingle();
  if (error) {
    if (!isMissingPublicTable(error)) console.error(error);
    return;
  }
  if (!data) return;
  accountDisplayName = String(data.display_name || accountDisplayName || '').trim();
  accountIsOwner = Boolean(data.is_owner);
  renderAccountPanel();
}

function renderAccountPanel() {
  const nameInput = $('#accountDisplayName');
  if (nameInput && document.activeElement !== nameInput) nameInput.value = accountDisplayName || '';
  const avatar = $('#accountAvatar');
  if (avatar) avatar.textContent = accountInitials(accountDisplayName, currentUser?.email);
  const invites = $('#accountInvites');
  if (invites) invites.classList.toggle('hide', accountIsOwner !== true);
  if (accountIsOwner === true) loadInvites();
}

async function saveDisplayName() {
  const input = $('#accountDisplayName');
  const msg = $('#accountNameMsg');
  const name = String(input?.value || '')
    .trim()
    .slice(0, 40);
  if (!name) {
    if (msg) msg.textContent = 'Trag einen Namen ein.';
    return;
  }
  const { error } = await sb
    .from('profiles')
    .update({ display_name: name })
    .eq('user_id', currentUser.id);
  if (error) {
    if (msg) {
      msg.textContent = isMissingPublicTable(error)
        ? 'Die Namens-Tabelle fehlt noch. Die SQL-Datei in Supabase muss einmal laufen.'
        : error.message;
    }
    return;
  }
  const meta = await sb.auth.updateUser({ data: { display_name: name } });
  if (meta.error) console.error(meta.error);
  accountDisplayName = name;
  renderAccountPanel();
  if (typeof renderHomeBento === 'function') renderHomeBento();
  if (msg) msg.textContent = 'Gespeichert. Die Begrüßung nutzt jetzt diesen Namen.';
}

function inviteCodeValue() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map(byte => alphabet[byte % alphabet.length]).join('');
}

async function createInvite() {
  const msg = $('#inviteMsg');
  if (accountIsOwner !== true) return;
  const email = String($('#inviteEmail')?.value || '').trim();
  const code = inviteCodeValue();
  const row = { code, created_by: currentUser.id };
  if (email) row.email = email;
  const { error } = await sb.from('invites').insert(row);
  if (error) {
    if (msg) {
      msg.textContent = isMissingPublicTable(error)
        ? 'Die Einladungs-Tabelle fehlt noch. Die SQL-Datei in Supabase muss einmal laufen.'
        : error.message;
    }
    return;
  }
  if ($('#inviteEmail')) $('#inviteEmail').value = '';
  if (msg)
    msg.textContent = 'Code ' + code + ' — schick ihn deinem Freund. Er gilt 90 Tage, einmal.';
  await loadInvites();
}

async function loadInvites() {
  const list = $('#inviteList');
  if (!list || accountIsOwner !== true) return;
  const { data, error } = await sb
    .from('invites')
    .select('id, code, email, expires_at, used_at')
    .order('created_at', { ascending: false });
  if (error) {
    if (!isMissingPublicTable(error)) console.error(error);
    return;
  }
  const rows = data || [];
  if (!rows.length) {
    list.innerHTML = '<p class="sub">Noch kein Code. Erzeug einen und schick ihn weiter.</p>';
    return;
  }
  list.innerHTML = rows
    .map(row => {
      const used = row.used_at ? 'benutzt' : 'offen';
      const who = row.email ? ' · ' + escapeHtml(row.email) : '';
      return (
        '<div class="invite-row"><code>' +
        escapeHtml(row.code) +
        '</code><span>' +
        escapeHtml(used) +
        who +
        '</span>' +
        (row.used_at
          ? ''
          : '<button type="button" class="btn" onclick="copyInvite(\'' +
            row.code +
            '\')">Kopieren</button><button type="button" class="btn" onclick="deleteInvite(\'' +
            row.id +
            '\')">Löschen</button>') +
        '</div>'
      );
    })
    .join('');
}

async function copyInvite(code) {
  try {
    await navigator.clipboard.writeText(code);
    const msg = $('#inviteMsg');
    if (msg) msg.textContent = 'Code kopiert.';
  } catch (err) {
    const msg = $('#inviteMsg');
    if (msg) msg.textContent = 'Kopieren ging nicht. Schreib den Code ab: ' + code;
  }
}

async function deleteInvite(id) {
  if (!id || accountIsOwner !== true) return;
  const { error } = await sb.from('invites').delete().eq('id', id);
  if (error) console.error(error);
  await loadInvites();
}
