(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* Mobile menu */
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));
  const closeMenu = () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#nav') && !e.target.closest('#menuBtn')) closeMenu(); });

  /* Sticky bar border and current section */
  const bar = $('#topbar');
  const onScroll = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  if ('IntersectionObserver' in window) {
    const links = $$('#nav a');
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.toggle('current', a.getAttribute('href') === '#' + en.target.id));
    }), {rootMargin: '-45% 0px -50% 0px'});
    ['try', 'app', 'admin', 'design', 'timeline', 'architecture'].forEach(id => $('#' + id) && io.observe($('#' + id)));
  }

  /* ---------- Mobile app ---------- */
  const ROLES = {
    student: {
      email: 'student@university.edu', password: 'demo1234',
      steps: [
        'Press <b>Launch app</b>, then <b>Sign In</b>.',
        'Type the demo email and any password, then <b>Sign in</b>.',
        'Explore Home, the <b>internship catalog</b> (search and filters), <b>CV versions</b>, <b>Edit profile</b> and <b>Settings</b>.',
        'In Settings, switch to <b>العربية</b> to see the full right-to-left layout, or turn on dark mode.'
      ]
    },
    hr: {
      email: 'hr@company.example', password: 'demo1234',
      steps: [
        'Press <b>Launch app</b> (or <b>Restart app</b> if you were signed in as a student), then <b>Sign In</b>.',
        'Use an email that starts with <b>hr</b>, and any password.',
        'Open the company dashboard, <b>Check Verification Status</b>, membership join requests, and the <b>Internships</b> tab (try editing a posting to see revision confirmation).',
        'On the welcome screen, <b>Register Your Company</b> shows the company onboarding and evidence-upload flow.'
      ]
    }
  };
  let currentRole = 'student';
  function renderRole(role) {
    currentRole = role;
    const r = ROLES[role];
    $$('[data-role-tab]').forEach(t => { const on = t.dataset.roleTab === role; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    $('#creds').innerHTML = [['Demo email', r.email], ['Password (any works)', r.password]].map(([k, v]) =>
      `<div class="cred"><div><small>${k}</small><code>${esc(v)}</code></div><button class="copy" data-copy="${esc(v)}">Copy</button></div>`).join('');
    $('#appSteps').innerHTML = r.steps.map(s => `<li><span>${s}</span></li>`).join('');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copy).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); });
  });
  $$('[data-role-tab]').forEach(t => t.addEventListener('click', () => renderRole(t.dataset.roleTab)));
  renderRole('student');

  const frame = $('#phoneFrame'), cover = $('#phoneCover');
  function launchApp(fresh) {
    cover.classList.add('hidden');
    if (fresh || !frame.src) frame.src = 'app/?t=' + Date.now();
  }
  $('#phoneStart').addEventListener('click', () => launchApp(false));
  $('#phoneReload').addEventListener('click', () => launchApp(true));
  $$('[data-launch]').forEach(b => b.addEventListener('click', () => {
    renderRole(b.dataset.launch);
    $('#app').scrollIntoView();
    launchApp(true);
  }));

  /* APK block (filled only when a real build is published) */
  const apkBox = $('#apk');
  fetch('downloads/apk.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(a => {
    if (!a) return;
    apkBox.innerHTML = `<div class="apk-card"><img src="${esc(a.qr)}" alt="QR code to download the Android APK"><div>
      <strong><svg class="ic"><use href="#i-download"/></svg>Android APK</strong><p>Scan to download, or <a href="${esc(a.file)}" download>download directly</a> (${esc(a.size)}).</p>
      <p>${esc(a.note)}</p><a class="dl" href="${esc(a.file)}" download><svg class="ic"><use href="#i-download"/></svg>Download the APK</a></div></div>`;
  }).catch(() => {});

  /* Public URLs: canonical file is Interna docs/public-sites.json, served from Cloudflare. */
  function applyPublicSites(cfg) {
    const adminUrl = cfg.adminConsole?.loginUrl || cfg.adminConsoleUrl;
    if (adminUrl) {
      ['#adminLive', '#adminLiveHero', '#adminConsoleLink'].forEach(sel => {
        const a = $(sel);
        if (a) a.href = adminUrl;
      });
    }
    const apiDocs = cfg.apiStaging?.docsUrl;
    if (apiDocs) {
      const apiRow = document.querySelector('#links a[href*="interna-api-staging"]');
      if (apiRow) apiRow.href = apiDocs;
    }
  }
  fetch('https://interna-admin-demo.pages.dev/project-links.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(applyPublicSites)
    .catch(() => fetch('data/site.json').then(r => r.json()).then(applyPublicSites))
    .catch(() => {});

  /* ---------- Admin tour ---------- */
  const TOUR = [
    {img:'01-login', url:'/admin/login', t:'Admin sign-in', d:'Administrators sign in with email and password. Real admin accounts must also pass MFA (an authenticator code, with single-use recovery codes as a fallback). This capture used the staging test-admin account, which is allowed to skip MFA outside production.', hot:[63.61,59.33,23.33,4.78]},
    {img:'02-verification', url:'/admin/verification', t:'Company verification queue', d:'New companies cannot post internships until the university verifies them. Tabs show pending, approved and rejected requests with real counts.', hot:[87.76,33.02,3.18,1.78]},
    {img:'03-review', url:'/admin/verification/…', t:'Review a request', d:'The admin sees the company data the employer submitted and opens the evidence file. Uploaded files are quarantined and scanned before anyone can open them.', hot:[92.0,14.11,5.78,3.89]},
    {img:'03b-approve-checklist', url:'/admin/verification/…', t:'Approve with a checklist', d:'Approving requires all five checks, the sources that were checked and a written reason. Every decision is stored and audited.', hot:[36.9,26.2,26.2,16.0]},
    {img:'04-approved', url:'/admin/verification', t:'Decided requests', d:'Approved and rejected requests stay visible with their decision. Next: the reports students send about postings.', hot:[1.11,16.33,14.24,4.89]},
    {img:'05-reports', url:'/admin/reports', t:'Reports queue', d:'Students can report a suspicious posting from the app. Reports arrive here with their status.', hot:[94.1,33.02,2.21,1.78]},
    {img:'06-report-details', url:'/admin/reports/…', t:'Report details', d:'The admin sees who reported it, the reason and the listing. Resolving can also remove the listing; dismissing needs a note.', hot:[1.11,22.0,14.24,4.89]},
    {img:'07-users', url:'/admin/companies', t:'Companies & users', d:'Search every account by name or email and filter by role and status.', hot:[84.89,44.83,2.38,1.89]},
    {img:'08-user-details', url:'/admin/companies/…', t:'Account details', d:'Suspend or reactivate an account with a reason. Suspension ends all active sessions on the server. Admins cannot suspend themselves or other admins.', hot:[1.11,33.33,14.24,4.89]},
    {img:'09-audit-log', url:'/admin/audit-log', t:'Audit log', d:'Every sign-in, decision and change is written to an append-only audit log that admins can filter but never edit.', hot:[79.32,30.11,5.8,1.89]},
    {img:'10-audit-detail', url:'/admin/audit-log', t:'Audit entry', d:'Each entry records who did what, to which record and when. That is the end of the tour; the Figma prototype below also covers the admin screens that are still being built.', hot:null}
  ];
  let ti = 0;
  const tImg = $('#tourImg'), tHot = $('#tourHot');
  const preload = () => TOUR.forEach(s => { const i = new Image(); i.src = `img/admin/${s.img}${innerWidth < 900 ? '-960' : ''}.webp`; });
  if ('IntersectionObserver' in window) { const po = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { preload(); po.disconnect(); } }, {rootMargin: '600px'}); po.observe($('#admin')); } else preload();
  $('#tourDots').innerHTML = TOUR.map((_, i) => `<button aria-label="Step ${i + 1}" data-step="${i}"></button>`).join('');
  function showStep(i, animate) {
    ti = Math.max(0, Math.min(TOUR.length - 1, i));
    if (animate) { const w = tImg.closest('.tour-img-wrap'), side = $('#tour').querySelector('.tour-side'); [w, side].forEach(el => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }); }
    const s = TOUR[ti];
    tImg.srcset = `img/admin/${s.img}-960.webp 960w, img/admin/${s.img}.webp 1440w`; tImg.src = `img/admin/${s.img}.webp`; tImg.alt = s.t;
    $('#tourUrl').textContent = 'admin console ' + s.url;
    $('#tourCount').textContent = `Step ${ti + 1} of ${TOUR.length}`;
    $('#tourTitle').textContent = s.t; $('#tourText').textContent = s.d;
    if (s.hot) {
      const [x, y, w, h] = s.hot;
      Object.assign(tHot.style, {left: x + '%', top: y + '%', width: w + '%', height: h + '%'});
      tHot.classList.remove('hidden');
    } else tHot.classList.add('hidden');
    $('#tourPrev').disabled = ti === 0;
    $('#tourNext').textContent = ti === TOUR.length - 1 ? 'Start again' : 'Next';
    $$('#tourDots button').forEach((b, k) => b.classList.toggle('on', k === ti));
  }
  tHot.addEventListener('click', () => showStep(ti + 1, true));
  $('#tourPrev').addEventListener('click', () => showStep(ti - 1, true));
  $('#tourNext').addEventListener('click', () => showStep(ti === TOUR.length - 1 ? 0 : ti + 1, true));
  $('#tourDots').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) showStep(+b.dataset.step, true); });
  document.addEventListener('keydown', e => {
    const r = $('#admin').getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    if (e.key === 'ArrowRight') showStep(ti + 1, true);
    if (e.key === 'ArrowLeft') showStep(ti - 1, true);
  });
  showStep(0);

  /* ---------- Figma ---------- */
  const FILE = 'q8b5sx9TlF0b1NStb7tAPx';
  const FLOWS = [
    {k:'student', label:'Student app', node:'4:3681', page:'4:238', text:'Student app, end-to-end flow in English and Arabic. Use the flow list inside the prototype to jump to error, loading and CV-scan scenarios.'},
    {k:'hr', label:'Company / HR', node:'383:764', page:'104:1027', text:'Company onboarding and verification: registration, evidence upload and verification status. More HR flows (internships, join requests, applicants) are in the file.'},
    {k:'admin', label:'Admin web', node:'4:10098', page:'4:239', text:'Admin console, end-to-end flow. The flow list inside the prototype also has the sign-in, MFA, verification, reports, user-status and audit-log scenarios.'},
    {k:'web', label:'Student web', node:'4:7227', page:'104:1028', text:'Student web, desktop flow, with tablet and mobile breakpoints and the responsive navigation.'}
  ];
  const enc = s => encodeURIComponent(s);
  const protoUrl = (f, host) => `https://${host}/proto/${FILE}/Interna?node-id=${f.node.replace(':', '-')}&page-id=${enc(f.page)}&starting-point-node-id=${enc(f.node)}&scaling=scale-down&content-scaling=fixed`;
  let flow = FLOWS[0];
  $('#figmaTabs').innerHTML = FLOWS.map((f, i) => `<button role="tab" class="tab${i ? '' : ' active'}" data-flow="${f.k}">${f.label}</button>`).join('');
  function setFlow(k, load) {
    flow = FLOWS.find(f => f.k === k);
    $$('[data-flow]').forEach(t => t.classList.toggle('active', t.dataset.flow === k));
    $('#figmaCoverText').textContent = flow.text;
    $('#figmaOpen').href = protoUrl(flow, 'www.figma.com');
    if (load) loadFigma(); else { $('#figmaCover').classList.remove('hidden'); $('#figmaFrame').removeAttribute('src'); }
  }
  function loadFigma() {
    $('#figmaCover').classList.add('hidden');
    $('#figmaFrame').src = protoUrl(flow, 'embed.figma.com') + '&embed-host=share';
  }
  $('#figmaTabs').addEventListener('click', e => { const b = e.target.closest('[data-flow]'); if (b) setFlow(b.dataset.flow, !!$('#figmaFrame').getAttribute('src')); });
  $('#figmaStart').addEventListener('click', loadFigma);
  setFlow('student', false);

  /* Lightbox */
  document.addEventListener('click', e => {
    const img = e.target.closest('.gallery img'); if (!img) return;
    const lb = document.createElement('div'); lb.className = 'lightbox';
    lb.innerHTML = `<img src="${img.src}" alt="${esc(img.alt)}">`;
    lb.addEventListener('click', () => lb.remove()); document.body.appendChild(lb);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('.lightbox')?.remove(); });

  /* ---------- Timeline ---------- */
  const COLORS = {'Backend':'#2568D5','Frontend (Flutter)':'#0E7490','Frontend (Web)':'#C2410C','UI/UX':'#7457E3'};
  const BADGE = {'Done':'b-done','Active':'b-active','To Do':'b-todo','In Progress':'b-prog','In Review':'b-rev','Backlog':'b-todo'};
  const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {day:'numeric', month:'short'});
  const initials = n => n.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
  fetch('data/timeline.json').then(r => r.json()).then(data => {
    const S = data.sprints;
    const allTasks = S.flatMap(s => s.tasks);
    const merged = data.prs.filter(p => p.merged).length;
    countUp($('#stats'), [
      [S.length, 'sprints'], [allTasks.length, 'tasks on Notion'], [merged, 'merged pull requests'], [new Set(allTasks.map(t => t.owner).filter(Boolean)).size, 'people on the team']
    ]);
    $('#sprintRail').innerHTML = S.map((s, i) => `<button class="sprint-btn" data-sprint="${i}"><b>${esc(s.name)}<span class="badge ${BADGE[s.status] || 'b-todo'}">${esc(s.status)}</span></b><span>${fmt(s.start)} – ${fmt(s.end)} · ${s.tasks.length} tasks</span></button>`).join('');
    const inRange = (d, s, e) => d >= s && d <= e;
    function showSprint(i) {
      const d = $('#sprintDetail'); d.style.animation = 'none'; void d.offsetWidth; d.style.animation = '';
      $$('.sprint-btn').forEach((b, k) => b.classList.toggle('on', k === i));
      const s = S[i];
      const byOwner = {};
      s.tasks.forEach(t => { const o = t.owner || 'Unassigned'; (byOwner[o] ||= {role: t.role, tasks: []}).tasks.push(t); });
      const people = Object.entries(byOwner).sort((a, b) => (a[1].role || '').localeCompare(b[1].role || '') || a[0].localeCompare(b[0]));
      const end = i < S.length - 1 ? S[i + 1].start : '2099-01-01';
      const winEnd = new Date(new Date(end).getTime() - 864e5).toISOString().slice(0, 10);
      const commits = data.commits.filter(c => inRange(c.date, s.start, winEnd));
      const byHandle = {};
      commits.forEach(c => { (byHandle[c.handle] ||= {}); byHandle[c.handle][c.branch] = (byHandle[c.handle][c.branch] || 0) + 1; });
      const prs = data.prs.filter(p => p.merged && inRange(p.merged, s.start, winEnd));
      const done = s.tasks.filter(t => t.status === 'Done').length;
      $('#sprintDetail').innerHTML = `
        <div class="sprint-goal"><b>Goal.</b> ${esc(s.goal)}<br><span class="fine">${done} of ${s.tasks.length} tasks done · source: ${esc(s.source)}</span></div>
        <div class="people">${people.map(([name, p]) => `
          <div class="person"><header><div class="avatar" style="background:${COLORS[p.role] || '#64748B'}">${esc(initials(name))}</div>
          <div><h4>${esc(name)}</h4><div class="role-tag">${esc(p.role || '')} · ${p.tasks.length} task${p.tasks.length > 1 ? 's' : ''}</div></div></header>
          <ul>${p.tasks.map(t => `<li><span>${esc(t.title)}</span><span class="badge ${BADGE[t.status] || 'b-todo'}">${esc(t.status || 'No status')}</span></li>`).join('')}</ul></div>`).join('')}
        </div>
        <div class="gh"><h4>GitHub activity, ${fmt(s.start)} – ${fmt(winEnd)}</h4>
          ${Object.keys(byHandle).length ? `<div class="gh-row">${Object.entries(byHandle).sort((a, b) => Object.values(b[1]).reduce((x, y) => x + y) - Object.values(a[1]).reduce((x, y) => x + y)).map(([h, br]) =>
            `<span class="chip"><b>@${esc(h)}</b> · ${Object.entries(br).map(([b, n]) => `${n} on ${esc(b)}`).join(', ')}</span>`).join('')}</div>` : '<p class="fine">No commits on the shared branches in this window.</p>'}
          ${prs.length ? `<p class="fine" style="margin:12px 0 0">Merged in this window: ${prs.map(p => '#' + p.n).join(', ')}</p>` : ''}
        </div>`;
    }
    $('#sprintRail').addEventListener('click', e => { const b = e.target.closest('[data-sprint]'); if (b) showSprint(+b.dataset.sprint); });
    const active = S.findIndex(s => s.status === 'Active');
    const initial = active >= 0 ? active : S.length - 1;
    showSprint(initial);
    const prHtml = p => `<div class="pr"><span class="num">#${p.n}</span><div><div>${esc(p.title)}</div><div class="meta">@${esc(p.author)}${p.merged ? ' · merged ' + fmt(p.merged) : ' · open'}</div></div><span class="base">→ ${esc(p.base)}</span></div>`;
    $('#prList').innerHTML = data.prs.slice(0, 8).map(prHtml).join('');
    if (data.prs.length > 8) { const mb = $('#prMore'); mb.hidden = false; mb.textContent = `Show all ${data.prs.length} pull requests`; mb.onclick = () => { $('#prList').innerHTML = data.prs.map(prHtml).join(''); mb.hidden = true; }; }
    $('#tlSource').textContent = `Data snapshot: ${fmt(data.generated)} 2026. Commit counts cover the backend, front-end-flutter and front-end-web branches; GitHub handles are shown as they appear on GitHub. The repository is private, so commit and pull request pages need access.`;
  }).catch(() => { $('#sprintDetail').innerHTML = '<p class="fine">Timeline data could not be loaded.</p>'; });

  /* ---------- Motion ---------- */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window;

  function countUp(list, items) {
    list.innerHTML = items.map(([b, label]) => `<li><b data-count="${b}">${b}</b><span>${esc(label)}</span></li>`).join('');
    if (reduceMotion || !canObserve) return;
    const nums = $$('b[data-count]', list);
    nums.forEach(n => { n.textContent = '0'; });
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1100;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        nums.forEach(n => { n.textContent = Math.round(+n.dataset.count * e); });
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, {threshold: .4});
    io.observe(list);
  }

  /* reveal on scroll: headings, cards, panels */
  if (!reduceMotion && canObserve) {
    const groups = [
      ['.sec-head', 0],
      ['#try .try-intro', 0], ['#try .role', 90],
      ['#howto', 0],
      ['#app .app-copy', 0], ['#app .phone-col', 120],
      ['#tour', 0],
      ['#figmaTabs', 0], ['.figma-frame', 80],
      ['.gallery figure', 80],
      ['#sprintRail', 0],
      ['.arch', 0], ['.arch-stack', 0],
      ['.link-row', 90],
      ['.footer-in > *', 100]
    ];
    const ro = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
    }), {rootMargin: '0px 0px -8% 0px', threshold: .08});
    groups.forEach(([sel, step]) => $$(sel).forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight * .9) return; // already on screen
      el.classList.add('reveal');
      if (step) el.style.setProperty('--d', (i * step) / 1000 + 's');
      ro.observe(el);
    }));
  }

  /* desktop hover tilt on the hero phones */
  const heroMedia = $('.hero-media');
  if (!reduceMotion && heroMedia && matchMedia('(hover:hover) and (min-width:901px)').matches) {
    let raf = 0;
    heroMedia.addEventListener('pointermove', e => {
      const r = heroMedia.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        heroMedia.style.setProperty('--tx', (-x * 10).toFixed(1) + 'px');
        heroMedia.style.setProperty('--ty', (-y * 8).toFixed(1) + 'px');
        heroMedia.style.setProperty('--dx', (x * 6).toFixed(1) + 'px');
        heroMedia.style.setProperty('--dy', (y * 5).toFixed(1) + 'px');
      });
    });
    heroMedia.addEventListener('pointerleave', () => {
      ['--tx', '--ty', '--dx', '--dy'].forEach(v => heroMedia.style.setProperty(v, '0px'));
    });
  }
})();
