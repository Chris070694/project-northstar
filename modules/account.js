/* Anmeldung, Registrierung mit Einladungs-Code und die Admin-Liste.
   Die eigentliche Pruefung passiert in Postgres (Trigger + RLS), nicht nur hier. */

let authMode = 'login';
let inviteCodes = [];

function setAuthMode(mode) {
  authMode = mode === 'register' ? 'register' : 'login';
  $('#authTabLogin')?.classList.toggle('active', authMode === 'login');
  $('#authTabRegister')?.classList.toggle('active', authMode === 'register');
  $('#authTabLogin')?.setAttribute('aria-selected', authMode === 'login' ? 'true' : 'false');
  $('#authTabRegister')?.setAttribute('aria-selected', authMode === 'register' ? 'true' : 'false');
  $('#authRegisterFields')?.classList.toggle('hide', authMode !== 'register');
  const submit = $('#authSubmit');
  if (submit) submit.textContent = authMode === 'register' ? 'Konto anlegen' : 'Anmelden';
  const password = $('#password');
  if (password)
    password.setAttribute(
      'autocomplete',
      authMode === 'register' ? 'new-password' : 'current-password',
    );
  setAuthMessage('');
}

function submitAuth() {
  if (authMode === 'register') return registerWithInvite();
  return login();
}

async function registerWithInvite() {
  const code = $('#inviteCode')?.value?.trim() || '';
  const name = $('#displayName')?.value?.trim() || '';
  const email = $('#email')?.value?.trim() || '';
  const password = $('#password')?.value || '';
  if (code.length < 4) return setAuthMessage('Bitte den Einladungs-Code eingeben.');
  if (name.length < 2) return setAuthMessage('Bitte einen Namen eingeben.');
  if (!email.includes('@')) return setAuthMessage('Bitte eine gültige E-Mail eingeben.');
  if (password.length < 6) return setAuthMessage('Das Passwort braucht mindestens 6 Zeichen.');

  const { data: status, error: checkError } = await sb.rpc('invite_status', { raw_code: code });
  if (checkError) {
    if (typeof isMissingSchemaError === 'function' && isMissingSchemaError(checkError)) {
      setAuthMessage(
        'Einladungen sind noch nicht eingerichtet. Der Admin muss die Migration ausführen.',
      );
      return;
    }
    console.error(checkError);
    setAuthMessage('Der Code konnte nicht geprüft werden.');
    return;
  }
  if (status !== 'ok') {
    setAuthMessage('Dieser Einladungs-Code ist ungültig, widerrufen oder schon benutzt.');
    return;
  }

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { invite_code: code, display_name: name } },
  });
  if (error) {
    setAuthMessage(deutschAuthFehler(error.message));
    return;
  }
  if (!data?.session) {
    setAuthMessage('Konto angelegt. Bitte bestätige die E-Mail, danach kannst du dich anmelden.');
    setAuthMode('login');
  }
}

function inviteStatusLabel(row) {
  if (row.revoked_at) return 'Widerrufen';
  if (row.redeemed_at) return 'Eingelöst';
  return 'Offen';
}

function renderInviteList() {
  const box = $('#inviteList');
  if (!box) return;
  if (!inviteCodes.length) {
    box.innerHTML = '<p class="sub">Noch kein Code. Erzeuge den ersten und schick ihn weiter.</p>';
    return;
  }
  box.innerHTML = inviteCodes
    .map(row => {
      const who = row.redeemed_email ? escapeHtml(row.redeemed_email) : 'noch niemand';
      const note = row.note ? `<small>${escapeHtml(row.note)}</small>` : '';
      const when = row.redeemed_at
        ? `<small>eingelöst ${escapeHtml(String(row.redeemed_at).slice(0, 10))}</small>`
        : '';
      const revoke =
        !row.redeemed_at && !row.revoked_at
          ? `<button class="btn" type="button" onclick="revokeInviteCode('${escapeHtml(row.id)}')">Widerrufen</button>`
          : '';
      return `<article class="invite-row">
        <div>
          <b>${escapeHtml(row.code)}</b>
          ${note}
          <small>${escapeHtml(inviteStatusLabel(row))} · ${who}</small>
          ${when}
        </div>
        <div class="invite-actions">
          <button class="btn" type="button" onclick="copyInviteCode('${escapeHtml(row.code)}')">Kopieren</button>
          ${revoke}
        </div>
      </article>`;
    })
    .join('');
}

async function renderInviteAdmin() {
  const box = $('#inviteAdmin');
  if (!box) return;
  const admin = Boolean(currentProfile?.is_admin);
  box.classList.toggle('hide', !admin);
  if (!admin || currentProfile?.legacy) {
    if (admin && currentProfile?.legacy) {
      const msg = $('#inviteMsg');
      if (msg)
        msg.textContent =
          'Die Einladungs-Tabelle fehlt noch. Bitte die SQL-Migration einmal im Supabase-SQL-Editor ausführen.';
    }
    return;
  }
  const { data, error } = await sb
    .from('invite_codes')
    .select('id,code,note,created_at,revoked_at,redeemed_at,redeemed_email')
    .order('created_at', { ascending: false });
  if (error) {
    if (typeof isMissingSchemaError === 'function' && isMissingSchemaError(error)) return;
    console.error(error);
    const msg = $('#inviteMsg');
    if (msg) msg.textContent = 'Einladungen konnten nicht geladen werden.';
    return;
  }
  inviteCodes = data || [];
  renderInviteList();
}

async function createInviteCode() {
  const note = $('#inviteNote')?.value?.trim() || '';
  const msg = $('#inviteMsg');
  const { data, error } = await sb.rpc('create_invite_code', { note });
  if (error) {
    console.error(error);
    if (msg) msg.textContent = deutschAuthFehler(error.message);
    return;
  }
  if (data?.code) {
    inviteCodes = [data, ...inviteCodes.filter(row => row.id !== data.id)];
    renderInviteList();
    if ($('#inviteNote')) $('#inviteNote').value = '';
    await copyInviteCode(data.code);
    if (msg) msg.textContent = `Code ${data.code} erzeugt und kopiert.`;
  }
}

async function copyInviteCode(code) {
  const text = String(code || '');
  const msg = $('#inviteMsg');
  try {
    await navigator.clipboard.writeText(text);
    if (msg) msg.textContent = 'Code kopiert.';
  } catch (error) {
    if (msg) msg.textContent = `Kopieren nicht möglich. Code: ${text}`;
  }
}

async function revokeInviteCode(id) {
  const { error } = await sb.rpc('revoke_invite_code', { invite_id: id });
  if (error) {
    console.error(error);
    const msg = $('#inviteMsg');
    if (msg) msg.textContent = 'Widerrufen hat nicht geklappt.';
    return;
  }
  await renderInviteAdmin();
  const msg = $('#inviteMsg');
  if (msg) msg.textContent = 'Code widerrufen.';
}
