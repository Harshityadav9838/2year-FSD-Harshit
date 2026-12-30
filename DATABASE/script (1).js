const KEY_STUDENTS = 'sp_students', KEY_USERS = 'sp_users', KEY_SESSION = 'sp_session';
const $ = id => document.getElementById(id);

/* ---------- Storage (browser localStorage) ---------- */
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }
};
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function hash(p){
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  return 'plain:' + p;
}
function toast(text){
  const t = $('toast'); t.textContent = text; t.hidden = false;
  clearTimeout(toast.id); toast.id = setTimeout(() => t.hidden = true, 2600);
}

/* ---------- Data ---------- */
let students = store.get(KEY_STUDENTS, null);
if (!students) { students = (typeof STUDENTS !== 'undefined' ? STUDENTS : []).slice(); store.set(KEY_STUDENTS, students); }
function saveStudents(){ if (!store.set(KEY_STUDENTS, students)) toast('Could not save to browser storage. Changes last only until you refresh.'); }

let users = store.get(KEY_USERS, []);
(async () => {
  if (!users.some(u => u.username === 'admin')) {
    users.push({username:'admin', name:'Administrator', hash: await hash('admin123')});
    store.set(KEY_USERS, users);
  }
})();

/* ---------- Views ---------- */
function getSession(){ try { return sessionStorage.getItem(KEY_SESSION); } catch(e){ return null; } }
function setSession(v){ try { v ? sessionStorage.setItem(KEY_SESSION, v) : sessionStorage.removeItem(KEY_SESSION); } catch(e){} }

function show(username){
  $('loginView').hidden = !!username;
  $('dashView').hidden = !username;
  if (username) {
    const u = users.find(x => x.username === username);
    $('hello').textContent = 'Signed in as ' + (u ? u.name : username);
    refreshBranches(); render();
  } else { $('user').focus(); }
}
function showForm(which){
  $('loginForm').hidden = which !== 'login';
  $('signupForm').hidden = which !== 'signup';
  $('msg').textContent = ''; $('suMsg').textContent = '';
}
$('toSignup').onclick = () => showForm('signup');
$('toLogin').onclick = () => showForm('login');

$('togglePw').onclick = () => {
  const p = $('pass'), showing = p.type === 'text';
  p.type = showing ? 'password' : 'text';
  $('togglePw').textContent = showing ? 'Show' : 'Hide';
  $('togglePw').setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
};

/* ---------- Sign in / Sign up ---------- */
$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('msg'); m.className = 'msg';
  const name = $('user').value.trim().toLowerCase(), pass = $('pass').value;
  if (!name || !pass) { m.textContent = 'Enter both your username and password.'; return; }
  users = store.get(KEY_USERS, users);
  const u = users.find(x => x.username === name);
  if (u && u.hash === await hash(pass)) { setSession(u.username); $('loginForm').reset(); show(u.username); }
  else { m.textContent = 'Username or password is incorrect. Check them or create an account.'; $('pass').value = ''; $('pass').focus(); }
});

$('signupForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('suMsg'); m.className = 'msg';
  const name = $('suName').value.trim(), user = $('suUser').value.trim().toLowerCase();
  const p1 = $('suPass').value, p2 = $('suPass2').value;
  if (!name || !user || !p1) { m.textContent = 'Fill in your name, a username and a password.'; return; }
  if (!/^[a-z0-9_]{3,20}$/.test(user)) { m.textContent = 'Username must be 3 to 20 letters, numbers or underscores.'; return; }
  if (p1.length < 6) { m.textContent = 'Password must be at least 6 characters.'; return; }
  if (p1 !== p2) { m.textContent = 'Passwords do not match. Type them again.'; return; }
  users = store.get(KEY_USERS, users);
  if (users.some(x => x.username === user)) { m.textContent = 'That username is taken. Choose another one.'; return; }
  users.push({username:user, name, hash: await hash(p1)});
  if (!store.set(KEY_USERS, users)) { m.textContent = 'Could not save your account. Allow browser storage and try again.'; return; }
  $('signupForm').reset(); showForm('login');
  $('user').value = user; $('msg').className = 'msg ok'; $('msg').textContent = 'Account created. Sign in to continue.';
  $('pass').focus();
});

$('logout').onclick = () => { setSession(null); showForm('login'); show(null); };

