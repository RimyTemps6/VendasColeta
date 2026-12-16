const emulator = ['localhost', '127.0.0.1'].includes(location.hostname)
  && new URLSearchParams(location.search).get('emulador') === '1';
const cfgErr = typeof firebase === 'undefined' || typeof FIREBASE_CONFIG === 'undefined';
if (!cfgErr) firebase.initializeApp(emulator ? {
  apiKey: 'demo-key', projectId: 'demo-tia-tay', authDomain: 'demo-tia-tay.firebaseapp.com'
} : FIREBASE_CONFIG);
const auth = cfgErr ? null : firebase.auth();
const cloud = cfgErr ? null : firebase.firestore();
if (emulator && auth) {
  auth.useEmulator('http://127.0.0.1:9099', {disableWarnings: true});
  cloud.useEmulator('127.0.0.1', 8080);
}
const company = id => cloud.collection('clinics').doc(id);
const account = id => cloud.collection('accounts').doc(id);
const codeRef = code => cloud.collection('teamCodes').doc(code);
const fs = cloud && {
  collection: name => company(clinic.id).collection(name),
  batch: () => cloud.batch(),
  runTransaction: fn => cloud.runTransaction(fn)
};

const guestAreas = {inicio:'Início', 'guest-agenda':'Agenda', 'guest-patients':'Pacientes',
  'guest-reports':'Relatórios', 'guest-notices':'Avisos'};
const icons = {
  inicio:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 21v-8h6v8',
  leader:'M3 21h18 M5 21V8l7-4 7 4v13 M9 21v-5h6v5 M10 10h4 M12 8v4',
  eq:'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M20 21v-2a4 4 0 0 0-3-4 M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M16 4a3 3 0 0 1 0 6',
  guests:'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2a5 5 0 0 1 5-5h6 M18 14v8 M14 18h8',
  cal:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2m4 0h2m-8 3h2',
  pac:'M6 4h12v16H6z M9 8h6 M9 12h6 M9 16h4',
  ses:'M4 12h4l3-7 4 14 2-7h3', gra:'M4 4v16h16 M8 16v-4 M12 16V8 M16 16v-6',
  rel:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  assessments:'M8 5H5v16h14V5h-3 M8 3h8v5H8z M8 13l2 2 4-4 M8 18h8',
  avi:'M4 11v5h4l9 4V6l-9 5z M8 16l2 5 M20 10v6',
  cha:'M4 4h16v12H9l-5 4z M8 9h8 M8 12h5',
  pto:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l4 2',
  raf:'M12 3v3 M5 7h14v12H5z M8 12h1 M15 12h1 M9 16h6 M3 10v5 M21 10v5',
  dash:'M4 4h7v6H4z M15 4h5v10h-5z M4 14h7v6H4z M15 18h5v2h-5z',
  pnl:'M3 5h18v12H3z M8 21h8 M12 17v4',
  dad:'M4 6c0-4 16-4 16 0s-16 4-16 0z M4 6v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0',
  copy:'M8 8h12v12H8z M4 16V4h12', arrow:'M4 12h15 M13 6l6 6-6 6',
  volume:'M3 9h4l5-4v14l-5-4H3z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6m0-6-5 6',
  stop:'M6 6h12v12H6z', play:'M8 5l12 7-12 7z', pause:'M8 5v14m8-14v14',
  prev:'M5 5v14m14-14L8 12l11 7z', next:'M19 5v14M5 5l11 7-11 7z',
  marker:'M4 16l9-9 5 5-9 9H4zm9-9 3-3 5 5-3 3', alert:'M12 3 2 21h20z M12 9v5m0 3v1'
};
const guestIcon = {'guest-agenda':'cal','guest-patients':'pac','guest-reports':'rel','guest-notices':'avi'};
const icon = name => `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[guestIcon[name] || name] || icons.arrow}"/></svg>`;
const googleIcon = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.7 3-4.3 3-7.5Z"/><path fill="#34a853" d="M12 22c2.7 0 5-.9 6.6-2.3l-3.2-2.6c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#fbbc05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9Z"/><path fill="#ea4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.5l3.3 2.6A6 6 0 0 1 12 6Z"/></svg>';

