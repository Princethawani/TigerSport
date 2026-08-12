/* Tiger Sport — staff dashboard (concept). Depends on TS module in script.js. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);

  // demo auth
  $('admin-login-btn').addEventListener('click', () => {
    if($('admin-pass').value.trim() === 'tiger-admin'){
      $('admin-login').classList.add('hidden');
      $('admin-panel').classList.remove('hidden');
      render();
    } else {
      alert('Incorrect password. Hint: tiger-admin');
    }
  });
  $('admin-pass').addEventListener('keydown', e => { if(e.key==='Enter') $('admin-login-btn').click(); });

  // tabs
  document.querySelectorAll('.atab').forEach(t => t.addEventListener('click', () => {
    document.querySelectorAll('.atab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    document.querySelectorAll('.admin-view').forEach(v => v.classList.add('hidden'));
    $('view-' + t.dataset.view).classList.remove('hidden');
  }));

  function render(){ renderBookings(); renderMembers(); renderQueries(); }

  function statusBadge(s){ return `<span class="pill ${s}">${s}</span>`; }

  function renderBookings(){
    const tb = $('bookings-tbody');
    const items = TS.getStore('ts_bookings', []);
    if(!items.length){ tb.innerHTML = '<tr><td colspan="9" style="color:var(--ink-dim); font-style:italic;">No bookings yet.</td></tr>'; return; }
    tb.innerHTML = items.slice().reverse().map(b => `
      <tr>
        <td class="mono">${b.id}</td>
        <td>${b.facilName}</td>
        <td>${b.date}</td>
        <td class="mono">${(b.slots||[]).join(', ')}</td>
        <td>${b.name}</td>
        <td>${b.phone}</td>
        <td class="amt">${(b.cost||'').replace(/\(.*?\)/,'').trim()}</td>
        <td>${statusBadge(b.status)}</td>
        <td><button class="mini" data-act="cancel-book" data-id="${b.id}">Cancel</button></td>
      </tr>`).join('');
  }

  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if(!btn) return;
    const act = btn.dataset.act; const id = btn.dataset.id;
    if(act === 'cancel-book'){
      const list = TS.getStore('ts_bookings', []);
      const i = list.findIndex(b => b.id === id);
      if(i > -1){ list[i].status = 'cancelled'; TS.setStore('ts_bookings', list); }
    }
    if(act === 'toggle-member'){
      const list = TS.getStore('ts_members', []);
      const i = list.findIndex(m => m.id === id);
      if(i > -1){ list[i].active = !list[i].active; TS.setStore('ts_members', list); }
    }
    if(act === 'toggle-query'){
      const list = TS.getStore('ts_queries', []);
      const i = list.findIndex(q => q.id === id);
      if(i > -1){ list[i].status = list[i].status === 'done' ? 'new' : 'done'; TS.setStore('ts_queries', list); }
    }
    render();
  });

  function renderMembers(){
    const tb = $('members-tbody');
    const items = TS.getStore('ts_members', []);
    if(!items.length){ tb.innerHTML = '<tr><td colspan="7" style="color:var(--ink-dim); font-style:italic;">No memberships yet. Sign up on the Pricing page.</td></tr>'; return; }
    tb.innerHTML = items.slice().reverse().map(m => `
      <tr>
        <td>${m.name}</td>
        <td>${m.tier}</td>
        <td>${m.plan} month</td>
        <td class="amt">${m.cost}</td>
        <td>${m.expiry}</td>
        <td>${statusBadge(m.active ? 'active' : 'inactive')}</td>
        <td><button class="mini" data-act="toggle-member" data-id="${m.id}">${m.active ? 'Suspend' : 'Activate'}</button></td>
      </tr>`).join('');
  }

  function renderQueries(){
    const tb = $('queries-tbody');
    const items = TS.getStore('ts_queries', []);
    if(!items.length){ tb.innerHTML = '<tr><td colspan="6" style="color:var(--ink-dim); font-style:italic;">No enquiries yet.</td></tr>'; return; }
    tb.innerHTML = items.slice(0,20).map(q => `
      <tr>
        <td>${new Date(q.created).toLocaleDateString()}</td>
        <td>${q.name}</td>
        <td>${q.facility || '—'}</td>
        <td style="max-width:260px;">${q.message || '—'}</td>
        <td>${statusBadge(q.status)}</td>
        <td><button class="mini" data-act="toggle-query" data-id="${q.id}">${q.status==='done' ? 'Reopen' : 'Mark Done'}</button></td>
      </tr>`).join('');
  }

  // expose for after-login tab switches
  window.renderAdmin = render;
});