/* ---------- Table ---------- */
function refreshBranches(){
  const cur = $('branch').value;
  const branches = [...new Set(students.map(s => s.branch))].sort();
  $('branch').innerHTML = '<option value="">All branches</option>' + branches.map(b => `<option>${esc(b)}</option>`).join('');
  if (branches.includes(cur)) $('branch').value = cur;
  $('branchList').innerHTML = branches.map(b => `<option value="${esc(b)}">`).join('');
}
function filtered(){
  const q = $('q').value.trim().toLowerCase(), b = $('branch').value, y = $('year').value, so = $('sort').value;
  const list = students.filter(s =>
    (!b || s.branch === b) && (!y || String(s.year) === y) &&
    (!q || [s.name, s.email, s.address.city, s.address.state, s.roll_no, ...s.skills].join(' ').toLowerCase().includes(q)));
  if (so === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  else if (so === 'cgpa') list.sort((a, b) => b.cgpa - a.cgpa);
  else list.sort((a, b) => a.id - b.id);
  return list;
}
function render(){
  const list = filtered();
  const avg = list.length ? (list.reduce((t, s) => t + s.cgpa, 0) / list.length).toFixed(2) : '–';
  const top = list.length ? list.reduce((m, s) => s.cgpa > m.cgpa ? s : m) : null;
  $('stats').innerHTML =
    `<div class="stat"><span>Students shown</span><strong>${list.length}</strong></div>
     <div class="stat"><span>Average CGPA</span><strong>${avg}</strong></div>
     <div class="stat"><span>Highest CGPA</span><strong>${top ? top.cgpa.toFixed(1) : '–'}</strong></div>
     <div class="stat"><span>Top student</span><strong style="font-size:1.15rem">${top ? esc(top.name) : '–'}</strong></div>`;
  $('count').textContent = `Showing ${list.length} of ${students.length} students. Select a row for full details.`;
  $('empty').hidden = list.length > 0;
  $('rows').innerHTML = list.map(s =>
    `<tr tabindex="0" data-id="${s.id}">
      <td>${esc(s.roll_no)}</td><td><strong>${esc(s.name)}</strong></td><td>${esc(s.branch)}</td>
      <td>${s.year}</td><td class="cg ${s.cgpa >= 9 ? 'hi' : ''}">${s.cgpa.toFixed(1)}</td><td>${esc(s.address.city)}</td>
      <td><div class="actions"><button class="btn ghost sm" data-act="edit" aria-label="Edit ${esc(s.name)}">Edit</button>
      <button class="btn danger sm" data-act="del" aria-label="Delete ${esc(s.name)}">Delete</button></div></td></tr>`).join('');
}
['q', 'branch', 'year', 'sort'].forEach(id => $(id).addEventListener('input', render));

/* ---------- Details popup ---------- */
function openDetail(id){
  const s = students.find(x => x.id === +id); if (!s) return;
  $('dName').textContent = s.name; $('dRoll').textContent = s.roll_no;
  $('dBody').innerHTML = [
    ['Course', `${s.course}, ${s.branch}`], ['Year', s.year], ['CGPA', s.cgpa.toFixed(1)],
    ['Age / Gender', `${s.age} / ${s.gender}`], ['Email', s.email], ['Phone', s.phone],
    ['Address', `${s.address.city}, ${s.address.state}, ${s.address.country}`],
    ['Skills', s.skills.length ? `<span class="chips">${s.skills.map(k => `<span class="chip">${esc(k)}</span>`).join('')}</span>` : 'None listed']
  ].map(([k, v]) => `<dt>${k}</dt><dd>${k === 'Skills' ? v : esc(v)}</dd>`).join('');
  $('dlg').showModal();
}
$('dClose').onclick = () => $('dlg').close();
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });

/* ---------- Add / edit / delete ---------- */
let editId = null;
const nextId = () => students.reduce((m, s) => Math.max(m, s.id), 0) + 1;
const rollFor = id => 'STU2025' + String(id).padStart(3, '0');

function openForm(id){
  editId = id || null;
  const s = editId ? students.find(x => x.id === editId) : null;
  $('studentForm').reset(); $('fMsg').textContent = '';
  $('fTitle').textContent = s ? 'Edit student' : 'Add student';
  $('fRoll').textContent = 'Roll number: ' + (s ? s.roll_no : rollFor(nextId()));
  $('fSave').textContent = s ? 'Save changes' : 'Save student';
  if (s) {
    $('fName').value = s.name; $('fGender').value = s.gender; $('fAge').value = s.age; $('fEmail').value = s.email;
    $('fPhone').value = s.phone; $('fCourse').value = s.course; $('fBranch').value = s.branch; $('fYear').value = s.year;
    $('fCgpa').value = s.cgpa; $('fSkills').value = s.skills.join(', ');
    $('fCity').value = s.address.city; $('fState').value = s.address.state;
  }
  $('formDlg').showModal(); $('fName').focus();
}
$('addBtn').onclick = () => openForm();
$('fCancel').onclick = () => $('formDlg').close();

$('studentForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('fEmail').value.trim().toLowerCase();
  if (students.some(s => s.email.toLowerCase() === email && s.id !== editId)) {
    $('fMsg').textContent = 'A student with this email already exists. Use a different email.'; return;
  }
  const id = editId || nextId();
  const rec = {
    id, roll_no: editId ? students.find(s => s.id === id).roll_no : rollFor(id),
    name: $('fName').value.trim(), age: +$('fAge').value, gender: $('fGender').value, email,
    phone: $('fPhone').value.trim(), course: $('fCourse').value.trim(), branch: $('fBranch').value.trim(),
    year: +$('fYear').value, cgpa: Math.round(+$('fCgpa').value * 10) / 10,
    skills: $('fSkills').value.split(',').map(x => x.trim()).filter(Boolean),
    address: {city: $('fCity').value.trim(), state: $('fState').value.trim(), country: 'India'}
  };
  if (editId) students[students.findIndex(s => s.id === id)] = rec; else students.push(rec);
  saveStudents(); refreshBranches(); render();
  $('formDlg').close(); toast(editId ? 'Student updated.' : 'Student added.');
});

$('rows').addEventListener('click', e => {
  const tr = e.target.closest('tr'); if (!tr) return;
  const id = +tr.dataset.id, act = e.target.closest('[data-act]');
  if (!act) return openDetail(id);
  if (act.dataset.act === 'edit') openForm(id);
  else {
    const s = students.find(x => x.id === id);
    if (confirm(`Delete ${s.name} (${s.roll_no})? This cannot be undone.`)) {
      students = students.filter(x => x.id !== id); saveStudents(); refreshBranches(); render(); toast('Student deleted.');
    }
  }
});
$('rows').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'TR') openDetail(e.target.dataset.id);
});

/* ---------- Start ---------- */
(async () => { await new Promise(r => setTimeout(r, 0)); const s = getSession(); show(s && users.some(u => u.username === s) ? s : null); })();