let clinic = null, teamCode = '', applications = [], visitors = [];
let authMode = '', authDraft = {}, authBusy = false, waiting = null, signedAccount = null;
let identityStops = [], identityRevision = 0, accessTimer = 0;
let credentials = null, accessMessage = '', guestReport = null, issuingAccess = false;

function randomHex(size) {
  return Array.from(crypto.getRandomValues(new Uint8Array(size)), b => b.toString(16).padStart(2, '0')).join('');
}
const passwordAddress = login => login + '@acesso.tiatay.invalid';
const profileDoc = (id, name, r) => ({k:id, name, show:name, r, foto:''});
const authLogo = () => '<span class="logo hero" role="img" aria-label="Tia Tay"></span>';

function vAuth() {
  const shell = (title, body) => `<div class="commercial-auth">${authLogo()}<h1>${title}</h1>${body}</div>`;
  const message = `<p class="am" role="status">${esc(authMsg)}</p>`;
  const back = '<button class="lnk" type="button" data-action="auth-back">Voltar</button>';
  if (cfgErr) return shell('Tia Tay Coleta', '<p class="am">Não foi possível carregar o Firebase. Verifique a conexão e recarregue.</p>');
  if (booting) return shell('Tia Tay Coleta', '<p class="mu" role="status">Carregando sua conta…</p>');
  if (waiting) {
    const denied = waiting.status === 'rejected';
    return shell(denied ? 'Solicitação recusada' : 'Solicitação enviada', `<div class="card">
      <p>${denied ? 'A liderança da clínica recusou seu pedido.' : 'Aguarde a aprovação da liderança. Assim que seu acesso for liberado, você poderá entrar com a conta Google vinculada.'}</p>
      ${message}<div class="row"><button class="btn" type="button" data-action="sign-out">Sair</button><button class="btn" type="button" data-action="cancel-request" ${authBusy?'disabled':''}>${denied?'Fazer nova solicitação':'Cancelar solicitação'}</button></div></div>`);
  }
  if (authMode === 'name' || authMode === 'details') {
    const leader = authDraft.role === 'leader', name = authMode === 'name';
    const label = name ? 'Seu nome' : leader ? 'Nome da clínica' : 'ID da equipe';
    return shell(leader ? 'Cadastrar como líder' : 'Cadastrar como membro', `<form class="card" data-form="registration">
      <label for="signup-field">${label}</label><input id="signup-field" name="value" required minlength="${name || leader ? 2 : 16}" maxlength="${name || leader ? 100 : 32}" value="${esc(name?authDraft.name||'':authDraft.detail||'')}" ${name?'autocomplete="name"':leader?'autocomplete="organization"':'autocomplete="off" spellcheck="false" autocapitalize="characters"'}>
      ${!name && !leader ? '<p class="mu">Peça o ID a quem lidera sua equipe.</p>' : ''}${message}
      <button type="submit" class="btn pr big with-icon" ${authBusy?'disabled':''}>${name ? 'Continuar '+icon('arrow') : googleIcon+' Escolher conta Google'}</button>${back}
    </form>`);
  }
  if (authMode === 'visitor') return shell('Entrar como visitante', `<form class="card" data-form="visitor-login">
    <p class="mu">Use as credenciais geradas pela liderança da clínica.</p>
    <label for="visitor-login">Nome de usuário</label><input id="visitor-login" name="login" autocomplete="username" autocapitalize="none" required>
    <label for="visitor-password">Senha</label><input id="visitor-password" name="password" type="password" autocomplete="current-password" required>
    ${message}<button class="btn pr big" type="submit" ${authBusy?'disabled':''}>Entrar</button>${back}</form>`);
  return shell('Tia Tay Coleta', `<div class="card"><button class="btn big with-icon" data-action="google-login" ${authBusy?'disabled':''}>${googleIcon} Entrar com Google</button>${message}
    <div class="auth-options">
      <button class="account-option" data-action="start-signup" data-role="leader">${icon('leader')}<span><b>Cadastrar como líder</b><small>Crie uma clínica e gerencie sua equipe.</small></span>${icon('arrow')}</button>
      <button class="account-option" data-action="start-signup" data-role="member">${icon('eq')}<span><b>Cadastrar como membro</b><small>Solicite acesso a uma clínica com o ID da equipe.</small></span>${icon('arrow')}</button>
      <button class="account-option" data-action="visitor-login">${icon('guests')}<span><b>Entrar como visitante</b><small>Acesse com usuário e senha.</small></span>${icon('arrow')}</button>
    </div></div>`);
}

