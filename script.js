// Tiger Sport concept — shared interactions

document.addEventListener('DOMContentLoaded', () => {

  // Sticky nav shadow
  const nav = document.querySelector('nav');
  if(nav){
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 8);
    });
  }

  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(toggle && links){
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      links.classList.toggle('open');
      document.body.classList.toggle('no-scroll', links.classList.contains('open'));
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      toggle.classList.remove('open');
      links.classList.remove('open');
      document.body.classList.remove('no-scroll');
    }));
  }

  // Active nav link by current page
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('active');
    }
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && revealEls.length){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.15});
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // Animated counters (data-count target, data-suffix optional)
  const counters = document.querySelectorAll('[data-count]');
  if(counters.length){
    const animate = (el) => {
      const target = parseFloat(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      const dur = 1100;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = val + suffix;
        if(p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if('IntersectionObserver' in window){
      const io2 = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if(e.isIntersecting){
            animate(e.target);
            io2.unobserve(e.target);
          }
        });
      }, {threshold:0.4});
      counters.forEach(el => io2.observe(el));
    } else {
      counters.forEach(animate);
    }
  }

  // Tabs (facilities page)
  const tabBtns = document.querySelectorAll('.tab-btn');
  if(tabBtns.length){
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(target).classList.add('active');
      });
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const answer = item.querySelector('.faq-a');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = null;
      });
      if(!wasOpen){
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // Contact form — saves to localStorage AND opens WhatsApp pre-filled with the enquiry (concept demo)
  const form = document.getElementById('mock-form');
  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      const data = Object.fromEntries(new FormData(form).entries());
      data.id = 'Q' + Date.now().toString(36).toUpperCase();
      data.created = new Date().toISOString();
      data.status = 'new';
      const queries = TS.getStore('ts_queries', []);
      queries.unshift(data);
      TS.setStore('ts_queries', queries);
      const msg = [
        'New enquiry from the Tiger Sport website:',
        '',
        'Name: ' + (data.name || '—'),
        'Phone: ' + (data.phone || '—'),
        'Facility: ' + (data.facility || '—'),
        'Message: ' + (data.message || '—')
      ].join('\n');
      window.open(TS.waLink(msg), '_blank', 'noopener');
      btn.textContent = 'Sent — Opening WhatsApp…';
      btn.disabled = true;
      setTimeout(() => { btn.textContent = original; btn.disabled = false; form.reset(); }, 2600);
    });
  }

  // Membership sign-up modal (pricing page)
  const modal = document.getElementById('member-modal');
  if(modal){
    const open = (tier, plan) => {
      document.getElementById('member-title').textContent = tier + ' — Join Now';
      document.getElementById('m-plan').value = tier;
      modal.classList.remove('hidden');
    };
    document.querySelectorAll('.join-btn').forEach(b => b.addEventListener('click', () => {
      open(b.closest('.member-card').dataset.tier, b.dataset.plan);
    }));
    document.getElementById('member-close').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if(e.target === modal) modal.classList.add('hidden'); });
    document.getElementById('member-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const tier = document.getElementById('m-plan').value;
      const plans = { Individual:['MWK 45,000 / month', 1], Family:['MWK 85,000 / month', 1], Corporate:['MWK 150,000 / month', 1] };
      const expiry = new Date(); expiry.setMonth(expiry.getMonth() + plans[tier][1]);
      const name = document.getElementById('m-name').value;
      const phone = document.getElementById('m-phone').value;
      const mem = {
        id: 'M' + Date.now().toString(36).toUpperCase(),
        name, phone,
        tier, cost: plans[tier][0], expiry: expiry.toISOString().split('T')[0],
        active: true, created: new Date().toISOString()
      };
      const list = TS.getStore('ts_members', []);
      list.push(mem);
      TS.setStore('ts_members', list);
      const msg = [
        'Membership request from the Tiger Sport website:',
        '',
        'Plan: ' + tier + ' (' + plans[tier][0] + ')',
        'Name: ' + name,
        'Phone: ' + phone
      ].join('\n');
      window.open(TS.waLink(msg), '_blank', 'noopener');
      modal.classList.add('hidden');
      document.getElementById('member-form').reset();
      alert('Membership saved — WhatsApp opened with your details, press Send to confirm.');
    });
  }

  // Live availability widget (#avail-list) — shows openings for each facility today
  const avail = document.getElementById('avail-list');
  if(avail){
    const today = new Date().toISOString().split('T')[0];
    const facOrder = ['padel','multi','pool','jump'];
    const rows = facOrder.map(k => {
      const free = TS.availSlots(today, k);
      let mark, cls, detail;
      if(free.length >= 4){ mark = 'Open'; cls = 'open'; detail = free.slice(0,3).join(', ') + (free.length>3 ? '…' : ''); }
      else if(free.length > 0){ mark = 'Busy'; cls = 'busy'; detail = free.slice(0,2).join(', '); }
      else { mark = 'Full'; cls = 'full'; detail = 'No openings today'; }
      const price = TS.faculties[k].peak || TS.faculties[k].pass || TS.faculties[k].adult;
      return `<div class="avail-row"><span class="fac">${TS.faculties[k].name}</span><span class="st">${detail}</span><span class="avail-mark ${cls}">${mark}</span></div>`;
    }).join('');
    avail.innerHTML = rows;
  }
});

/* ==========================================================================
   TIGER SPORT — shared data module (concept demo)
   Client-side persistence via localStorage. Swappable for a real backend later.
   ========================================================================== */
const TS = {
  // storage
  getStore(key, fallback){
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : (fallback ?? []); }
    catch(e){ return fallback ?? []; }
  },
  setStore(key, value){ try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){} },

  // facility pricing config (MWK)
  faculties: {
    padel:     { name:'Padel Court',           peak:'MWK 60,000 / hr', offpeak:'MWK 30,000 / 30 min', basePeak:60000, cap:'30 min' },
    multi:     { name:'Multipurpose Court',    peak:'MWK 60,000 / hr', offpeak:'MWK 40,000 / hr',     basePeak:60000, cap:'60 min' },
    pool:      { name:'Swimming Pool',         adult:7500, child:5000 },
    jump:      { name:'Jumping Pillow',        pass:5000 }
  },

  // deterministic pseudo-random so a given date+facility always shows the same occupancy (feels "live")
  hash(str){ let h = 0; for(let i=0;i<str.length;i++){ h = (h*31 + str.charCodeAt(i)) >>> 0; } return h; },

  // full day time-slot labels, one per hour
  slots: ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'],

  fmt(n){ return 'MWK ' + n.toLocaleString('en-US'); },

  // business WhatsApp click-to-chat link with any text pre-filled
  waLink(text){ return 'https://wa.me/265991682966?text=' + encodeURIComponent(text); },

  // cadence: show N free slots for a facility on date (concept)
  randomFree(dateStr, facKey, n){
    const h = TS.hash(dateStr + '|' + facKey);
    const start = h % TS.slots.length;
    const out = [];
    for(let i=0;i<n;i++){
      out.push(TS.slots[(start + i*2) % TS.slots.length]);
    }
    return out;
  },

  // already-booked (confirmed in localStorage) slots
  bookedSlots(dateStr, facKey){
    return TS.getStore('ts_bookings', []).filter(b => b.date === dateStr && b.facil === facKey && b.status === 'confirmed').flatMap(b => b.slots || []);
  },

  availSlots(dateStr, facKey){
    const taken = TS.bookedSlots(dateStr, facKey);
    const free  = TS.randomFree(dateStr, facKey, 7);
    return free.filter(s => !taken.includes(s));
  }
};
