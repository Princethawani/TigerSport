/* Tiger Sport — online booking flow (concept). Depends on TS module in script.js. */
document.addEventListener('DOMContentLoaded', () => {
  const state = { facil: null, date: '', slot: '', count: 1 };

  const $ = id => document.getElementById(id);
  const go = (n) => {
    for(let i=1;i<=4;i++){ $('bs'+i).classList.toggle('hidden', i !== n); }
    for(let i=1;i<=4;i++){ $('step-'+i).classList.toggle('active', i === n); }
    if(n===3) renderSlots();
    if(n===4) renderFinal();
    window.scrollTo({top:0, behavior:'smooth'});
  };

  // facility picking
  document.querySelectorAll('.facil-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.facil-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      state.facil = chip.dataset.f;
      updateSide();
    });
  });

  // next / back
  document.querySelectorAll('.b-next').forEach(btn => btn.addEventListener('click', () => {
    if(btn.dataset.to === '2' && !state.facil){ alert('Please choose a facility.'); return; }
    if(btn.dataset.to === '3' && !$('book-date').value){ alert('Please choose a date.'); return; }
    state.date = $('book-date').value;
    go(Number(btn.dataset.to));
  }));
  document.querySelectorAll('.b-back').forEach(btn => btn.addEventListener('click', () => {
    const cur = document.querySelector('.b-step:not(.hidden)').id.replace('bs','');
    go(Math.max(1, Number(cur)-1));
  }));

  // date min = today
  const today = new Date();
  $('book-date').min = today.toISOString().split('T')[0];
  $('book-date').addEventListener('change', () => {
    state.date = $('book-date').value;
    if(state.facil){ updateAvailHint(); }
  });

  function updateAvailHint(){
    const free = TS.availSlots(state.date, state.facil);
    const n = free.length;
    $('avail-hint').textContent = n > 0
      ? `${n} openings available that day for ${TS.faculties[state.facil].name}.`
      : 'Fully booked — please choose another date.';
    $('avail-hint').className = 'avail-hint ' + (n > 0 ? 'ok' : 'warn');
  }

  function renderSlots(){
    const grid = $('slot-grid');
    grid.innerHTML = '';
    const free = TS.availSlots(state.date, state.facil);
    if(free.length === 0){ grid.innerHTML = '<p style="color:var(--ink-dim)">No openings — choose another date.</p>'; return; }
    free.forEach(s => {
      const b = document.createElement('button');
      b.className = 'slot';
      b.textContent = s;
      b.addEventListener('click', () => {
        grid.querySelectorAll('.slot').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        state.slot = s;
        updateSide();
      });
      grid.appendChild(b);
    });
  }

  // booking-details submit -> step 4
  $('booking-details').addEventListener('submit', (e) => {
    e.preventDefault();
    if(!state.slot){ alert('Please pick a time slot.'); return; }
    state.count = Math.max(1, Number($('b-count').value) || 1);
    go(4);
  });

  function estCost(){
    const f = TS.faculties[state.facil];
    if(state.facil === 'pool'){
      const adults = Math.min(1, state.count);
      const kids = Math.max(0, state.count - 1);
      const total = adults*f.adult + kids*f.child;
      return `${TS.fmt(total)} (${adults} adult · ${kids} kids)`;
    }
    if(state.facil === 'jump') return `${TS.fmt(f.pass * state.count)}${state.count>1 ? ' ('+state.count+' passes)' : ''}`;
    return f.peak + (state.facil==='padel' ? ' / 30 min' : ' / hr');
  }

  function renderFinal(){
    $('final-summary').innerHTML = `
      <div class="rs-row"><span>Facility</span><b>${TS.faculties[state.facil].name}</b></div>
      <div class="rs-row"><span>Date</span><b>${state.date}</b></div>
      <div class="rs-row"><span>Time</span><b>${state.slot}</b></div>
      <div class="rs-row"><span>Participants</span><b>${state.count}</b></div>
      <div class="rs-row total"><span>Est. cost</span><b>${estCost()}</b></div>
      <div class="rs-row"><span>Name</span><b>${$('b-name').value}</b></div>
      <div class="rs-row"><span>Phone</span><b>${$('b-phone').value}</b></div>`;
  }

  function updateSide(){
    $('s-facil').textContent = state.facil ? TS.faculties[state.facil].name : '—';
    $('s-date').textContent = state.date || '—';
    $('s-time').textContent = state.slot || '—';
    $('s-cost').textContent = (state.facil && state.date && state.slot) ? estCost() : '—';
  }

  // confirm -> save booking + open WhatsApp pre-filled with the details
  $('confirm-booking').addEventListener('click', () => {
    const ref = 'TGR-' + Math.random().toString(36).slice(2,7).toUpperCase();
    const booking = {
      id: ref, status: 'confirmed', created: new Date().toISOString(),
      facil: state.facil, facilName: TS.faculties[state.facil].name,
      date: state.date, slots: [state.slot],
      name: $('b-name').value, phone: $('b-phone').value, count: state.count, cost: estCost()
    };
    const bookings = TS.getStore('ts_bookings', []);
    bookings.push(booking);
    TS.setStore('ts_bookings', bookings);
    const msg = [
      'Tiger Sport booking request:',
      'Facility: ' + booking.facilName,
      'Date: ' + booking.date,
      'Time: ' + booking.slot,
      'Participants: ' + booking.count,
      'Name: ' + booking.name,
      'Phone: ' + booking.phone,
      'Est. cost: ' + booking.cost,
      '',
      'Booking reference: ' + ref
    ].join('\n');
    const waUrl = TS.waLink(msg);
    window.open(waUrl, '_blank', 'noopener');
    const reopen = $('reopen-wa');
    if(reopen){ reopen.href = waUrl; }
    $('done-ref').textContent = 'Booking reference: ' + ref;
    document.querySelectorAll('.b-step:not(#bs-done)').forEach(s => s.classList.add('hidden'));
    $('bs-done').classList.remove('hidden');
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    (function(){ const els=document.querySelectorAll('.b-step'); for(let i=1;i<=4;i++){ $('step-'+i).classList.toggle('active', false);} })();
    window.scrollTo({top:0, behavior:'smooth'});
  });
});