const normalizeCode = value => value.toUpperCase().replace(/[\s-]/g, '');
async function register(person) {
  const locator = account(person.uid);
  if ((await locator.get({source:'server'})).exists) return;
  const createdAt = firebase.firestore.FieldValue.serverTimestamp();
  const batch = cloud.batch();
  if (authDraft.role === 'leader') {
    const ref = company(person.uid), code = randomHex(8).toUpperCase();
    batch.set(ref, {owner:person.uid, name:authDraft.detail, createdAt});
    batch.set(codeRef(code), {clinicId:ref.id});
    batch.set(ref.collection('settings').doc('team'), {code});
    batch.set(ref.collection('users').doc(person.uid), profileDoc(person.uid, authDraft.name, 'a'));
    batch.set(locator, {clinicId:ref.id});
  } else {
    const code = normalizeCode(authDraft.detail);
    if (!/^[A-F0-9]{16}$/.test(code)) throw new Error('Confira o ID da equipe e tente novamente.');
    const invitation = await codeRef(code).get({source:'server'});
    if (!invitation.exists) throw new Error('ID da equipe inválido. Confira com a liderança.');
    const clinicId = invitation.data().clinicId;
    batch.set(company(clinicId).collection('requests').doc(person.uid), {
      name:authDraft.name, status:'pending', code, createdAt
    });
    batch.set(locator, {clinicId});
  }
  await batch.commit();
}

async function authenticate(kind, fields) {
  if (authBusy) return;
  authBusy = true;
  authMsg = 'Conectando…';
  render();
  try {
    if (kind === 'visitor') {
      const login = String(fields.get('login')).trim().toLowerCase();
      if (!/^(?:vis|resp)-[a-f0-9]{16}$/.test(login)) throw new Error('Usuário ou senha incorretos.');
      await auth.signInWithEmailAndPassword(passwordAddress(login), String(fields.get('password')));
    } else {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      const {user: person} = await auth.signInWithPopup(provider);
      if (kind === 'register') await register(person);
    }
    authMsg = '';
  } catch (error) {
    authMsg = ({
      'auth/popup-closed-by-user':'A seleção da conta foi cancelada.',
      'auth/popup-blocked':'Permita o pop-up do Google no navegador.',
      'auth/unauthorized-domain':'Este endereço precisa ser autorizado no Firebase Authentication.',
      'auth/operation-not-allowed':'Este tipo de acesso precisa ser ativado no Firebase Authentication.',
      'auth/network-request-failed':'Confira a conexão com a internet.',
      'auth/invalid-credential':'Usuário ou senha incorretos.',
      'auth/user-not-found':'Usuário ou senha incorretos.',
      'auth/wrong-password':'Usuário ou senha incorretos.'
    })[error.code] || (error.code ? 'Não foi possível entrar. Tente novamente.' : error.message);
    if (auth.currentUser) await auth.signOut();
    return;
  } finally {
    authBusy = false;
    booting = false;
    render();
  }
  watchIdentity(auth.currentUser);
}

function resetAccess() {
  identityStops.splice(0).forEach(stop => stop());
  clearTimeout(accessTimer);
  stopAll();
  patientQuery = '';
  user = null;
  clinic = null;
  teamCode = '';
  waiting = null;
  signedAccount = null;
  applications = [];
  visitors = [];
  credentials = null;
  accessMessage = '';
  guestReport = null;
  db = EMPTY();
  ses = null;
  cur = null;
  eg = null;
}

