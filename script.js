(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Active section in the menu */
  const navAnchors = $$('.nav-links a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(sec => sectionIO.observe(sec));

  /* Year */
  $('#year').textContent = new Date().getFullYear();

  /* Header shadow line on scroll */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); toggle.focus(); } });

  /* Projects: data at the top makes it easy to edit */
  const PROJECTS = [
    {
      title: 'Team task board',
      type: 'Full stack',
      cat: 'fullstack',
      summary: 'A kanban board where a small team creates, moves and comments on tasks, with changes saved to a server.',
      details: [
        'Drag-and-drop columns built with plain JavaScript, with keyboard fallback for moving cards.',
        'Node.js and Express API with validation on every write, so bad data never reaches the database.',
        'Optimistic updates: the board responds instantly and rolls back if the server rejects a change.'
      ],
      stack: ['React', 'Node.js', 'Express', 'MongoDB'],
      note: 'Practice project: swap in your own repository link.'
    },
    {
      title: 'Weather dashboard',
      type: 'Frontend',
      cat: 'frontend',
      summary: 'A clean forecast view that fetches live weather for any city, with a graceful state for slow or failed requests.',
      details: [
        'Fetches data from a public weather API and caches the last result for a quick repeat visit.',
        'Loading, empty and error states are designed, not left blank.',
        'Fully responsive: a five-day strip on desktop becomes a scrollable row on phones.'
      ],
      stack: ['JavaScript', 'HTML', 'CSS Grid', 'REST API'],
      note: 'Practice project: swap in your own repository link.'
    },
    {
      title: 'Expense tracker API',
      type: 'Full stack',
      cat: 'fullstack',
      summary: 'A small service for logging expenses by category, with totals and a monthly summary endpoint.',
      details: [
        'FastAPI service with typed request models and automatic API documentation.',
        'Summary endpoint aggregates spending by category and month.',
        'Simple front-end page consumes the API and shows a chart-free, table-based report.'
      ],
      stack: ['FastAPI', 'Python', 'SQLite', 'HTML'],
      note: 'Practice project: swap in your own repository link.'
    },
    {
      title: 'Accessible landing page',
      type: 'Frontend',
      cat: 'frontend',
      summary: 'A product landing page built to a strict accessibility and performance checklist.',
      details: [
        'Semantic structure with a logical heading order and visible focus states throughout.',
        'Images sized and lazy-loaded so the page stays light on slow connections.',
        'Scores were checked with browser audits before the page was shared.'
      ],
      stack: ['HTML', 'CSS', 'JavaScript'],
      note: 'Practice project: swap in your own repository link.'
    }
  ];

  const list = $('#projectList');
  list.innerHTML = PROJECTS.map((p, i) => `
    <article class="project reveal" data-cat="${p.cat}">
      <div class="project-top">
        <span class="project-no">0${i + 1}</span>
        <span class="project-type">${p.type}</span>
      </div>
      <h3>${p.title}</h3>
      <p>${p.summary}</p>
      <div class="details" id="d-${i}">
        ${p.details.map(d => `<p>${d}</p>`).join('')}
        <p class="tag-line"></p>
      </div>
      <div class="stack-tags">${p.stack.map(s => `<span class="tag">${s}</span>`).join('')}</div>
      <div class="project-foot">
        <button class="toggle" aria-expanded="false" aria-controls="d-${i}">Show details</button>
      </div>
    </article>`).join('');

  $$('.project', list).forEach(card => {
    const btn = $('.toggle', card);
    btn.addEventListener('click', () => {
      const open = card.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Hide details' : 'Show details';
    });
  });

  /* Filters */
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('.filter').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    $$('.project', list).forEach(card => { card.hidden = f !== 'all' && card.dataset.cat !== f; });
  }));

  /* Reveal on scroll and skill meters */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* Contact form validation */
  const form = $('#contactForm');
  const submitBtn = $('#submitBtn');
  const status = $('#formStatus');
  const msg = $('#message');
  const count = $('#c-message');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    name: v => {
      const t = v.trim();
      if (!t) return 'Please enter your name.';
      if (t.length < 2) return 'Your name needs at least 2 characters.';
      if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(t)) return 'Use letters only, please.';
      return '';
    },
    email: v => {
      const t = v.trim();
      if (!t) return 'Please enter your email address.';
      if (!EMAIL.test(t)) return 'That email doesn\u2019t look quite right. Check for a typo.';
      return '';
    },
    topic: v => (v ? '' : 'Choose the topic that fits best.'),
    message: v => {
      const t = v.trim();
      if (!t) return 'Tell me a little about what you have in mind.';
      if (t.length < 20) return `Add a few more words (${20 - t.length} more characters).`;
      return '';
    }
  };

  const setField = (name, showError) => {
    const input = form.elements[name];
    const error = rules[name](input.value);
    const wrap = $('#f-' + name);
    const isEmpty = !input.value.trim();
    const show = showError || !isEmpty;
    wrap.classList.toggle('invalid', show && !!error);
    wrap.classList.toggle('valid', show && !error && !isEmpty);
    $('#e-' + name).textContent = show ? error : '';
    input.setAttribute('aria-invalid', String(show && !!error));
    return !error;
  };

  Object.keys(rules).forEach(name => {
    const el = form.elements[name];
    el.addEventListener('blur', () => setField(name, true));
    el.addEventListener('input', () => {
      if (el.closest('.field').classList.contains('invalid')) setField(name, true);
      else if (el.value.trim()) setField(name, false);
    });
  });
  msg.addEventListener('input', () => { count.textContent = `${msg.value.length} / 600`; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '';
    status.className = 'status';
    let ok = true;
    let firstBad = null;
    Object.keys(rules).forEach(name => {
      const valid = setField(name, true);
      if (!valid && !firstBad) firstBad = form.elements[name];
      ok = ok && valid;
    });
    if (!ok) {
      status.textContent = 'Please fix the highlighted fields.';
      status.classList.add('bad');
      firstBad.focus();
      return;
    }
    if (form.website.value) return; // honeypot: silently drop bot submissions

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    setTimeout(() => {
      const data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        topic: form.topic.value,
        message: msg.value.trim(),
        sentAt: new Date().toISOString()
      };
      try {
        const saved = JSON.parse(localStorage.getItem('pr-messages') || '[]');
        saved.push(data);
        localStorage.setItem('pr-messages', JSON.stringify(saved));
      } catch (_) { /* storage can be blocked; the message still shows as sent */ }
      form.reset();
      $$('.field', form).forEach(f => f.classList.remove('valid', 'invalid'));
      $$('.err', form).forEach(x => x.textContent = '');
      count.textContent = '0 / 600';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
      status.textContent = `Thanks, ${data.name.split(' ')[0]}. Your message is in. I'll reply to ${data.email} within two working days.`;
      status.classList.add('ok');
    }, 700);
  });
})();