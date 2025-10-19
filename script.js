// Local (client-side) attendance tracker using localStorage + BroadcastChannel
const STORAGE_KEY = 'therese_attendance_v1';
const form = document.getElementById('rsvpForm');
const listEl = document.getElementById('attendanceList');
const downloadBtn = document.getElementById('downloadCsv');
const clearAllBtn = document.getElementById('clearAll');
const clearFormBtn = document.getElementById('clearForm');

// Utility
function nowISO(){ return new Date().toISOString(); }
function loadEntries(){ 
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  }catch(e){ return []; }
}
function saveEntries(arr){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  // Notify other tabs/windows
  try{ bc.postMessage({type:'update'}); }catch(e){ window.dispatchEvent(new Event('storage')); }
}

// Render
function render(){
  const entries = loadEntries().slice().reverse(); // newest first
  listEl.innerHTML = '';
  if(entries.length === 0){
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No attendees yet.';
    listEl.appendChild(li);
    return;
  }
  entries.forEach((e, idx) => {
    const li = document.createElement('li');
    const left = document.createElement('div'); left.className='attendance-left';
    const avatar = document.createElement('div'); avatar.className='avatar'; avatar.textContent = e.name ? e.name.trim().split(' ').map(s=>s[0]||'').slice(0,2).join('').toUpperCase() : '—';
    const meta = document.createElement('div'); meta.className='meta';
    const name = document.createElement('div'); name.className='name'; name.textContent = e.name || 'Unnamed';
    const sub = document.createElement('div'); sub.className='sub'; sub.textContent = `${e.guests} guest(s) • ${new Date(e.timestamp).toLocaleString()}` + (e.message ? ' • ' + e.message : '' );
    meta.appendChild(name); meta.appendChild(sub);
    left.appendChild(avatar); left.appendChild(meta);
    li.appendChild(left);

    const right = document.createElement('div'); right.className='right';
    const removeBtn = document.createElement('button');
    removeBtn.className='btn ghost';
    removeBtn.textContent = 'Show'; // placeholder — we won't remove globally; local only
    removeBtn.addEventListener('click', ()=>{
      alert(`${e.name} — ${e.guests} guest(s)\nMessage: ${e.message || '(none)'}\nTime: ${new Date(e.timestamp).toLocaleString()}`);
    });
    right.appendChild(removeBtn);
    li.appendChild(right);

    listEl.appendChild(li);
  });
}

// Add entry
form.addEventListener('submit', (ev)=>{
  ev.preventDefault();
  const name = form.elements['name'].value.trim();
  const guests = Math.max(1, parseInt(form.elements['guests'].value||1));
  const message = form.elements['message'].value.trim();
  if(!name){ alert('Please enter name.'); return; }
  const entries = loadEntries();
  entries.push({ timestamp: nowISO(), name, guests, message });
  saveEntries(entries);
  form.reset();
  form.elements['guests'].value = 1;
  render();
});

clearFormBtn.addEventListener('click', ()=>{ form.reset(); form.elements['guests'].value = 1; });

// CSV download
downloadBtn.addEventListener('click', ()=>{
  const entries = loadEntries();
  if(entries.length === 0){ alert('No entries to download.'); return; }
  const header = ['timestamp','name','guests','message'];
  const rows = entries.map(e => [e.timestamp, e.name, String(e.guests), JSON.stringify(e.message || '')]);
  const csv = [header, ...rows].map(r => r.map(cell => '"' + String(cell).replace(/"/g,'""') + '"').join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const ts = new Date().toISOString().replace(/[:.]/g,'-');
  a.download = `therese_attendance_${ts}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// Clear all local (with confirmation)
clearAllBtn.addEventListener('click', ()=>{
  if(!confirm('This will remove ALL local entries stored on this device. It does NOT affect any other copies. Continue?')) return;
  localStorage.removeItem(STORAGE_KEY);
  saveEntries([]);
  render();
});

// Storage sync across tabs: use BroadcastChannel when available + storage event fallback
const bc = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('therese_attendance_channel') : null;
if(bc){
  bc.onmessage = (m)=>{ if(m.data && m.data.type === 'update') render(); };
}
window.addEventListener('storage', (e)=>{ if(e.key === STORAGE_KEY) render(); });

// Initial render + safety poll
render();
setInterval(()=>{ render(); }, 2000);