async function watchIdentity(person) {
  if (authBusy) return;
  const revision = ++identityRevision;
  resetAccess();
  booting = !!person;
  render();
  if (!person) return;
  const current = () => revision === identityRevision;
  const exit = reason => {
    if (!current()) return;
    authMsg = reason;
    auth.signOut().catch(erro);
  };
  try {
    const link = account(person.uid);
    const snapshot = await link.get({source:'server'});
    if (!current()) return;
    if (!snapshot.exists) {
      exit(person.providerData.some(p => p.providerId === 'google.com')
        ? 'Esta conta Google ainda não tem cadastro. Escolha líder ou membro para se cadastrar.'
        : 'Esta conta está sem acesso ativo.');
      return;
    }
    const ref = company(snapshot.data().clinicId), profile = ref.collection('users').doc(person.uid);
    signedAccount = {link, ref, profile};
    const request = ref.collection('requests').doc(person.uid);
    let requestStop = null;
    identityStops.push(profile.onSnapshot({includeMetadataChanges:true}, async snap => {
      if (!current() || snap.metadata.fromCache) return;
      try {
        clearTimeout(accessTimer);
        if (!snap.exists) {
          if (user || person.providerData.some(p => p.providerId === 'password')) {
            exit('Esta conta está sem acesso ativo.');
            return;
          }
          if (!requestStop) {
            requestStop = request.onSnapshot({includeMetadataChanges:true}, async value => {
              if (!current() || user || value.metadata.fromCache) return;
              if (!value.exists) {
                if (!authBusy && !(await profile.get({source:'server'}).catch(() => null))?.exists) exit('Esta conta está sem acesso ativo.');
                return;
              }
              waiting = value.data();
              booting = false;
              render();
            }, () => exit('Não foi possível verificar a solicitação.'));
            identityStops.push(requestStop);
          }
          return;
        }
        const data = snap.data();
        if (data.r === 'v') {
          const remaining = data.expiresAt.toMillis() - Date.now();
          if (data.revoked || remaining <= 0) { exit('O acesso de visitante expirou ou foi revogado.'); return; }
          const checkExpiry = () => {
            const left = data.expiresAt.toMillis() - Date.now();
            if (left <= 0) exit('O acesso de visitante expirou.');
            else accessTimer = setTimeout(checkExpiry, Math.min(left, 2147483647));
          };
          checkExpiry();
        }
        const info = clinic || {id:ref.id, ...(await ref.get({source:'server'})).data()};
        if (!current() || !info.name) return;
        clinic = info;
        waiting = null;
        if (!user || user.kid?.pid !== data.kid?.pid || user.kid?.uk !== data.kid?.uk) enter(mk(snap.id,data));
      } catch (error) {
        exit('Não foi possível carregar o acesso da clínica.');
      }
    }, () => exit('Não foi possível verificar sua conta. Confira a conexão.')));
  } catch (error) {
    exit('Não foi possível carregar sua conta. Confira a conexão.');
  }
}

async function leaveSite() {
  if (authBusy) return;
  authMsg = '';
  authMode = '';
  authDraft = {};
  await auth.signOut();
}

async function cancelRequest() {
  if (!signedAccount || authBusy || user) return;
  authBusy = true;
  render();
  try {
    const {link, ref} = signedAccount;
    const batch = cloud.batch();
    batch.delete(ref.collection('requests').doc(auth.currentUser.uid));
    batch.delete(link);
    await batch.commit();
    authMsg = '';
    authMode = '';
    authDraft = {};
    await auth.signOut();
  } catch (error) {
    authMsg = 'Não foi possível cancelar. Confira se a liderança já respondeu.';
  } finally {
    authBusy = false;
    if (!auth.currentUser) watchIdentity(null); else render();
  }
}

function startCommercial() {
  const ref = company(clinic.id);
  if (roleOf(user) === 'a') {
    UNS.push(ref.collection('settings').doc('team').onSnapshot(s => {teamCode = s.data()?.code || ''; after();}, erro));
    UNS.push(ref.collection('requests').onSnapshot(s => {applications = s.docs.map(d => ({id:d.id,...d.data()})); after();}, erro));
    UNS.push(ref.collection('users').where('r','==','v').onSnapshot(s => {visitors = s.docs.map(d => ({id:d.id,...d.data()})); after();}, erro));
  }
  if (roleOf(user) === 'v') startGuestData(ref);
}

function vHome() {
  const role = roleOf(user);
  const docs = role === 'a' ? staff().map(member => load(member.k)) : role === 'f' ? [db] : [];
  const currentDay = dkey(new Date());
  const total = key => docs.reduce((sum, record) => sum + (key === 'sessions' ? sTot(record) : record[key].length), 0);
  const stats = role === 'a' || role === 'f' ? [
    ['pac','Pacientes',total('patients'),'pac'], ['ses','Sessões registradas',total('sessions'),'gra'],
    ['cal','Atendimentos de hoje',docs.reduce((sum, data) => sum + data.agenda.filter(item => item.date === currentDay).length, 0),'cal'],
    ...(role === 'a' ? [['eq','Pessoas na equipe',U.length,'eq']] : [])
  ] : [];
  return `<section class="clinic-hero">
    <div class="clinic-hero-icon">${icon('leader')}</div><div><p>Olá, ${esc(user.name)}</p><h1>${esc(clinic.name)}</h1></div>
  </section>
  ${role === 'a' ? `<section class="card team-id"><div class="section-icon">${icon('eq')}</div><div><h2>ID da equipe</h2><code>${teamCode ? teamCode.match(/.{4}/g).join('-') : 'Carregando…'}</code><p class="mu">Compartilhe com quem precisa solicitar acesso.</p></div>
  <button class="btn with-icon" type="button" data-action="copy-team" ${teamCode ? '' : 'disabled'}>${icon('copy')} Copiar ID</button><span id="copy-status" class="sr-only" role="status"></span></section>` : ''}
  <h2 class="summary-title">Informações gerais</h2>
  ${stats.length ? `<div class="summary-grid">${stats.map(([glyph,label,value,page]) => `<button type="button" class="card summary-card" data-a="nav" data-v="${page}"><span class="section-icon">${icon(glyph)}</span><span>${label}<strong>${value}</strong></span></button>`).join('')}</div>`
    : `<div class="card"><p>${role === 'v' ? 'Acesso de visitante até '+esc(dtf(user.expiresAt.toDate()))+'.' : 'Use o menu para acessar as áreas disponíveis para sua conta.'}</p></div>`}
  ${role === 'a' ? `<button class="btn with-icon" data-a="nav" data-v="eq">${icon('eq')} Solicitações pendentes (${applications.filter(a => a.status === 'pending').length})</button>` : ''}`;
}

function vApplications() {
  const pending = applications.filter(item => item.status === 'pending').sort((a,b) => a.name.localeCompare(b.name));
  return `<section class="card"><h3>Solicitações de acesso</h3>
    <p class="am" id="application-status" role="status">${esc(accessMessage)}</p>
    ${pending.map(item => `<form class="request-row" data-form="application" data-id="${esc(item.id)}">
      <b>${esc(item.name)}</b><label>Função ao aprovar<select name="role"><option value="f">Membro</option><option value="s">Secretária</option></select></label>
      <div class="row"><button class="btn pr" name="decision" value="approve">Aprovar</button><button class="btn ce" name="decision" value="reject">Recusar</button></div>
    </form>`).join('') || '<p class="mu">Nenhuma solicitação pendente.</p>'}</section>`;
}

async function decideApplication(form, action) {
  if (roleOf(user) !== 'a') return;
  const id = form.dataset.id, role = new FormData(form).get('role') === 's' ? 's' : 'f';
  const req = fs.collection('requests').doc(id), profile = fs.collection('users').doc(id);
  await cloud.runTransaction(async tx => {
    const request = (await tx.get(req)).data();
    if (request?.status !== 'pending') throw new Error('Solicitação já respondida.');
    if (action === 'approve') {
      tx.set(profile, profileDoc(id, request.name, role));
      tx.delete(req);
    } else tx.update(req, {status:'rejected'});
  });
  accessMessage = action === 'approve' ? 'Acesso aprovado.' : 'Solicitação recusada.';
}

async function issueAccess(name, role, details) {
  if (!user || roleOf(user) !== 'a') return;
  const ref = company(clinic.id);
  const login = (role === 'v' ? 'vis-' : 'resp-') + randomHex(8);
  const password = randomHex(14);
  const existing = firebase.apps.find(app => app.name === 'access');
  const secondary = (existing || firebase.initializeApp(firebase.app().options,'access')).auth();
  if (emulator && !existing) secondary.useEmulator('http://127.0.0.1:9099',{disableWarnings:true});
  await secondary.setPersistence(firebase.auth.Auth.Persistence.NONE);
  const {user: created} = await secondary.createUserWithEmailAndPassword(passwordAddress(login), password);
  try {
    const batch = cloud.batch();
    batch.set(ref.collection('users').doc(created.uid), {
      ...profileDoc(created.uid,name,role), show:login, ...details
    });
    batch.set(account(created.uid), {clinicId:ref.id});
    await batch.commit();
  } catch (error) {
    await created.delete().catch(() => {});
    throw error;
  } finally {
    await secondary.signOut();
  }
  credentials = {login,password};
}

function credentialsCard() {
  return credentials ? `<div class="card issued-access"><h3>Credenciais geradas</h3>
    <dl><dt>Nome de usuário</dt><dd><code>${esc(credentials.login)}</code></dd><dt>Senha</dt><dd><code>${esc(credentials.password)}</code></dd></dl>
    <p class="mu">Copie e envie à pessoa. A senha só aparece nesta tela.</p>
    <button class="btn with-icon" data-action="copy-credentials">${icon('copy')} Copiar credenciais</button> <button class="btn" data-action="close-credentials">Fechar</button>
    <p class="mu" id="credential-status" role="status"></p></div>` : '';
}

function vVisitors() {
  const check = Object.entries(guestAreas).map(([key,label]) => `<label class="permission-choice"><input type="checkbox" name="areas" value="${key}" ${key==='inicio'?'checked':''}>${icon(key)}${label}</label>`).join('');
  return `<h2>Visitantes</h2>${credentialsCard()}<form class="card" data-form="issue-visitor">
    <h3>Novo acesso</h3><label for="guest-name">Nome da pessoa</label><input id="guest-name" name="name" minlength="2" maxlength="100" required>
    <fieldset><legend>Áreas permitidas para consulta</legend><div class="permission-grid">${check}</div></fieldset>
    <div class="visitor-duration"><div><label for="guest-duration">Duração do acesso</label><input type="number" id="guest-duration" name="duration" min="1" max="720" value="24" required></div>
    <div><label for="guest-unit">Unidade</label><select id="guest-unit" name="unit"><option value="hour">Horas</option><option value="day">Dias</option></select></div></div>
    <p class="am" role="status">${esc(accessMessage)}</p><button type="submit" class="btn pr">Gerar usuário e senha</button>
  </form><h3>Acessos da clínica</h3>${[...visitors].sort((a,b) => b.expiresAt.toMillis()-a.expiresAt.toMillis()).map(item => {
    const expired = item.expiresAt.toMillis() <= Date.now();
    return `<div class="card visitor-row"><div><b>${esc(item.name)}</b><p class="mu">${esc(item.show)} · ${item.revoked ? 'Revogado' : expired ? 'Expirado' : 'Ativo'}</p>
    <p class="mu">${item.areas.map(area => guestAreas[area]).join(', ')} · até ${esc(dtf(item.expiresAt.toDate()))}</p></div>
    ${!item.revoked && !expired ? `<button type="button" class="btn ce" data-action="revoke-visitor" data-id="${esc(item.id)}">Revogar</button>` : ''}</div>`;
  }).join('') || '<p class="mu">Nenhum acesso de visitante criado.</p>'}`;
}

function startGuestData(ref) {
  const areas = user.areas;
  if (areas.includes('guest-notices')) {
    UNS.push(ref.collection('coms').where('to','==','t').onSnapshot(s => {
      comsA = s.docs.map(d => d.data()); after();
    }, erro));
  }
  if (areas.includes('guest-reports')) {
    UNS.push(ref.collection('reports').onSnapshot(s => {
      REPS = s.docs.map(d => ({...d.data(), id:d.id})); after();
    }, erro));
  }
  const tabs = [['guest-patients','patients'],['guest-agenda','agenda']].filter(([area]) => areas.includes(area));
  if (!tabs.length) return;
  const ownerIds = new Set();
  UNS.push(ref.collection('users').where('r','in',['a','f']).onSnapshot(s => {
    s.docs.forEach(doc => {
      if (ownerIds.has(doc.id)) return;
      ownerIds.add(doc.id);
      const data = CACHE[doc.id] = EMPTY();
      tabs.forEach(([,tab]) => UNS.push(dref(doc.id,tab).onSnapshot(snapshot => {
        data[tab] = snapshot.docs.map(d => ({...d.data(), id:d.id})); after();
      }, erro)));
    });
  }, erro));
}

function vGuest() {
  if (view === 'inicio') return vHome();
  if (view === 'guest-notices') return vAvi();
  if (view === 'guest-reports') {
    if (guestReport) return `<button class="lnk" data-action="close-guest-report">Voltar aos relatórios</button><h2>${esc(guestReport.title)}</h2><div class="card report-preview">${guestReport.html}</div>`;
    return `<h2>Relatórios</h2>${REPS.map(report => `<button class="account-option card" data-action="open-guest-report" data-id="${esc(report.id)}">${icon('rel')}<span><b>${esc(report.title)}</b><small>${esc(report.pname)}</small></span>${icon('arrow')}</button>`).join('') || '<p class="mu">Nenhum relatório disponível.</p>'}`;
  }
  if (view === 'guest-patients') {
    const patients = patientOrder(Object.values(CACHE).flatMap(d => d.patients));
    return `<h2>Pacientes</h2>${patients.map(p => `<article class="card"><h3>${esc(p.name)}</h3>${patientCard(p)}</article>`).join('') || '<p class="mu">Nenhum paciente disponível.</p>'}`;
  }
  const agenda = Object.values(CACHE).flatMap(d => d.agenda.map(item => ({...item,name:d.patients.find(p => p.id === item.pid)?.name})))
    .filter(event => event.date >= dkey(new Date())).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  return `<h2>Agenda</h2>${agenda.map(item => `<article class="card"><b>${esc(item.date.split('-').reverse().join('/'))} às ${esc(item.time)}</b>
    ${item.name ? `<p>${esc(item.name)}</p>` : ''}${item.note ? `<p class="mu">${esc(item.note)}</p>` : ''}</article>`).join('') || '<p class="mu">Nenhum atendimento agendado.</p>'}`;
}

function copyValue(text, statusId, button) {
  const status = document.getElementById(statusId);
  navigator.clipboard.writeText(text).then(() => {
    if (status) status.textContent = 'Copiado.';
    if (button?.isConnected) {
      const label = button.innerHTML;
      button.innerHTML = icon('copy') + ' Copiado';
      setTimeout(() => { if (button.isConnected) button.innerHTML = label; }, 2000);
    }
  }).catch(() => { if (status) status.textContent = 'Selecione o texto para copiar manualmente.'; });
}

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (authBusy && !user) return;
  try {
    if (action === 'start-signup') {
      authDraft = {role:button.dataset.role};
      authMode = 'name'; authMsg = ''; render(); $('#signup-field')?.focus();
    } else if (action === 'auth-back') {
      authMode = authMode === 'details' ? 'name' : ''; authMsg = ''; render(); $('#signup-field')?.focus();
    } else if (action === 'google-login') await authenticate('google');
    else if (action === 'visitor-login') { authMode = 'visitor'; authMsg = ''; render(); $('#visitor-login')?.focus(); }
    else if (action === 'sign-out') await leaveSite();
    else if (action === 'cancel-request') await cancelRequest();
    else if (action === 'copy-team') copyValue(teamCode.match(/.{4}/g).join('-'), 'copy-status', button);
    else if (action === 'copy-credentials' && credentials) copyValue('Usuário: '+credentials.login+'\nSenha: '+credentials.password, 'credential-status', button);
    else if (action === 'close-credentials') { credentials = null; render(); }
    else if (action === 'revoke-visitor' && roleOf(user) === 'a') {
      button.disabled = true;
      await fs.collection('users').doc(button.dataset.id).update({revoked:true});
    } else if (action === 'open-guest-report' && user?.areas.includes('guest-reports')) {
      const report = REPS.find(item => item.id === button.dataset.id), activeUser = user;
      if (!report) return;
      const story = await fs.collection('reports').doc(report.id).collection('content').doc('body').get({source:'server'});
      if (user !== activeUser || view !== 'guest-reports') return;
      guestReport = {title:report.title,html:limpa(story.data()?.html || '')}; render();
    } else if (action === 'close-guest-report') { guestReport = null; render(); }
  } catch (error) {
    erro(error);
    if (button.isConnected) button.disabled = false;
    if (user && view === 'guests') { accessMessage = 'Não foi possível atualizar o acesso.'; render(); }
  }
});

document.addEventListener('submit', async event => {
  const form = event.target, kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const fields = new FormData(form);
  if (kind === 'registration') {
    const value = String(fields.get('value')).trim().replace(/\s+/g,' ');
    if (authBusy || value.length < 2) return;
    if (authMode === 'name') {
      authDraft.name = value; authMode = 'details'; authMsg = ''; render(); $('#signup-field')?.focus();
    } else {
      authDraft.detail = value;
      if (authDraft.role === 'member' && !/^[A-F0-9]{16}$/.test(normalizeCode(value))) {
        authMsg = 'Informe o ID da equipe com 16 caracteres.'; render(); return;
      }
      await authenticate('register');
    }
    return;
  }
  if (kind === 'visitor-login') { await authenticate('visitor',fields); return; }
  if (!user || roleOf(user) !== 'a' || issuingAccess) return;
  issuingAccess = true;
  if (event.submitter) event.submitter.disabled = true;
  const status = form.querySelector('[role="status"]') || $('#application-status');
  try {
    if (kind === 'application') await decideApplication(form,event.submitter?.value || 'approve');
    else {
      const name = String(fields.get('name')).trim().replace(/\s+/g,' ');
      if (name.length < 2) throw new Error('Digite o nome completo.');
      if (kind === 'issue-visitor') {
        const areas = fields.getAll('areas'), hours = Number(fields.get('duration')) * (fields.get('unit') === 'day' ? 24 : 1);
        if (!areas.length || hours < 1 || hours > 720) throw new Error('Escolha pelo menos uma área e uma duração de 1 hora a 30 dias.');
        await issueAccess(name,'v',{areas, expiresAt:firebase.firestore.Timestamp.fromMillis(Date.now()+hours*3600000), revoked:false});
      } else {
        const uk = String(fields.get('professional')), pid = String(fields.get('patient'));
        if (!CACHE[uk]?.patients.some(item => item.id === pid)) throw new Error('Escolha o profissional e o paciente.');
        await issueAccess(name,'p',{kid:{uk,pid}});
      }
      accessMessage = '';
    }
    render();
  } catch (error) {
    if (status) status.textContent = error.code ? 'Não foi possível concluir. Confira a conexão e as permissões.' : error.message;
    if (event.submitter?.isConnected) event.submitter.disabled = false;
  } finally { issuingAccess = false; }
});

