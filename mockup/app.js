{
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    sm = (a, b, v) => {
      const t = cl((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    },
    mix = (a, b, t) => a + (b - a) * t;
  const GH = 'https://github.com/CrowZF01/';

  /* ---------- content ---------- */
  const P = [
    {
      id: 'vlr-agent',
      w: 'shard',
      n: 'VLR Agent',
      img: 'p-vlr',
      fx: 'shard',
      line: 'Pick a Valorant map, and it recommends the agents pro teams would take next.',
      big: '91.1%',
      bt: 'of the time, the real pro pick is in its top three. Guessing the most-picked agents gets 78.6%.',
      f: [
        'The game changes every few months, so older matches teach a model the wrong habits.',
        'Recent matches count for more, and every test uses a tournament the model has never seen.',
        'All of it: data, model, design and site.',
        'Python, scikit-learn, Next.js',
      ],
      l: [
        ['Open VLR Agent', 'https://vlr-agent.vercel.app'],
        ['Read the code', GH + 'ValorantAgent_Recomender'],
      ],
      g: ['d-vlr', 'd-vlr2'],
    },
    {
      id: 'finlix',
      w: 'coin',
      n: 'FinLix',
      img: 'p-fin',
      fx: 'iris',
      line: 'A money tracker that lives with a shiba inu. Its mood follows how your month is going.',
      big: 'v1.2',
      bt: 'on Android and web, in English and Indonesian. Your data stays on your device.',
      f: [
        "A balance alone doesn't tell you if you can afford lunch today.",
        'One number up front, safe to spend today: the budget left, minus coming bills, split over the days that remain.',
        'All of it, down to the shiba, which the app draws in code.',
        'Flutter and Dart',
      ],
      l: [['Read the code', GH + 'selfProject_personalFinance']],
      g: ['d-fin'],
    },
    {
      id: 'acrolia',
      w: 'key',
      n: 'Acrolia Homestay',
      img: 'p-home',
      fx: 'door',
      line: 'The website of a real family homestay, one minute on foot from Malioboro.',
      big: 'Live',
      bt: 'and used by a real client: one house, three bedrooms, six to eight guests.',
      f: [
        'It is one house, not a hotel, so guests want to see every room and then ask a person.',
        "No booking form. The site leads to the owner's WhatsApp with the first message already written.",
        'All of it: design, build and launch.',
        'HTML, CSS, JavaScript, Supabase',
      ],
      l: [
        ['Visit the site', 'https://homestay-1-simple-web.vercel.app'],
        ['Read the code', GH + 'Homestay_1_Simple_Web'],
      ],
      g: ['d-home', 'd-home2', 'd-home3'],
    },
    {
      id: 'imar',
      w: 'scissors',
      n: 'Imar Salon',
      img: 'p-imar',
      fx: 'fan',
      line: 'A salon website with an assistant that knows the price list.',
      big: 'Live',
      bt: 'for a real salon in Yogyakarta, with prices, reviews and a chat assistant.',
      f: [
        'A chatbot that invents a price is worse than having no chatbot.',
        "It answers only from the salon's own services, prices and FAQs, then hands bookings to WhatsApp.",
        'All of it: design, site, database and assistant.',
        'JavaScript, Supabase, GPT-4o mini',
      ],
      l: [
        ['Visit the site', 'https://saloon-1-simple-web.vercel.app'],
        ['Read the code', GH + 'Saloon_1_Simple_Web'],
      ],
      g: ['d-imar'],
    },
    {
      id: 'aitrad',
      w: 'candle',
      n: 'AiTrad',
      img: 'p-ai',
      fx: 'bars',
      line: 'Can a model beat simply holding the stock? In my tests, only when prices fall.',
      big: '10',
      bt: 'Indonesian stocks, tested on every half-year window from 2018 to 2026.',
      f: [
        'One backtest can look good by luck, and it is tempting to stop there.',
        'Retrain and test on every window, then report the losses as well as the wins.',
        'Research project. My exact part goes here.',
        'Python, scikit-learn, vectorbt',
      ],
      l: [['Read the research', GH + 'Artikel_AiTrad']],
      g: ['d-ai'],
    },
  ];
  const ROAD = [
    ['2024', 'Started Informatics', 'At Universitas Kristen Duta Wacana, Yogyakarta.'],
    ['February 2025', 'First algorithms', 'A semester of programming exercises, one repository.'],
    ['Spring 2026', 'Building in teams', 'A crowdfunding site, a caf\u00E9 chatbot, a recipe app, and the UI for Nutrify.'],
    ['July 2026', 'First real client', "Imar Salon's website, then an assistant that knows its prices."],
    ['August 2026', 'Second real client', 'Acrolia Homestay goes online.'],
    ['September 2026', 'FinLix', 'A money tracker for my own phone, with a shiba in it.'],
    ['November 2026', 'VLR Agent', 'My first model that other people can open and use.'],
    ['December 2026', 'AiTrad, and this page', 'Research on ten stocks, and a place to keep all of it.'],
  ];
  /* album: put a file in img/ and write its name in the fourth place; an empty name shows a blank photo */
  const EV = [
    ['Your event', 'Role, month and year', 'One or two sentences: what it was, what you did there, and how it turned out.', ''],
    ['Your event', 'Role, month and year', 'What you did there.', ''],
    ['Your event', 'Role, month and year', 'What you did there.', ''],
  ];
  const CE = [
    ['Google Gemini', 'Certificate, year', 'What the course or exam covered.', ''],
    ['Azure AI', 'Certificate, year', 'What the course or exam covered.', ''],
  ];

  /* ---------- build markup ---------- */
  const live = (p) =>
    p.l.length > 1
      ? `<a class="btn" href="${p.l[0][1]}">${p.l[0][0]}</a>`
      : `<a class="btn" href="${p.l[0][1]}">${p.l[0][0]}</a>`;
  const TINT = { shard: '#FF5E6C', coin: '#FFC24B', key: '#FF8A4C', scissors: '#FF9FC4', candle: '#4FE0C8' };
  $('#track').innerHTML = P.map(
    (p, i) =>
      `<article class="pj" data-i="${i}" style="--c:${TINT[p.w]}"><button type="button" class="sh" data-i="${i}" aria-label="Open details of ${p.n}"><img src="img/${p.img}.webp" alt="${p.n}" width="1520" height="950"></button><div class="tx"><h3>${p.n}</h3><p class="ln">${p.line}</p><p class="rs"><b>${p.big}</b><span>${p.bt}</span></p><div class="row"><button type="button" class="btn p" data-i="${i}">See details</button>${live(p)}</div></div></article>`,
  ).join('');
  $('#rack').innerHTML =
    P.map((p, i) => `<button type="button" class="wk" data-t="${i}" style="--c:${TINT[p.w]}"><b>${p.n}</b></button>`).join('') +
    '<span class="wk no2"><b>More to come</b></span>';
  $('#tabs').innerHTML =
    P.map((p, i) => `<button type="button" data-t="${i}">${p.n}</button>`).join('') + '<span>More to come</span>';
  const SK = [
    [
      'Web',
      'Sites and web apps that people actually use.',
      ['JavaScript', 'TypeScript', 'React', 'Next.js', 'PHP'],
      [
        [2, 'Live for a real client'],
        [3, 'Live, with a chat assistant'],
        [0, 'Next.js site, live'],
      ],
      'web',
      '#8FE4FF',
    ],
    [
      'Data and AI',
      'Models tested on data they have not seen.',
      ['Python', 'scikit-learn', 'RAG', 'Gemini'],
      [
        [0, 'Top three is right 91.1% of the time'],
        [4, 'Ten stocks, 2018 to 2026'],
        [3, 'Assistant that knows the price list'],
      ],
      'data',
      '#FF9FC4',
    ],
    [
      'Mobile and desktop',
      'Apps that work on your own device.',
      ['Flutter', 'Dart', 'Java', 'JavaFX'],
      [[1, 'On Android and web, version 1.2']],
      'mobile',
      '#B8A2FF',
    ],
    [
      'Backend',
      'Databases, APIs and getting it online.',
      ['Supabase', 'MySQL', 'FastAPI', 'Docker'],
      [
        [3, 'Supabase and GPT-4o mini'],
        [2, 'Supabase'],
      ],
      'back',
      '#8FF0D4',
    ],
    [
      'Interface design',
      'Layouts, flows and the small details.',
      ['Web', 'Mobile'],
      [
        [1, 'A mood you can see, drawn in code'],
        [0, 'A draft board for five agents'],
        [2, 'Leads guests straight to WhatsApp'],
      ],
      'ui',
      '#FFB98F',
    ],
  ];
  /* what the box tells when it is open: for every skill, the same projects as above, seen from that side; then what else belongs here */
  const MORE = [
    [
      [
        ['Designed, built and launched by me. Guests see every room, then WhatsApp opens with the first message already written.', 'HTML, CSS, JavaScript'],
        ['Services, prices and reviews on one site, with a chat that hands bookings to WhatsApp.', 'JavaScript'],
        ['The site around the model: pick a map, and the agents to take next appear.', 'Next.js'],
      ],
      'Also a crowdfunding site, built in a team.',
    ],
    [
      [
        ['Recent matches count for more, and every test uses a tournament the model has never seen.', 'Python, scikit-learn'],
        ['Trained again and tested on every half-year window, with the losses shown next to the wins.', 'Python, scikit-learn, vectorbt'],
        ["It answers only from the salon's own services, prices and FAQs, so it never invents a price.", 'GPT-4o mini'],
      ],
      'Also a caf\u00E9 chatbot, built in a team.',
    ],
    [
      [
        [
          'One number up front: what is safe to spend today. It is the budget left, minus coming bills, split over the days that remain. Your data stays on your device, in English or Indonesian.',
          'Flutter, Dart',
        ],
      ],
      '',
    ],
    [
      [
        ['The database of services, prices and FAQs that the site shows and the assistant reads.', 'Supabase'],
        ["The database behind the homestay's site, online and used by a real client.", 'Supabase'],
      ],
      '',
    ],
    [
      [
        ['A shiba drawn in code. Its mood follows how your month is going.', 'Flutter'],
        ['A map, five agents, and one clear answer on one board.', 'Next.js'],
        ['One house, three bedrooms: every room comes before the button to WhatsApp.', 'HTML, CSS'],
      ],
      'Also the UI for Nutrify, built in a team.',
    ],
  ];
  const TR = [
      [
        [0.5, 0.7621],
        [0.4976, 0.7378],
        [0.4929, 0.7154],
        [0.486, 0.6949],
        [0.4771, 0.676],
        [0.4662, 0.6586],
        [0.4535, 0.6426],
        [0.4392, 0.6276],
        [0.4232, 0.6136],
        [0.4058, 0.6003],
        [0.3871, 0.5877],
        [0.3672, 0.5755],
        [0.3461, 0.5635],
        [0.3241, 0.5516],
        [0.3013, 0.5396],
        [0.2777, 0.5273],
        [0.2535, 0.5146],
        [0.2289, 0.5013],
        [0.2039, 0.4871],
        [0.1786, 0.4719],
        [0.1532, 0.4556],
      ],
      [
        [0.5, 0.7621],
        [0.4969, 0.7223],
        [0.4923, 0.6827],
        [0.4865, 0.6436],
        [0.4793, 0.6051],
        [0.4709, 0.5674],
        [0.4613, 0.5306],
        [0.4506, 0.495],
        [0.4388, 0.4605],
        [0.426, 0.4276],
        [0.4123, 0.3962],
        [0.3976, 0.3665],
        [0.3821, 0.3388],
        [0.3658, 0.3132],
        [0.3488, 0.2898],
        [0.331, 0.2688],
        [0.3126, 0.2504],
        [0.2937, 0.2347],
        [0.2742, 0.2219],
        [0.2542, 0.2122],
        [0.2339, 0.2056],
      ],
      [
        [0.5, 0.7621],
        [0.5004, 0.7135],
        [0.5015, 0.6669],
        [0.5033, 0.6222],
        [0.5055, 0.5794],
        [0.5081, 0.5383],
        [0.5109, 0.4989],
        [0.5138, 0.4612],
        [0.5168, 0.4249],
        [0.5196, 0.3902],
        [0.5222, 0.3569],
        [0.5244, 0.3248],
        [0.5261, 0.2941],
        [0.5273, 0.2645],
        [0.5277, 0.2361],
        [0.5272, 0.2087],
        [0.5258, 0.1822],
        [0.5233, 0.1567],
        [0.5196, 0.132],
        [0.5146, 0.108],
        [0.5081, 0.0847],
      ],
      [
        [0.5, 0.7621],
        [0.5032, 0.7223],
        [0.5079, 0.6829],
        [0.5141, 0.6441],
        [0.5216, 0.6059],
        [0.5305, 0.5685],
        [0.5406, 0.5322],
        [0.552, 0.4969],
        [0.5645, 0.4629],
        [0.5781, 0.4303],
        [0.5927, 0.3992],
        [0.6083, 0.3698],
        [0.6248, 0.3423],
        [0.6422, 0.3167],
        [0.6603, 0.2933],
        [0.6792, 0.2722],
        [0.6987, 0.2535],
        [0.7188, 0.2373],
        [0.7395, 0.2238],
        [0.7607, 0.2132],
        [0.7823, 0.2056],
      ],
      [
        [0.5, 0.7621],
        [0.5025, 0.7378],
        [0.5073, 0.7156],
        [0.5145, 0.6954],
        [0.5237, 0.6768],
        [0.535, 0.6598],
        [0.5482, 0.6441],
        [0.5631, 0.6295],
        [0.5796, 0.6159],
        [0.5976, 0.603],
        [0.6169, 0.5907],
        [0.6375, 0.5788],
        [0.6591, 0.567],
        [0.6817, 0.5552],
        [0.705, 0.5432],
        [0.7291, 0.5307],
        [0.7537, 0.5177],
        [0.7787, 0.5039],
        [0.804, 0.489],
        [0.8294, 0.473],
        [0.8548, 0.4556],
      ],
    ],
    SKW = SK.map((s) => {
      const i = new Image();
      i.src = `img/wd-${s[4]}.webp`;
      return i;
    });
  $('#wl').innerHTML = SK.map(
    (s, i) =>
      `<button type="button" class="wn" data-s="${i}" style="left:${TR[i][TR[i].length - 1][0] * 100}%;top:${TR[i][TR[i].length - 1][1] * 100}%;--c:${s[5]}"><b>${s[0]}</b><small>${s[2].join(', ')}</small></button>`,
  ).join('');
  $('#wp').innerHTML =
    SK.map(
      (s, i) =>
        `<div class="sp" data-w="${i}" style="--c:${s[5]}"><h3>${s[0]}</h3><p>${s[1]}</p><div class="tl">${s[2].map((v) => `<span>${v}</span>`).join('')}</div><div class="sn n${s[3].length}">${s[3].map((q, k) => `<button type="button" data-p="${q[0]}"><img src="img/${P[q[0]].img}.webp" alt=""><span><b>${P[q[0]].n}</b><i>${q[1]}</i><em>${MORE[i][0][k][0]}</em><small>${MORE[i][0][k][1]}</small><u>See details</u></span></button>`).join('')}</div>${MORE[i][1] ? `<p class="al">${MORE[i][1]}</p>` : ''}</div>`,
    ).join('') +
    '<div class="sp" style="--c:#8FE4FF"><h3>Pick a world</h3><p>Click one to light its branch. Click it again to put it out.</p></div>';
  /* what stands beside each step: a picture, and how it is planted */
  const RO = ['r-campus', 'r-book', 'r-team', 'w-scissors', 'w-key', 'w-coin', 'w-shard', 'w-candle'];
  $('#path').innerHTML =
    ROAD.map(
      (r, i) =>
        `<li class="${i % 2 ? 'rt2' : 'lf2'}"><span class="ob ${RO[i][0] === 'w' ? 'wp' : ''}"><img class="th" src="img/x-${RO[i]}.webp" alt=""><img class="rk" src="img/x-r-rock${i % 2 ? '2' : ''}.webp" alt=""></span><div class="ct"><time>${r[0]}</time><h3>${r[1]}</h3><p>${r[2]}</p></div></li>`,
    ).join('') + '<li class="go"><img src="img/x-r-lamp.webp" alt=""><p>The road goes on.</p></li>';
  const shot = (s) =>
    s[3]
      ? `<img src="img/${s[3]}" alt="${s[0]}" loading="lazy">`
      : '<span class="no"><svg viewBox="0 0 80 60" aria-hidden="true"><path d="M0 60V44l20-18 17 15 13-10 30 21v8z" fill="#7C74E0"/><circle cx="58" cy="16" r="8" fill="#FFB98F"/></svg><em>Photo goes here</em></span>';
  const ALB = [...EV, ...CE],
    card = (s, i) =>
      `<button type="button" class="po" data-a="${i}"><span class="fr">${shot(s)}</span><b>${s[0]}</b><small>${s[1]}</small></button>`;
  $('#evs').innerHTML = EV.map(card).join('');
  $('#ces').innerHTML = CE.map((s, i) => card(s, i + EV.length)).join('');
  const dlg = $('#big');
  let at = 0;
  const openPic = (i) => {
    at = (i + ALB.length) % ALB.length;
    const s = ALB[at];
    $('#bigc').innerHTML =
      `<div class="fr">${shot(s)}</div><div class="bt"><h3>${s[0]}</h3><p class="wh">${s[1]}</p><p>${s[2]}</p></div>`;
    if (!dlg.open) dlg.showModal();
  };
  $$('.po').forEach((b) => (b.onclick = () => openPic(+b.dataset.a)));
  $('#bx').onclick = () => dlg.close();
  $('#bp').onclick = () => openPic(at - 1);
  $('#bn').onclick = () => openPic(at + 1);
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') openPic(at - 1);
    if (e.key === 'ArrowRight') openPic(at + 1);
  });

  /* ---------- text that settles from noise ---------- */
  const GL = '\u039B\u039E\u03A0\u03A3\u03A6\u03A8\u03A9\u0393\u0394\u25C7\u25B3\u25BD\u2020';
  const decode = (el) => {
    /* letters settle inside words of fixed width, so nothing reflows */
    if (el.dataset.busy) return;
    el.dataset.busy = 1;
    const full = el.dataset.t || (el.dataset.t = el.textContent),
      ws = full.split(' ');
    el.textContent = '';
    const sp = ws.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'wd';
      s.textContent = w;
      el.append(s, i < ws.length - 1 ? ' ' : '');
      return s;
    });
    const wd = sp.map((s) => s.getBoundingClientRect().width);
    sp.forEach((s, i) => (s.style.width = wd[i] + 'px'));
    const len = full.length,
      dur = Math.min(1300, 420 + len * 13),
      t0 = performance.now();
    const step = (now) => {
      const k = cl((now - t0) / dur),
        cut = k * len;
      let n = 0;
      ws.forEach((w, i) => {
        let s = '';
        for (let c = 0; c < w.length; c++, n++)
          s += n < cut ? w[c] : n < cut + 16 ? GL[(Math.random() * GL.length) | 0] : '\u00A0';
        n++;
        sp[i].textContent = s;
      });
      if (k < 1) requestAnimationFrame(step);
      else {
        el.textContent = full;
        delete el.dataset.busy;
      }
    };
    requestAnimationFrame(step);
  };
  const rise = (el) => {
    const full = el.dataset.t || (el.dataset.t = el.textContent);
    let n = 0;
    el.setAttribute('aria-label', full);
    el.innerHTML = full
      .split(' ')
      .map((w) => `<span class="wd" aria-hidden="true">${[...w].map((c) => `<b style="--n:${n++}">${c}</b>`).join('')}</span>`)
      .join(' ');
    setTimeout(
      () => {
        el.textContent = full;
      },
      700 + n * 26,
    );
  };
  const slice = (el) => {
    el.dataset.t = el.textContent;
    el.classList.add('cutin');
    setTimeout(() => el.classList.remove('cutin'), 640);
  };
  const seen = new WeakSet();
  const say = (el) => {
    if (seen.has(el)) return;
    seen.add(el);
    el.classList.add('said');
    if (!still) (el.dataset.fx === 'rise' ? rise : el.dataset.fx === 'slice' ? slice : decode)(el);
  };
  if (!still) document.documentElement.classList.add('js');
  const decObs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && say(e.target)), {
    rootMargin: '0px 0px -12% 0px',
    threshold: 0.1,
  });
  $$('[data-dec]').forEach((e) => {
    if (!e.closest('#h1') && !e.closest('#kh')) decObs.observe(e);
  });

  /* ---------- canvases, sprites ---------- */
  const fx = $('#fx'),
    g = fx.getContext('2d'),
    tp = $('#top'),
    h = tp.getContext('2d'),
    gr = $('#gr'),
    gg = gr.getContext('2d');
  let W = 0,
    H = 0,
    D = 1;
  const load = (s) => {
      const i = new Image();
      i.src = 'img/' + s;
      i.decode && i.decode().catch(() => {});
      return i;
    },
    ok = (i) => i.complete && i.naturalWidth;
  /* every movement is one sheet of trimmed frames; atlas.js knows where each frame is and what the camera saw.
     Sheets are kept as bitmaps, so the browser never has to unpack one in the middle of a movement */
  const AT = window.ATLAS,
    PR = window.PROPS,
    SP = {};
  const sp = (n) => {
    if (SP[n]) return SP[n];
    const o = (SP[n] = { im: null, get complete() { return !!o.im; }, get naturalWidth() { return o.im ? 1 : 0; } }),
      i = new Image();
    i.onload = () => {
      const done = (b) => {
        o.im = b;
        g.save();
        g.globalAlpha = 0.004;
        g.drawImage(b, 0, 0, 2, 2, 0, 0, 1, 1);
        g.restore();
        next();
      };
      if (window.createImageBitmap) createImageBitmap(i).then(done, () => done(i));
      else done(i);
    };
    let tries = 0;
    i.onerror = () => {
      if (tries++ < 5) setTimeout(() => (i.src = `img/a-${n}.webp?${tries}`), 900 * tries);
      next();
    };
    i.src = `img/a-${n}.webp`;
    return o;
  };
  /* what is not needed yet is fetched quietly, one after another; a phone waits until it comes near */
  const queue = [];
  const next = () => {
    let n;
    while ((n = queue.shift())) if (!SP[n]) return sp(n);
  };
  const CAMP = ['sit', 'wave', 'joy', 'cast', 'gust'].map((k) => 'camp-' + k);
  const fetchRest = () => {
    if (innerWidth <= 820) return;
    queue.push(...['shard', 'coin', 'key', 'scissors', 'candle'].flatMap((w) => ['idle', 'atk', 'b', 'c'].map((k) => `${w}-${k}`)), ...CAMP);
    next();
    next();
  };
  document.readyState === 'complete' ? setTimeout(fetchRest, 300) : addEventListener('load', () => setTimeout(fetchRest, 300));
  /* which sheet shows movement m with weapon w */
  const NM = { fall: 'sky', fr: 'free-run', gr: 'free-grab' },
    nameOf = (w, m) =>
      NM[m] || (w === 'ears' && m === 'atk' ? 'slash' : 0) || (w !== 'ears' && 'idle atk b c'.split(' ').includes(m) ? `${w}-${m}` : m === 'b' || m === 'c' ? `ears-${m}` : m);
  for (const n of ['idle', 'slash', 'draw', 'jump', 'dive', 'sky', 'fly', 'run', 'free-run', 'free-grab', 'ears-b', 'ears-c']) sp(n);
  const arm = (w) => ['idle', 'atk', 'b', 'c'].forEach((m) => sp(`${w}-${m}`));
  /* draws frame f of a sheet with the feet at 0,0; u is one model unit in pixels */
  const frame = (c, n, f, u) => {
    const o = sp(n);
    if (!o.im) return false;
    const a = AT[n],
      L = a.f.length,
      q = a.f[((Math.floor(f) % L) + L) % L],
      k = (a.cw * u) / a.w;
    c.drawImage(o.im, q[0], q[1], q[2], q[3], q[4] * k - (a.cw / 2 - a.x) * u, q[5] * k - (a.z + a.cw * 0.375) * u, q[2] * k, q[3] * k);
    return true;
  };
  /* things: one picture each, with the point it stands on */
  const TH = {};
  const thing = (c, n, x, y, u, al) => {
    const i = TH[n] || (TH[n] = load(`p-${n}.webp`.replace('p-', 'x-'))),
      p = PR[n];
    if (!ok(i) || !p) return false;
    const k = u / p.s;
    if (al !== undefined) c.globalAlpha = al;
    c.drawImage(i, x - p.x * k, y - p.y * k, p.w * k, p.h * k);
    return true;
  };
  const radial = (s, st) => {
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const x = c.getContext('2d'),
      q = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    st.forEach(([o, v]) => q.addColorStop(o, v));
    x.fillStyle = q;
    x.fillRect(0, 0, s, s);
    return c;
  };
  const dotImg = radial(64, [
      [0, '#fff'],
      [0.18, 'rgba(214,236,255,.9)'],
      [0.45, 'rgba(130,170,255,.26)'],
      [1, 'rgba(120,150,255,0)'],
    ]),
    warm = radial(64, [
      [0, '#FFF6DC'],
      [0.2, 'rgba(255,196,120,.85)'],
      [0.5, 'rgba(255,130,80,.22)'],
      [1, 'rgba(255,120,80,0)'],
    ]);
  const puffImg = document.createElement('canvas');
  puffImg.width = puffImg.height = 128;
  {
    const c = puffImg.getContext('2d');
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7,
        r = i ? 26 : 0,
        x = 64 + Math.cos(a) * r,
        y = 64 + Math.sin(a) * r,
        q = c.createRadialGradient(x, y, 0, x, y, 36);
      q.addColorStop(0, 'rgba(220,224,255,.30)');
      q.addColorStop(1, 'rgba(180,176,255,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, 128, 128);
    }
  }
  const small = () => W <= 820;
  let word = [],
    title = null,
    motes = [],
    jelly = [],
    rain = [],
    stalks = [],
    birds = [],
    pathLen = 1,
    tab = [];

  /* title: light gathers into letters, the sword cuts them */
  function makeTitle() {
    const c = document.createElement('canvas'),
      k = Math.min(D, 1.5);
    c.width = W * k;
    c.height = H * 0.8 * k;
    const x = c.getContext('2d');
    x.scale(k, k);
    let fs = Math.min(W * (small() ? 0.3 : 0.17), H * 0.28);
    const F = () => `900 ${fs}px Cinzel, Georgia, serif`;
    x.font = F();
    const mw = x.measureText('FELIX').width;
    if (mw > W * 0.88) fs *= (W * 0.88) / mw;
    const cx = W / 2,
      cy = H * (small() ? 0.215 : 0.262);
    x.font = F();
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.save();
    x.globalAlpha = 0.72;
    x.translate(cx, cy);
    x.scale(1, 0.42);
    const dk = x.createRadialGradient(0, 0, 0, 0, 0, fs * 2.1);
    dk.addColorStop(0, '#2A2592');
    dk.addColorStop(1, 'rgba(42,37,146,0)');
    x.fillStyle = dk;
    x.fillRect(-W, -H, W * 2, H * 2);
    x.restore();
    x.shadowColor = '#241A96';
    x.shadowBlur = fs * 0.3 * k;
    x.fillStyle = '#9DBBFF';
    x.fillText('FELIX', cx, cy);
    x.fillText('FELIX', cx, cy);
    x.shadowColor = '#6E7BFF';
    x.shadowBlur = fs * 0.14 * k;
    x.fillText('FELIX', cx, cy);
    x.shadowBlur = 0;
    const gd = x.createLinearGradient(0, cy - fs * 0.4, 0, cy + fs * 0.4);
    gd.addColorStop(0, '#FFFFFF');
    gd.addColorStop(0.55, '#E9EDFF');
    gd.addColorStop(1, '#A9B4FF');
    x.fillStyle = gd;
    x.fillText('FELIX', cx, cy);
    /* flourish under the name */
    x.strokeStyle = '#DDE3FF';
    x.lineWidth = 2.4;
    x.lineCap = 'round';
    const fy = cy + fs * 0.51;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx + s * 16, fy);
      x.bezierCurveTo(cx + s * fs * 0.5, fy - 14, cx + s * fs * 0.8, fy + 20, cx + s * fs * 1.15, fy);
      x.bezierCurveTo(cx + s * fs * 1.28, fy - 10, cx + s * fs * 1.3, fy - 26, cx + s * fs * 1.2, fy - 26);
      x.bezierCurveTo(cx + s * fs * 1.13, fy - 26, cx + s * fs * 1.13, fy - 13, cx + s * fs * 1.2, fy - 13);
      x.stroke();
    }
    x.fillStyle = '#8FE4FF';
    x.beginPath();
    x.moveTo(cx, fy - 9);
    x.lineTo(cx + 9, fy);
    x.lineTo(cx, fy + 9);
    x.lineTo(cx - 9, fy);
    x.fill();
    title = { c, cx, cy, fs };
    const m = document.createElement('canvas');
    m.width = W;
    m.height = Math.round(H * 0.8);
    const y = m.getContext('2d');
    y.font = F();
    y.textAlign = 'center';
    y.textBaseline = 'middle';
    y.fillText('FELIX', cx, cy);
    const d = y.getImageData(0, 0, m.width, m.height).data,
      st = small() ? 4 : 6;
    word = [];
    for (let b = 0; b < m.height; b += st)
      for (let a = 0; a < m.width; a += st)
        if (d[(b * m.width + a) * 4 + 3] > 130) {
          const q = Math.random() * 6.3,
            R = W * (0.3 + Math.random() * 0.5);
          word.push({
            hx: a,
            hy: b,
            x: a + Math.cos(q) * R,
            y: b + Math.sin(q) * R * 0.7,
            vx: 0,
            vy: 0,
            k: 0.012 + Math.random() * 0.03,
            d: Math.random(),
            s: 1.6 + Math.random() * 2,
            c: Math.random() < 0.3 ? '#8FE4FF' : Math.random() < 0.4 ? '#C9A8FF' : '#fff',
          });
        }
  }
  let tier = 0,
    slowN = 0,
    calmN = 0;
  const pace = (ms) => {
    /* half a second of slow frames, not counting single hitches: one step down */
    if (document.hidden || ms > 200) return;
    slowN = Math.max(0, slowN + (ms > 21 ? 1 : -1.5));
    if (slowN > 40 && tier < 2 && performance.now() > 5000) {
      tier++;
      slowN = 0;
      resize();
    }
  };
  function resize() {
    W = innerWidth;
    H = innerHeight;
    D = Math.min(devicePixelRatio || 1, [1.5, 1, 0.8][tier]);
    for (const c of [fx, tp]) {
      c.width = W * D;
      c.height = H * D;
    }
    g.setTransform(D, 0, 0, D, 0, 0);
    h.setTransform(D, 0, 0, D, 0, 0);
    wK = Math.min(devicePixelRatio || 1, [1.25, 1, 0.75][tier]);
    SG = null;
    wd.width = W * wK;
    wd.height = H * wK;
 fx._re = true;
    const same = resize.w === W;
    resize.w = W;
    const R = Math.random,
      n = small() ? 0.5 : 1;
    if (!same) {
    motes = Array.from({ length: (70 * n) | 0 }, () => ({
      x: R() * W,
      y: R() * H,
      z: 0.25 + R() * 0.9,
      a: R() * 6.3,
      vx: 0,
      vy: 0,
    }));
    jelly = Array.from({ length: (9 * n) | 0 }, (_, i) => ({
      x: W * (0.2 + 0.6 * R()),
      y: H * R(),
      z: 0.5 + R() * 0.9,
      a: R() * 6,
      vx: 0,
      vy: 0,
      c: i % 3,
    }));
    rain = Array.from({ length: (110 * n) | 0 }, () => ({ x: R() * W * 1.2, y: R() * H, z: 0.5 + R() * 0.9 }));
    stalks = Array.from({ length: (64 * n) | 0 }, (_, i, l) => ({
      x: ((i + R()) / (64 * n)) * W,
      h: 46 + R() * 110 * (R() < 0.3 ? 1.35 : 0.8),
      l: (R() - 0.5) * 0.5,
      a: 0,
      v: 0,
      k: R() < 0.6 ? 0 : 1,
      t: R() * 6,
    })).sort((a, b) => b.h - a.h);
    birds = Array.from({ length: 9 }, (_, i) => ({
      x: -W * 0.2 - i * 46 - R() * 40,
      y: H * 0.22 + (i % 3) * 34 + R() * 30,
      s: 0.7 + R() * 0.6,
      p: R() * 6,
    }));
    }
    plate();
    makeTitle();
    layPath();
    glSize();
    measure();
  }
  const off = {};
  const plate = () => {
    const w = $('#wp'),
      wb = $('#wb'),
      l = $$('.sp', w),
      was = l.map((e) => e.hidden);
    if (small()) return setBox(boxOpen);
    wb.classList.add('sizing');
    const tall = (open) => {
      wb.classList.toggle('open', open);
      w.style.height = 'auto';
      let m = 0;
      l.forEach((e, i) => {
        l.forEach((q, k) => (q.hidden = k !== i));
        m = Math.max(m, w.offsetHeight);
      });
      return m;
    };
    wb.style.setProperty('--ih', cl(H * (W > 1240 ? 0.145 : 0.11), 60, 170) + 'px');
    boxH[0] = tall(false);
    /* open, it leaves room for the heading and a small ring; the pictures give way first */
    const most = wb.offsetHeight - $('#oz').offsetTop - cl(H * 0.17, 92, 170);
    let ih = H * 0.25;
    for (let i = 0; i < 4; i++) {
      wb.style.setProperty('--ih', ih + 'px');
      boxH[1] = tall(true);
      if (boxH[1] <= most) break;
      ih = Math.max(64, ih - (boxH[1] - most) - 1);
    }
    boxH[1] = Math.min(boxH[1], most);
    l.forEach((e, i) => (e.hidden = was[i]));
    setBox(boxOpen);
    void w.offsetHeight;
    wb.classList.remove('sizing');
  };
  const measure = () => {
    for (const k in S) off[k] = { t: S[k].offsetTop, h: S[k].offsetHeight };
    if ($('#path')) {
      $('#path')._t = $('#path').offsetTop + $('.wy').offsetTop;
      layWay();
    }
  };
  const lay = [
    ['far', 0.1],
    ['mid', 0.3],
    ['near', 0.62],
  ].map(([id, s]) => ({ im: load(id + '.webp'), s }));
  let pads = [],
    pbox = { x: 0, y: 0 };
  function layPath() {}

  /* ---------- living backdrop (WebGL) ---------- */
  const glc = $('#gl'),
    gl = glc.getContext('webgl', { antialias: false, alpha: false });
  let U = null,
    glOn = !!gl;
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  /* top, middle, bottom, light colour, light x, light y, light strength */
  const SKY = {
    hero: ['#3A42C2', '#7B84F2', '#D987DA', '#F1F0FF', 0.62, 0.62, 0.8],
    room: ['#3631AA', '#7560DA', '#BF69C9', '#CFC4FF', 0.6, 0.55, 0.5],
    arm: ['#3348C4', '#6C86EE', '#A272E0', '#E4EDF9', 0.6, 0.66, 0.7],
    road: ['#2C7FD0', '#38AFD6', '#5B52CC', '#DFFFF8', 0.5, 0.62, 0.36],
    part: ['#4A3FC4', '#A67CF0', '#F08FC4', '#FFE1F2', 0.6, 0.6, 0.44],
    end0: ['#2E2A96', '#4A3FB4', '#5B49BC', '#B9A8FF', 0.5, 0.3, 0.1],
    end1: ['#7A3FB4', '#EE6F90', '#FFBE8A', '#FFF0CC', 0.5, 0.36, 0.5],
    end2: ['#2A86B4', '#55C8C0', '#C9EFB4', '#FBFFE2', 0.5, 0.38, 0.42],
  };
  for (const k in SKY) SKY[k] = [...hex(SKY[k][0]), ...hex(SKY[k][1]), ...hex(SKY[k][2]), ...hex(SKY[k][3]), ...SKY[k].slice(4)];
  const sky = SKY.hero.slice();
  if (gl) {
    const V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
      Fs = `precision highp float;uniform vec2 r,m;uniform float t,s;uniform vec3 a,b,c,l;uniform vec3 g;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float v=0.,w=.5;for(int i=0;i<4;i++){v+=w*n(p);p=p*2.03+vec2(1.7,9.2);w*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/r;float k=r.x/r.y;vec2 q=vec2(u.x*k,u.y),mm=vec2(m.x*k,m.y),e=q-mm;float dm=dot(e,e);q+=e*exp(-dm*18.)*.16;
vec2 w=vec2(f(q*1.7+vec2(t*.035,s)),f(q*1.7+vec2(5.2,-t*.03+s)));float z=f(q*2.1+w*1.9+vec2(-t*.05,s*1.4));
vec3 o=mix(c,b,smoothstep(0.,.52,u.y+(z-.5)*.35));o=mix(o,a,smoothstep(.42,1.,u.y+(w.x-.5)*.4));o*=.55+.85*z;
vec2 d=q-vec2(g.x*k,g.y);float L=length(d)*max(1.,1.35/k);o+=l*g.z*(exp(-L*L*7.)*.75+exp(-L*L*1.6)*.28)*(.6+.8*z);
float an=atan(d.x,d.y);float ra=n(vec2(an*7.+t*.05,t*.07))*n(vec2(an*17.-t*.08,3.));o+=l*g.z*ra*exp(-L*1.7)*.5;
o+=l*exp(-dm*22.)*.20;o+=(h(gl_FragCoord.xy+fract(t))-.5)/90.;gl_FragColor=vec4(o,1.);}`;
    const mk = (ty, src) => {
        const s = gl.createShader(ty);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      },
      pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, V));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, Fs));
    gl.linkProgram(pr);
    glOn = gl.getProgramParameter(pr, gl.LINK_STATUS);
    if (glOn) {
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(pr, 0, 'p');
      const lp = gl.getAttribLocation(pr, 'p');
      gl.enableVertexAttribArray(lp);
      gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      U = {};
      for (const k of ['r', 'm', 't', 's', 'a', 'b', 'c', 'l', 'g']) U[k] = gl.getUniformLocation(pr, k);
    }
  }
  glc.addEventListener('webglcontextlost', () => {
    glOn = false;
  });
  function glSize() {
    if (!glOn) return;
    const k = small() ? 0.5 : 0.42;
    glc.width = W * k;
    glc.height = H * k;
    gl.viewport(0, 0, glc.width, glc.height);
  }
  let glT = 0;
  function drawSky(dt, st) {
    const to = SKY.hero.slice();
    for (const [k, w] of st.sk) if (w > 0) for (let i = 0; i < to.length; i++) to[i] = mix(to[i], SKY[k][i], w);
    const e = 1 - Math.exp(-dt * 14);
    for (let i = 0; i < sky.length; i++) sky[i] = mix(sky[i], to[i], e);
    if (!glOn) {
      const c = (i) => `rgb(${sky.slice(i, i + 3).map((v) => (v * 255) | 0)})`;
      glc.style.background = `linear-gradient(${c(0)},${c(3)},${c(6)})`;
      return;
    }
    glT += still ? 0 : dt;
    gl.uniform2f(U.r, glc.width, glc.height);
    gl.uniform2f(U.m, moth.x / W, 1 - moth.y / H);
    gl.uniform1f(U.t, glT);
    gl.uniform1f(U.s, (ys / H) * 0.12);
    gl.uniform3fv(U.a, sky.slice(0, 3));
    gl.uniform3fv(U.b, sky.slice(3, 6));
    gl.uniform3fv(U.c, sky.slice(6, 9));
    gl.uniform3fv(U.l, sky.slice(9, 12));
    gl.uniform3fv(U.g, sky.slice(12, 15));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- pointer ---------- */
  const M = { x: innerWidth * 0.6, y: innerHeight * 0.35, in: false, px: 0, py: 0, dx: 0 },
    moth = { x: M.x, y: M.y, vx: 0, vy: 0, tr: [] };
  let label = '';

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      M.x = e.clientX;
      M.y = e.clientY;
      M.on = e.target.closest && e.target.closest('button,a,.sp');
      M.in = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    M.in = false;
    label = '';
  });
  const arcs = [],
    sparks = [];
  const spark = (x, y, n, sp, col) => {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.3,
        v = sp * (0.25 + Math.random());
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        l: 1,
        d: 1.4 + Math.random() * 1.6,
        c: col || (Math.random() < 0.5 ? '#fff' : '#8FE4FF'),
      });
    }
  };
  let flip = 1;
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch') hit();
    },
    { passive: true },
  );
  addEventListener('click', (e) => {
    if (e.pointerType === 'touch') hit();
  });
  /* a click anywhere makes the shiba attack on the spot */
  function hit() {
    if (still || dlg.open || $('#det').hidden === false || X.o < 0.5 || !['idle', 'run'].includes(Y.m) || ws.ph === 'land') return;
    if (X.sl < 0 || X.sl > 0.22) {
      swing();
      showT = 0;
    }
  }
  /* every click cuts the air, on the whole page. A finger cuts only with a tap, so swiping stays calm (the opening is the exception) */
  const cut = (e) => {
    if (still || dlg.open || $('#det').hidden === false) return;
    flip = -flip;
    arcs.push({ x: e.clientX, y: e.clientY, c: '#7FA8FF', R: 58, a: -0.7 + (flip > 0 ? 0 : 2.6), t: 0, d: 0.3 });
    spark(e.clientX, e.clientY, 12, 260);
  };
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch' || actWas === 'hero') cut(e);
    },
    { passive: true },
  );
  addEventListener('click', (e) => {
    if (e.pointerType === 'touch' && actWas !== 'hero') cut(e);
  });

  /* ---------- the road: it winds past every step, and lights up as far as you have come ---------- */
  const way = $('#way'),
    lis = $$('#path li');
  let wayL = 0,
    wayN = [],
    wayT = [];
  function layWay() {
    const ol = $('#path'),
      w = ol.clientWidth,
      hh = ol.scrollHeight;
    if (!w) return;
    const pts = lis.map((l, i) => {
      const o = $('.ob', l) || l.firstElementChild,
        x = l.offsetLeft + o.offsetLeft + o.offsetWidth / 2,
        y = l.offsetTop + o.offsetTop + o.offsetHeight * (i < lis.length - 1 ? 0.86 : 0.95);
      return [x, y];
    });
    const a = [[pts[0][0] + (small() ? 0 : w * 0.24), -30], ...pts];
    let d = `M${a[0]}`;
    for (let i = 1; i < a.length; i++) {
      const [x0, y0] = a[i - 1],
        [x1, y1] = a[i],
        m = (y1 - y0) * 0.62,
        b = small() ? (i % 2 ? 26 : -20) : 0;
      d += `C${x0 + b} ${y0 + m} ${x1 + b} ${y1 - m} ${x1} ${y1}`;
    }
    way.setAttribute('viewBox', `0 0 ${w} ${hh}`);
    way.style.height = hh + 'px';
    $$('path', way).forEach((p) => p.setAttribute('d', d));
    const p = $('.on2', way);
    wayL = p.getTotalLength();
    $$('.on2,.on3', way).forEach((q) => (q.style.strokeDasharray = `${wayL} ${wayL}`));
    /* where along the road each step is */
    wayN = [];
    wayT = [];
    for (let k = 0; k <= wayL; k += 6) {
      const q = p.getPointAtLength(k);
      wayT.push([k, q.x, q.y]);
    }
    for (const [, y] of pts) wayN.push((wayT.find((q) => q[2] >= y - 1) || wayT[wayT.length - 1])[0]);
    way._k = -1;
  }
  function walkWay() {
    if (!wayL) return;
    const t0 = $('#path')._t ?? 0,
      y = H * 0.62 - (Q('road').top + t0);
    /* the road only ever goes down, so halving finds how far a height is */
    let a = 0,
      b = wayT.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      wayT[m][2] < y ? (a = m) : (b = m);
    }
    a = wayT[a][0];
    way._s = way._s === undefined || still ? a : mix(way._s, a, 0.16);
    const k = Math.round(way._s);
    if (k === way._k) return;
    way._k = k;
    $$('.on2,.on3', way).forEach((q) => (q.style.strokeDashoffset = wayL - k));
    const o = wayT[Math.min(wayT.length - 1, Math.round(k / 6))];
    $('.orb', way).setAttribute('transform', `translate(${o[1]} ${o[2]})`);
    lis.forEach((l, i) => l.classList.toggle('hit', k >= wayN[i] - 60));
  }

  /* ---------- scenes ---------- */
  const S = {};
  for (const k of ['hero', 'room', 'arm', 'road', 'part', 'end']) S[k] = $('#' + k);
  /* everything follows an eased copy of the scroll position, so a wheel notch never jerks the picture */
  let ys = scrollY,
    sv = 0,
    slow = 0,
    going = false,
    dist = 0;
  const Q = (k) => ({ top: off[k].t - ys, bottom: off[k].t + off[k].h - ys });
  const prog = (k) => cl((ys - off[k].t) / Math.max(1, off[k].h - H));
  const vis = (k) => {
    const r = Q(k);
    return r.bottom > -H * 0.1 && r.top < H * 1.1;
  };
  const pjs = $$('.pj'),
    tabs = $$('#tabs button'),
    wks = $$('#rack .wk');

  /* the shiba: where it is, what it does, what it carries */
  const X = {
    x: 0,
    y: 0,
    u: 100,
    o: 0,
    a: 0,
    f: 0,
    sl: -1,
    w: 'ears',
    cm: 'idle',
    pm: 'idle',
    pf: 0,
    lf: 0,
    mx: 1,
    hop: 1,
    face: 1,
  };
  let Y = { x: 0, y: 0, u: 100, o: 0, a: 0, m: 'idle' };
  let showT = 0,
    puffs = [],
    cam = 0,
    cur = 0,
    tNow = 0,
    born = 0,
    cutK = 0,
    armed = true,
    shake = 0,
    flash = 0,
    carry = 0,
    lastW = 0,
    lastCam = 0,
    actWas = '',
    air = false;
  const grp = {};
  const show2 = (id, v) => {
    grp[id] = +v.toFixed(3);
  };
  const put = (e, o) => {
    e.style.opacity = o;
    e.style.visibility = o > 0.01 ? 'visible' : 'hidden';
  };
  const strike = () => {
    if (!still) {
      X.sl = 0;
      X.v = 0;
    }
  };
  /* every weapon has three attacks; the next one is never the same as the last */
  const swing = () => {
    const o = [0, 1, 2].filter((i) => i !== X.v && (!i || ok(sp(nameOf(X.w, ' bc'[i])))));
    X.v = o.length ? o[(Math.random() * o.length) | 0] : 0;
    if (!still) X.sl = 0;
  };
  const puffAt = (x, y, n, sp) => {
    if (!still)
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.3;
        puffs.push({
          x,
          y,
          vx: Math.cos(a) * sp * Math.random(),
          vy: Math.sin(a) * sp * 0.5 * Math.random() - 12,
          r: 6 + Math.random() * 12,
          l: 0.9,
          d: 1.1 + Math.random(),
        });
      }
  };

  /* the cave picture: points on it are fractions of its width and height */
  const CV = {
    foot: [0.4317, 0.5712],
    hole: [0.6356, 0.5685],
    fire: [0.169, 0.4338],
    unit: 0.06499999999999995,
    box: [0.4921875, 0.32037037037037036, 0.821875, 0.8027777777777778],
    ring: [
      [0.7387, 0.5428],
      [0.7312, 0.5308],
      [0.7183, 0.5163],
      [0.702, 0.5024],
      [0.6832, 0.4902],
      [0.6629, 0.4806],
      [0.6419, 0.4741],
      [0.621, 0.471],
      [0.6008, 0.4715],
      [0.5819, 0.4757],
      [0.5649, 0.4838],
      [0.5504, 0.4962],
      [0.5387, 0.513],
      [0.5303, 0.5335],
      [0.5256, 0.5554],
      [0.5244, 0.5752],
      [0.5263, 0.5889],
      [0.5326, 0.6007],
      [0.5447, 0.6169],
      [0.5613, 0.6352],
      [0.5815, 0.653],
      [0.6042, 0.6677],
      [0.6283, 0.6774],
      [0.6525, 0.6811],
      [0.6755, 0.6784],
      [0.6963, 0.6698],
      [0.7139, 0.6559],
      [0.7277, 0.638],
      [0.7373, 0.6175],
      [0.7428, 0.5959],
      [0.7443, 0.5749],
      [0.7425, 0.5561],
    ],
  };
  const cvc = document.createElement('canvas');
  cvc.width = 1920;
  cvc.height = 1080;
  const cg = cvc.getContext('2d'),
    tear = Array.from({ length: 10 }, (_, i) => load(`c-${i}.webp`));
  let tk = 0,
    shown = -1;
  function paintCave(i) {
    if (!ok(tear[9])) return;
    while (i < 9 && !ok(tear[i])) i++;
    if (i === shown) return;
    shown = i;
    const [x0, y0, x1, y1] = CV.box,
      a = x0 * 1920,
      b = y0 * 1080,
      w = (x1 - x0) * 1920,
      q = (y1 - y0) * 1080;
    cg.clearRect(0, 0, 1920, 1080);
    cg.drawImage(tear[9], 0, 0, 1920, 1080);
    if (i < 9) {
      cg.clearRect(a + 3, b + 3, w - 6, q - 6);
      cg.drawImage(tear[i], a, b, w, q);
    }
  }
  const waveY = (x, he) => he + 0.045 * Math.sin(x * 8 + tNow / 420) + 0.018 * Math.sin(x * 21 - tNow / 300);
  /* one flat canvas per picture: a dim copy, and the pieces that build it or carry it away */
  const SHA = [
      [0, 0],
      [260, 0],
      [550, 0],
      [800, 0],
      [1000, 0],
      [0, 625],
      [200, 625],
      [470, 625],
      [740, 625],
      [1000, 625],
    ],
    SHT = [
      [0, 1, 5],
      [1, 5, 6],
      [1, 2, 6],
      [2, 6, 7],
      [2, 3, 7],
      [3, 7, 8],
      [3, 4, 8],
      [4, 8, 9],
    ];
  function pieces(p, el, r, out) {
    const im = p.im || (p.im = load(p.img + '.webp'));
    if (!ok(im)) return;
    const full = r > 0.995;
    if (el._r === r && el._o === out) return;
    el._r = r;
    el._o = out;
    const c = el._c || (el._c = $('.im', el).getContext('2d')),
      w = 1000,
      q = 625,
      e = 1 - r,
      put1 = () => c.drawImage(im, 0, 0, w, q);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    put1();
    if (full) return;
    c.fillStyle = 'rgba(22,16,70,.72)';
    c.fillRect(0, 0, w, q);
    for (let k = 0; k < N[p.fx]; k++) {
      const s = k % 2 ? 1 : -1;
      c.save();
      c.beginPath();
      if (p.fx === 'shard') {
        const d = cl(e * 1.5 - k * 0.05),
          x = out ? -d * (10 + k * 4) : s * d * (18 + k * 7),
          y = out ? d * d * (60 + k * 12) : ((k % 3) - 1) * d * 46,
          z = out ? 1 : 1 - d * 0.35;
        c.globalAlpha = 1 - d;
        c.translate(500 + x * 10, 312.5 + y * 6.25);
        c.rotate(s * d * (out ? 0.45 : 0.59));
        c.scale(z, z);
        c.translate(-500, -312.5);
        SHT[k].forEach((v, i) => (i ? c.lineTo(...SHA[v]) : c.moveTo(...SHA[v])));
        c.closePath();
      }
      if (p.fx === 'iris') {
        const z = 1 + e * 0.3;
        c.arc(500, 337, Math.max(0, r * 650), 0, 7);
        c.clip();
        c.translate(500, 312);
        c.scale(z, z);
        c.translate(-500, -312);
        put1();
        c.restore();
        continue;
      }
      if (p.fx === 'door') {
        c.translate(s * e * 520, 0);
        c.rect(k ? 500 : 0, 0, 500, q);
      }
      if (p.fx === 'fan') {
        const d = cl(e * 1.6 - k * 0.22);
        c.translate(0, (k % 2 ? 1 : -1) * (out ? -1 : 1) * d * 650);
        c.rect((k * w) / 3, 0, w / 3 + 1, q);
      }
      if (p.fx === 'bars') {
        const d = cl(e * 1.7 - (out ? 8 - k : k) * 0.08);
        if (d >= 1) {
          c.restore();
          continue;
        }
        if (!out) c.translate(0, q * d);
        c.scale(1, 1 - d);
        c.rect((k * w) / 9, 0, w / 9 + 1, q);
      }
      c.clip();
      put1();
      c.restore();
    }
  }
  /* the shiba's places down the page. Crossing into a new part starts one whole leap that plays by itself: crouch, leap, land, bounce */
  let seat = 0,
    trip = null,
    sq = 9,
    lastPos = null;
  /* ---------- the workshop: weapons hang on the wall, the shiba runs, leaps, takes one, and shows what it can do ---------- */
  const ws = { x: 0, k: 0, held: -1, ph: 'stand', t: 0, fly: null, shown: -1, wait: 0, hot: [0, 0, 0, 0, 0] };
  let SG = null,
    shopC = null,
    shopN = -1;
  /* all measures of the workshop; worked out again when the window changes */
  const shop = () => {
    if (SG && SG.W === W && SG.H === H) return SG;
    const s1 = small(),
      wide = W > 1240,
      F = H * (s1 ? 0.975 : 0.93),
      u = s1 ? Math.min(50, H * 0.06) : Math.min(122, H * 0.134, W * 0.082),
      x0 = W * (s1 ? 0.03 : wide ? 0.125 : 0.02),
      x1 = W * (s1 ? 0.97 : wide ? 0.655 : 0.63),
      n = s1 || !wide ? 5 : 6,
      gap = (x1 - x0) / n,
      nu = s1 ? Math.min(gap / 1.25, u * 0.62) : Math.min(gap / 2.42, (F - u * 2.5 - 128) / 4.4),
      base = s1 ? F - 2 : F - u * 2.42,
      xs = P.map((_, i) => x0 + gap * (i + 0.5));
    SG = { W, H, s1, wide, F, u, gap, nu, base, xs, x0, n, grip: s1 ? nu * 0.85 : nu * 1.32, wu: s1 ? nu : nu * 0.92 };
    shopN = -1;
    if (ws.x) ws.x = xs[ws.held >= 0 ? ws.held : cur];
    wks.forEach((b, i) => {
      b.style.left = x0 + gap * i + 'px';
      b.style.width = gap + 'px';
      b.style.top = base - nu * 4.25 + 'px';
      b.style.height = nu * 4.25 + 34 + 'px';
      b.hidden = s1 || i >= n;
    });
    return SG;
  };
  /* everything that never moves is drawn once */
  const shopArt = () => {
    const S0 = shop(),
      names = ['ws-niche', 'ws-empty', 'ws-forge', 'ws-anvil', 'ws-bench', 'ws-barrel', 'ws-grind', 'ws-shelf', 'ws-banner', 'ws-lamp', 'ws-floor'];
    let n = 0;
    for (const k of names) if (ok(TH[k] || (TH[k] = load(`x-${k}.webp`)))) n++;
    if (n === shopN && shopC) return shopC;
    shopN = n;
    shopC = shopC || document.createElement('canvas');
    shopC.width = W * wK;
    shopC.height = H * wK;
    const c = shopC.getContext('2d'),
      { F, u, nu, base, xs, gap, s1, wide } = S0;
    c.setTransform(wK, 0, 0, wK, 0, 0);
    /* the wall is a little darker behind the rack */
    if (!s1) {
      const q = c.createLinearGradient(0, 0, W * 0.72, 0);
      q.addColorStop(0, 'rgba(30,24,104,.62)');
      q.addColorStop(0.75, 'rgba(30,24,104,.5)');
      q.addColorStop(1, 'rgba(30,24,104,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, W * 0.72, F);
    }
    const fw = 8 * u * 0.8;
    for (let x = -((W * 0.13) % fw); x < W; x += fw) thing(c, 'ws-floor', x + fw / 2, F - u * 0.02, u * 0.8, 1);
    if (!s1) {
      for (let i = 0; i < S0.n; i++) {
        const x = S0.x0 + gap * (i + 0.5);
        thing(c, i < 5 ? 'ws-niche' : 'ws-empty', x, base, nu, 1);
      }
      const top = base - nu * 4.3;
      if (top > 190) for (let i = 1; i < S0.n; i += 2) thing(c, 'ws-lamp', S0.x0 + gap * i, top - nu * 0.05, nu * 0.62, 1);
      if (wide) thing(c, 'ws-forge', W * 0.045, F + u * 0.02, u * 0.86, 1);
      thing(c, 'ws-anvil', W * (wide ? 0.6 : 0.5), F, u * 0.62, 1);
      thing(c, 'ws-grind', W * (wide ? 0.255 : 0.17), F, u * 0.6, 1);
      thing(c, 'ws-barrel', W * 0.69, F, u * 0.8, 1);
      thing(c, 'ws-bench', W * 0.83, F, u * 0.92, 1);
      thing(c, 'ws-barrel', W * 0.965, F, u * 0.7, 1);
      if (H > 760) thing(c, 'ws-banner', W * 0.978, F - u * 2.1, u * 1.05, 1);
    }
    c.globalAlpha = 1;
    return shopC;
  };
  function drawShop(c, st, al, out) {
    if (al <= 0.003 || ws.k <= 0.002) return;
    const S0 = shop(),
      { F, u, nu, xs, base, grip, wu, s1, wide } = S0,
      k = sm(0, 1, ws.k),
      y0 = out + (1 - k) * H * 0.3;
    c.save();
    c.globalAlpha = al * k;
    c.drawImage(shopArt(), 0, y0, W, H);
    c.translate(0, y0);
    /* light behind each weapon: strong for the one that is wanted */
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      ws.hot[i] = mix(ws.hot[i], i === cur ? 1 : wks[i] && wks[i].matches(':hover') ? 0.8 : 0.22, still ? 1 : 0.14);
      const w0 = s1 ? nu * 1.5 : nu * 1.5;
      c.globalAlpha = al * k * ws.hot[i] * 0.8;
      c.drawImage(GLOW(TINT[P[i].w]), xs[i] - w0, base - (s1 ? nu * 1.3 : nu * 2.1) - w0 * 1.35, w0 * 2, w0 * 2.7);
    }
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 5; i++) {
      if (ws.held === i || (ws.fly && ws.fly.i === i)) continue;
      const wob = i === cur && ws.ph !== 'stand' ? Math.sin(tNow / 40) * 0.03 : 0;
      c.save();
      c.translate(xs[i], base - grip);
      c.rotate(wob);
      thing(c, 'w-' + P[i].w, 0, 0, wu, al * k);
      c.restore();
    }
    if (wide && !s1) {
      const x = W * 0.045,
        y = F - u * 0.36,
        f = still ? 1 : 0.8 + 0.2 * Math.sin(tNow / 110) * Math.sin(tNow / 170);
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = al * k * 0.5 * f;
      c.drawImage(warm, x - u * 3.4, y - u * 3.6, u * 6.8, u * 6.4);
      c.globalCompositeOperation = 'source-over';
      flames(c, x, y, u * 0.62, al * k * 0.95);
    }
    c.restore();
  }
  const GL2 = {};
  const GLOW = (col) => GL2[col] || (GL2[col] = radial(64, [[0, col], [0.45, col + '66'], [1, col + '00']]));
  /* three heats of flame, without blur: cheap enough to draw every frame */
  const flames = (c, x, y, s, al) => {
    const t = tNow / 1000;
    c.globalAlpha = al;
    for (const [l, col] of [[1, '#FF7A35'], [0.72, '#FFB04A'], [0.44, '#FFE9A0']])
      for (const j of [-1, 1, 0]) {
        const hh = s * 1.7 * l * (still ? 1 : 1 + 0.16 * Math.sin(t * 8.3 + j * 2.1 + l * 3)) * (j ? 0.64 : 1),
          w = s * 0.42 * l * (j ? 0.8 : 1),
          bx = x + j * s * 0.4 * l,
          tp1 = bx + s * 0.18 * Math.sin(t * 5.1 + j * 1.7 + l) * l;
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(tp1, y - hh);
        c.bezierCurveTo(tp1 + w * 0.35, y - hh * 0.62, bx + w * 1.35, y - hh * 0.42, bx + w * 0.8, y);
        c.lineTo(bx - w * 0.8, y);
        c.bezierCurveTo(bx - w * 1.35, y - hh * 0.42, tp1 - w * 0.55, y - hh * 0.55, tp1, y - hh);
        c.fill();
      }
    c.globalAlpha = 1;
  };
  const putBack = () => {
    if (ws.held < 0) return;
    ws.fly = { i: ws.held, t: 0, x: X.x + X.u * 0.6, y: X.y - X.u * 0.9 };
    ws.held = -1;
  };
  /* the weapon turns through the air back to its hook */
  function drawFly(c, dt, out) {
    const f = ws.fly;
    if (!f) return;
    f.t += dt / 0.4;
    const S0 = shop();
    if (f.t >= 1) {
      ws.fly = null;
      spark(S0.xs[f.i], S0.base - S0.grip + out, 6, 150, TINT[P[f.i].w]);
      return;
    }
    const e = sm(0, 1, f.t);
    c.save();
    c.translate(mix(f.x, S0.xs[f.i], e), mix(f.y, S0.base - S0.grip + out, e) - Math.sin(Math.PI * f.t) * S0.u * 0.9);
    c.rotate((1 - e) * (1.9 + 6.283) * (S0.xs[f.i] < f.x ? -1 : 1));
    thing(c, 'w-' + P[f.i].w, 0, 0, mix(S0.u * 0.9, S0.wu, e), 1);
    c.restore();
  }
  const showCard = (i) => {
    if (ws.shown === i) return;
    pjs.forEach((e, k) => {
      if (k === ws.shown && i !== k) {
        e.classList.remove('on');
        e.classList.add('off');
        clearTimeout(e._t);
        e._t = setTimeout(() => e.classList.remove('off'), 150);
      }
      if (k === i) {
        clearTimeout(e._t);
        e.classList.remove('off');
        e.classList.add('on');
      }
    });
    ws.shown = i;
    if (i >= 0 && !still && ws.k > 0.6) {
      const b = pjs[i].getBoundingClientRect(),
        y = b.top + b.height * 0.47;
      arcs.push({ k: 'thrust', x: b.left - b.width * 0.25, y, R: b.width * 1.6, t: 0, d: 0.36, c: TINT[P[i].w] });
      spark(b.left + 10, y, 18, 420, TINT[P[i].w]);
    }
  };
  /* one step of the shiba at work. Gives his pose; asked for another weapon he drops everything and goes */
  function work(dt, want, hx, hy, hu) {
    const S0 = shop(),
      u = mix(hu, S0.u, ws.k),
      goal = S0.xs[want],
      lift = S0.s1 ? u * 0.35 : u * 0.95,
      pose = (m, y, o) => ({ x: ws.x, y: hy + y, u, m, sq: 1, face: 1, sh: y > -2, ...o });
    if (!ws.x) ws.x = hx;
    if (still) {
      ws.x = goal;
      ws.held = want;
      showCard(want);
      return pose('idle', 0);
    }
    if (ws.k < 0.45) {
      if (ws.held >= 0) putBack();
      ws.ph = 'stand';
      return pose('idle', 0);
    }
    if (ws.ph === 'stand') {
      if (ws.held === want) {
        ws.wait += dt;
        if (ws.wait > 0.15) showCard(want);
        showT += dt;
        if (showT > 6.5 && X.sl < 0) {
          showT = 0;
          swing();
        }
        return pose('idle', 0);
      }
      if (!ok(sp(P[want].w + '-idle')) || !ok(sp(P[want].w + '-atk'))) {
        arm(P[want].w);
        return pose('idle', 0);
      }
      putBack();
      X.sl = -1;
      if (ws.shown !== want) showCard(-1);
      ws.ph = 'run';
      ws.v = Math.max(950, Math.abs(goal - ws.x) / 0.36);
    }
    if (ws.ph === 'run') {
      const d = goal - ws.x,
        st1 = Math.max(ws.v, Math.abs(d) / 0.36) * dt;
      if (Math.abs(d) <= st1) {
        ws.x = goal;
        ws.ph = 'leap';
        ws.t = 0;
      } else {
        ws.x += Math.sign(d) * st1;
        if (Math.random() < 0.35) puffs.push({ x: ws.x, y: hy - 4, vx: -60 * Math.sign(d), vy: -16, r: 5, l: 0.6, d: 1.5 });
        return pose('fr', 0, { face: Math.sign(d) });
      }
    }
    if (ws.ph === 'leap') {
      ws.t += dt / (S0.s1 ? 0.22 : 0.3);
      if (ws.t < 1) {
        const q = cl((ws.t - 0.22) / 0.78);
        return pose('gr', -lift * Math.sin((q * Math.PI) / 2), { gt: ws.t, sq: ws.t < 0.22 ? 0.9 : 1.05 });
      }
      if (cur !== want || P[want] === undefined) ws.ph = 'stand';
      ws.held = want;
      ws.ph = 'land';
      ws.t = 0;
      ws.wait = 0;
      X.w = P[want].w;
      X.mx = 1;
      showT = 0;
      spark(ws.x + u * 0.3, hy - lift - u * 1.9, 16, 300, TINT[P[want].w]);
      arcs.push({ k: 'burst', x: ws.x + u * 0.2, y: hy - lift - u * 1.9, R: u * 0.8, t: 0, d: 0.3, c: TINT[P[want].w] });
      swing();
    }
    ws.t += dt / 0.2;
    if (ws.t >= 1) {
      ws.ph = 'stand';
      sq = 0;
      puffAt(ws.x, hy, 8, 110);
      return pose('idle', 0);
    }
    return pose('idle', -lift * (1 - ws.t * ws.t));
  }
  const LAND = (q) => (q < 0.16 ? 0 : q < 0.8 ? (q - 0.16) / 0.64 : 1);
  function perch(rA, rR, rD, rP, arm0) {
    const sm1 = small(),
      sH = sm1 ? 56 : Math.min(120, H * 0.145),
      at = [
        () => arm0,
        () => treeAt(rR),
        () => [W * 0.15, Math.min(H * 0.95 + Math.max(0, rD.top - H * 0.3), rP.top - 40), sH],
        () => [sm1 ? W * 0.5 : W * 0.41, rP.top + $('.alb').offsetTop + 5, sH],
      ];
    const to0 = trip ? trip.to : seat,
      h2 = (i) => (to0 >= i ? H * 0.06 : 0);
    let want = rP.top < H * 0.48 + h2(3) ? 3 : rD.top < H * 0.3 + h2(2) && !sm1 ? 2 : rR.top < H * 0.42 + h2(1) ? 1 : 0;
    const jumped = lastPos !== null && Math.abs(ys - lastPos) > H * 0.9;
    lastPos = ys;
    if (still || warp || jumped) {
      trip = null;
      seat = want;
    }
    if (want !== to0 && !still && !(warp || jumped)) {
      const p = trip ? [X.x, X.y, X.u] : null;
      trip = { from: p ? () => p : at[seat], to: want, q: p ? 0.16 : 0 };
      X.sl = -1;
      const a = trip.from(),
        b = at[want]();
      trip.d = 0.82 + 0.22 * Math.min(1.4, Math.hypot(b[0] - a[0], b[1] - a[1]) / H);
      trip.a0 = [a[0], cl(a[1], -a[2] * 0.4, H + a[2] * 2), a[2]];
      trip.far = Math.abs(a[1] - b[1]) > H * 0.42;
    }
    if (!trip) {
      const p = at[seat]();
      return { p, m: 'idle', air: 0, to: seat };
    }
    const T = trip,
      was = T.q,
      b = at[T.to](),
      a = T.a0;
    T.q += dtNow / T.d;
    const q = Math.min(1, T.q),
      e0 = LAND(q),
      e = e0 * (1.12 - 0.12 * e0),
      up = Math.max(b[1] < a[1] ? H * 0.1 : H * 0.06, b[2] * 1.5),
      dir = b[0] < a[0] - 4 ? -1 : 1;
    if (was < 0.16) {
      const l = T.from();
      if (q < 0.16) {
        a[0] = l[0];
        a[1] = cl(l[1], -a[2] * 0.4, H + a[2] * 2);
      }
    }
    let x = mix(a[0], b[0], e0),
      y =
        mix(a[1], b[1], b[1] > a[1] ? e0 * e0 * 0.55 + e0 * 0.45 : 1 - (1 - e0) * (1 - e0) * 0.55 - (1 - e0) * 0.45) -
        Math.sin(Math.PI * e0) * up,
      u = mix(a[2], b[2], sm(0, 1, e0));
    if (was < 0.8 && q >= 0.8) {
      sq = 0;
      puffAt(b[0], b[1], 10, 110);
    }
    if (q > 0.8) {
      const k = (q - 0.8) / 0.2;
      y = b[1] - Math.sin(Math.PI * k) * b[2] * 0.2;
    }
    if (T.q >= 1) {
      seat = T.to;
      trip = null;
      sq = 0;
      return { p: b, m: 'idle', air: 0, to: seat };
    }
    const mid = e0 > 0.3 && e0 < 0.8,
      m = T.far && mid ? (b[1] > a[1] ? 'fall' : 'fly') : 'jump',
      jt = q < 0.16 ? (q / 0.16) * 0.13 : q < 0.8 ? 0.16 + e0 * 0.68 : 0.97;
    return {
      p: [x, y, u],
      m,
      jt,
      air: q >= 0.16 && q < 0.8 ? 1 : 0,
      dir,
      to: T.to,
      sq: q < 0.16 ? 1 - 0.2 * Math.sin((Math.PI * q) / 0.16) : q < 0.8 ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, e0 * 1.6)) : 0,
    };
  }
  let dtNow = 0.016;
  /* the world tree: scroll lights one branch after another, until a click takes over: then every world is a switch of its own */
  const tb = $('#yg'),
    tcv = $('#tc'),
    tx = tcv.getContext('2d'),
    wns = $$('.wn'),
    wds = $$('.sp');
  let lit = [0, 0, 0, 0, 0],
    big = [0, 0, 0, 0, 0],
    skOn = [],
    skMine = false,
    skSeg = -1,
    skT = [9, 9, 9, 9, 9],
    glow = [0, 0, 0, 0, 0],
    box = null;
  /* skOn holds the lit worlds, the last one lit is the one described on the right */
  const setSkills = (l) => {
    SK.forEach((_, k) => {
      if (l.includes(k) !== skOn.includes(k)) skT[k] = 0;
    });
    skOn = l;
    if (l.length) orb.at = l[l.length - 1];
    const at = l.length ? l[l.length - 1] : SK.length;
    wds.forEach((e, k) => {
      e.hidden = k !== at;
    });
    wns.forEach((e, k) => {
      e.setAttribute('aria-pressed', l.includes(k));
      e.classList.toggle('at', k === at);
    });
  };
  const pickSkill = (i) => {
    skMine = true;
    const front = skOn[skOn.length - 1] === i;
    setSkills(front ? skOn.filter((k) => k !== i) : [...skOn.filter((k) => k !== i), i]);
  };
  const toFront = (i) => {
    if (skOn[skOn.length - 1] !== i) pickSkill(i);
  };
  const spin = (d) => toFront((((skOn.length ? orb.at : orb.at - d) + d) + 5) % 5);
  /* the box: closed it shows the projects, open it tells what was made in each */
  let boxOpen = false,
    boxH = [0, 0];
  const setBox = (v) => {
    if (v && !skOn.length) toFront(orb.at);
    boxOpen = v;
    $('#wb').classList.toggle('open', v);
    $('#more').textContent = v ? 'Close' : 'See what I made';
    $('#more').setAttribute('aria-expanded', v);
    $('#wp').style.height = small() ? '' : boxH[+v] + 'px';
    if (!v) $$('.sp').forEach((e) => (e.scrollTop = 0));
  };
  const treeBox = () => {
    const s = tb.offsetWidth;
    return (box = small() ? { x: tb.offsetLeft - s / 2, y: tb.offsetTop, s } : { x: tb.offsetLeft, y: tb.offsetTop - s / 2, s });
  };
  const treeAt = (rR) => {
    const b = box || treeBox(),
      top = rR.top > 0 ? rR.top : Math.min(0, rR.bottom - H);
    return [b.x + b.s * 0.64, top + b.y + b.s * 0.779, Math.max(38, b.s * 0.078)];
  };
  function drawTree(dt, pr, on) {
    const b = treeBox(),
      k = Math.min(D, 1.5),
      n = Math.round(b.s * k);
    if (tcv.width !== n) tcv.width = tcv.height = n;
    const seg = Math.min(4, Math.floor(pr * 5)),
      s = b.s,
      c = tx;
    if (seg !== skSeg) {
      const first = skSeg < 0;
      skSeg = seg;
      if (!skMine) {
        setSkills(SK.map((_, k) => k).slice(0, seg + 1));
        if (!first && on && !still && X.sl < 0 && Y.m === 'idle') swing();
      }
    }
    const at = skOn.length ? skOn[skOn.length - 1] : -1;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, s, s);
    c.lineCap = c.lineJoin = 'round';
    TR.forEach((p, i) => {
      const go = skOn.includes(i) ? 1 : 0;
      skT[i] += dt;
      lit[i] = mix(lit[i], go, still ? 1 : 1 - Math.exp(-dt * (go ? 6.5 : 5)));
      glow[i] = mix(glow[i], go ? (i === at ? 1 : 0.85) : 0.2, still ? 1 : 1 - Math.exp(-dt * 6));
      big[i] = mix(big[i], go ? (i === at ? 1 : 0.6) : 0, still ? 1 : 1 - Math.exp(-dt * 6));
      const L = lit[i],
        m = p.length - 1,
        col = SK[i][5],
        pt = (v) => {
          const z = cl(v) * m,
            a = Math.min(m - 1, Math.floor(z)),
            f = z - a;
          return [mix(p[a][0], p[a + 1][0], f) * s, mix(p[a][1], p[a + 1][1], f) * s];
        };
      if (L > 0.02) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = col;
        for (const [w, o] of [
          [s * 0.034, 0.1],
          [s * 0.02, 0.16],
          [s * 0.01, 0.35],
          [s * 0.0035, 0.95],
        ]) {
          c.globalAlpha = o * glow[i];
          c.lineWidth = w;
          c.beginPath();
          for (let v = 0; v <= 30; v++) c.lineTo(...pt(0.06 + (v / 30) * L * 0.94));
          c.stroke();
        }
        if (!still && go)
          for (let q = 0; q < 4; q++) {
            const w0 = (tNow / 1500 + q / 4) % 1,
              v = w0 * L,
              [x, y] = pt(0.06 + v * 0.94);
            c.globalAlpha = glow[i] * Math.sin(Math.PI * v);
            c.drawImage(dotImg, x - s * 0.022, y - s * 0.022, s * 0.044, s * 0.044);
          }
        if (!still && skT[i] < (go ? 0.48 : 0.42)) {
          const v = go ? skT[i] / 0.48 : 1 - skT[i] / 0.42,
            [x, y] = pt(0.06 + cl(v) * 0.94),
            z = s * 0.062;
          c.globalAlpha = 1;
          for (let q = 0; q < 2; q++) c.drawImage(dotImg, x - z, y - z, z * 2, z * 2);
        }
        c.restore();
      }
      const [x, y0] = pt(1),
        y = y0 + Math.sin(tNow / 900 + i * 1.3) * s * 0.005,
        B = big[i],
        R = s * (0.052 + 0.016 * B),
        w = SKW[i];
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.25 + 0.55 * B;
      c.drawImage(dotImg, x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2);
      c.restore();
      c.strokeStyle = col;
      c.lineWidth = 1.6;
      c.globalAlpha = 0.35 + 0.6 * B;
      const a0 = (tNow / 2600) * (i % 2 ? 1 : -1);
      for (let q = 0; q < 6; q++) {
        c.beginPath();
        c.arc(x, y, R * 1.42, a0 + q * 1.047, a0 + q * 1.047 + 0.7);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (ok(w)) {
        const z = R * 1.83;
        c.drawImage(w, x - z, y - z, z * 2, z * 2);
      }
    });
  }
  /* teleport: a portal swallows the shiba, fills the screen, and opens again where the link leads */
  let warp = null,
    tpS = 1,
    dogAt = null;
  /* a tear in the air: a leaning slit with a ragged, burning rim. o says how far it is open */
  const LEAN = -1.12,
    LC = Math.cos(LEAN),
    LS = Math.sin(LEAN),
    rnd1 = (v) => {
      const q = Math.sin(v * 127.1 + 11.7) * 43758.5453;
      return q - Math.floor(q);
    };
  const tearPath = (c, x, y, R, o, t, seed, fl) => {
    const n = 34,
      L = [],
      Q2 = [];
    for (let i = 0; i <= n; i++) {
      const v = (i / n) * 2 - 1,
        b = Math.pow(Math.max(0, 1 - v * v), 0.8),
        sp = i % 7 === 3 ? 1.5 : i % 7 === 5 ? 0.8 : 1,
        w = R * 0.4 * o * b,
        j = 0.035 * R * Math.min(1, o) * Math.sin(t * 22 + i * 1.9) * b,
        l = -(w * sp * (0.9 + 0.2 * rnd1(seed + i)) + j),
        r = w * sp * (0.9 + 0.2 * rnd1(seed * 3 + i)) - j;
      L.push([x + (v * R * LC - l * LS) * fl, y + v * R * LS + l * LC]);
      Q2.push([x + (v * R * LC - r * LS) * fl, y + v * R * LS + r * LC]);
    }
    const P2 = L.concat(Q2.reverse());
    c.beginPath();
    P2.forEach((v) => c.lineTo(v[0], v[1]));
    c.closePath();
    return P2;
  };
  /* what lies between two pages */
  const between = (c, x, y, R, t, al) => {
    const q = c.createRadialGradient(x, y, 0, x, y, R);
    q.addColorStop(0, '#4A1678');
    q.addColorStop(0.55, '#241058');
    q.addColorStop(1, '#130E40');
    c.globalAlpha = al;
    c.fillStyle = q;
    c.fillRect(-20, -20, W + 40, H + 40);
    c.lineWidth = Math.max(1.6, R * 0.004);
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = ['#FF7FB8', '#6FF0CC', '#8FE4FF'][i % 3];
      c.globalAlpha = al * 0.5;
      c.beginPath();
      for (let k = 0; k <= 30; k++) {
        const v = k / 30,
          a = i * 0.7 + v * 4.2 - t * 3,
          r = R * (0.1 + v * 0.95);
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.stroke();
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const v = (t * 0.9 + i * 0.618) % 1,
        a = i * 2.4 + v * 1.6,
        r = R * v,
        z = 2 + R * 0.012 * v;
      c.globalAlpha = al * Math.sin(Math.PI * v);
      c.drawImage(dotImg, x + Math.cos(a) * r - z, y + Math.sin(a) * r - z, z * 2, z * 2);
    }
    c.globalCompositeOperation = 'source-over';
  };
  function rift(c, x, y, R, o, t, seed, fl) {
    if (o < 0.004) return;
    c.save();
    const P2 = tearPath(c, x, y, R, o, t, seed, fl);
    c.save();
    c.clip();
    between(c, x, y, Math.min(R, Math.hypot(W, H)), t, 1);
    c.restore();
    c.beginPath();
    P2.forEach((v) => c.lineTo(v[0], v[1]));
    c.closePath();
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = 'round';
    const z = Math.min(1.7, 0.7 + R / 700);
    for (const [w, col, a] of [[26, '#7A3CFF', 0.2], [12, '#B06CFF', 0.45], [5, '#E9B8FF', 0.8], [2, '#FFFFFF', 1]]) {
      c.strokeStyle = col;
      c.globalAlpha = a * Math.min(1, o * 6);
      c.lineWidth = w * z;
      c.stroke();
    }
    /* small lightning along the rim */
    const beat = Math.floor(t * 30);
    c.strokeStyle = '#E9B8FF';
    c.lineWidth = 2;
    c.globalAlpha = 0.8 * Math.min(1, o * 4);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const v = P2[(i * 9 + beat * 3) % P2.length],
        dx = v[0] - x,
        dy = v[1] - y,
        l = Math.hypot(dx, dy) || 1;
      let px = v[0],
        py = v[1];
      c.moveTo(px, py);
      for (let k = 1; k < 4; k++) {
        px += (dx / l) * R * 0.06 + (rnd1(i * 9 + k + beat) - 0.5) * R * 0.1;
        py += (dy / l) * R * 0.06 + (rnd1(i * 5 + k + beat) - 0.5) * R * 0.1;
        c.lineTo(px, py);
      }
    }
    c.stroke();
    c.globalAlpha = 0.3 * Math.min(1, o * 2);
    c.drawImage(GLOW('#A050FF'), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
    c.restore();
  }
  /* the cut itself: a white line, thin at both ends */
  function airCut(c, x, y, R, k, al, fl) {
    if (k <= 0 || al <= 0) return;
    const x0 = x + LC * R * fl,
      y0 = y + LS * R,
      x1 = mix(x0, x - LC * R * fl, k),
      y1 = mix(y0, y - LS * R, k),
      l = Math.hypot(x1 - x0, y1 - y0) || 1,
      nx = -(y1 - y0) / l,
      ny = (x1 - x0) / l,
      mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [w, col, a] of [[30, '#B06CFF', 0.18], [13, '#B06CFF', 0.45], [4.5, '#FFFFFF', 1]]) {
      c.globalAlpha = al * a;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1);
      c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0);
      c.fill();
    }
    c.restore();
  }
  /* the shiba while he travels; he is drawn above everything, so his place on the page stays empty until he is there */
  const mover = (n, f, x, y, u, fl, sc, al) => {
    h.save();
    h.globalAlpha = al === undefined ? 1 : al;
    h.translate(x, y);
    h.scale(fl * (sc || 1), sc || 1);
    if (!frame(h, n, f, u)) frame(h, 'idle', X.f, u);
    h.restore();
  };
  const feet = () => {
    if (rEndTop() < H * 0.4 && dogAt) return [dogAt[0], dogAt[1] + rEndTop() + endU * 1.2, endU];
    return X.o > 0.3 ? [X.x, X.y, X.u] : null;
  };
  const seen1 = (p) => p && p[0] > 0 && p[0] < W && p[1] > H * 0.08 && p[1] < H * 1.04,
    onPage = (p) => (seen1(p) ? p : [W / 2, H * 0.62, small() ? 60 : Math.min(120, H * 0.15)]);
  function teleport(y, done) {
    if (warp) return;
    const a = onPage(feet());
    warp = { t: 0, y, done, a, no: !seen1(feet()), fl: a[0] < W * 0.62 ? 1 : -1, st: 0, s: {} };
    X.sl = -1;
    tpS = 0;
  }
  const once = (w, k, f) => {
    if (!w.s[k]) {
      w.s[k] = 1;
      f();
    }
  };
  function drawWarp() {
    if (!warp) return;
    /* real time, so a slow machine does not make the journey longer */
    const nowW = performance.now(),
      dt = Math.min(0.09, (nowW - (warp.last || nowW - 16)) / 1000);
    warp.last = nowW;
    try {
      warpStep(warp, dt);
    } catch (e) {
      /* whatever happens to the picture, the visitor still arrives */
      const w = warp;
      warp = null;
      tpS = 1;
      if (!w.st) {
        jump(w.y);
        w.done && w.done();
      }
    }
  }
  function warpStep(w, dt) {
    w.t += dt;
    const t = w.t,
      clock = tNow / 1000,
      far = Math.hypot(W, H);
    if (w.st === 0) {
      /* 1. draw the sword, one cut, and in */
      const [x, y, u] = w.a,
        fl = w.fl,
        cx = x + fl * u * 2.5,
        cy = y - u * 1.3,
        g1 = sm(0.5, 0.82, t),
        R = mix(u * 2.4, far * 1.9, g1 * g1),
        o = sm(0.27, 0.4, t) * mix(1, 1.6, g1),
        into = sm(0.36, 0.58, t);
      tpS = 0;
      if (t > 0.18) once(w, 'cut', () => spark(cx, cy, 24, 460, '#D79BFF'));
      airCut(h, cx, cy, u * 3, sm(0.17, 0.26, t), 1 - sm(0.32, 0.46, t), fl);
      rift(h, mix(cx, W / 2, g1), mix(cy, H / 2, g1), R, o, clock, 2, fl);
      if (w.no);
      else if (t < 0.36) mover('draw', t < 0.15 ? (t / 0.15) * 5 : Math.min(15, 5 + (t - 0.15) * 48), x, y, u, fl);
      else if (into < 1) mover('run', t * 24, mix(x, cx, into), y - into * u * 0.6, u, fl, 1 - 0.35 * into, 1 - sm(0.78, 1, into));
      if (t >= 0.84) {
        jump(w.y);
        w.done && w.done();
        w.st = 1;
        w.t = 0;
      }
      return;
    }
    if (w.st === 1) {
      /* 2. behind the cover the new page takes its place */
      h.save();
      between(h, W / 2, H / 2, far * 0.6, clock, 1);
      h.restore();
      if (t > 0.1) {
        w.st = 2;
        w.t = 0;
      }
      return;
    }
    /* 3. the cover clears; the air is cut once more, and he steps out */
    const [x, y, u] = onPage(feet()),
      fl = 1,
      cx = x - u * 1.25,
      cy = y - u * 1.05,
      R = u * 2.2,
      T = t - 0.1,
      o = sm(0.07, 0.2, T) * (1 - sm(0.44, 0.62, T));
    if (t < 0.2) {
      h.save();
      between(h, W / 2, H / 2, far * 0.6, clock, 1 - sm(0, 0.2, t));
      h.restore();
    }
    /* his place is not on the screen: the page is simply there */
    if (T < 0.02) w.off = !seen1(feet());
    if (w.off) {
      if (t > 0.22) {
        tpS = 1;
        warp = null;
      }
      return;
    }
    if (T > 0.04) once(w, 'cut2', () => spark(cx, cy, 20, 420, '#D79BFF'));
    airCut(h, cx, cy, R * 1.25, sm(0, 0.08, T), 1 - sm(0.12, 0.24, T), fl);
    rift(h, cx, cy, R, o, clock, 4, fl);
    if (T > 0.15) {
      const s1 = T - 0.15,
        q = sm(0, 0.26, s1),
        px = mix(cx + u * 0.5, x, q),
        py = y - Math.sin(Math.PI * q) * u * 0.35;
      h.save();
      if (q < 0.85) {
        /* only what has passed the slit can be seen */
        h.beginPath();
        h.moveTo(cx + LC * R * 3, cy + LS * R * 3);
        h.lineTo(cx - LC * R * 3, cy - LS * R * 3);
        h.lineTo(W + R * 3, cy - LS * R * 3);
        h.lineTo(W + R * 3, cy + LS * R * 3);
        h.closePath();
        h.clip();
      }
      if (q < 0.55) mover('run', s1 * 26, px, py, u, fl);
      else if (q < 1) mover('jump', 8 + ((q - 0.55) / 0.45) * 7.5, px, py, u, fl);
      else {
        once(w, 'down', () => {
          sq = 0;
          spark(x, y, 12, 260, '#8FE4FF');
        });
        mover('idle', X.f, x, y, u, fl);
      }
      h.restore();
    }
    if (T > 0.64) {
      tpS = 1;
      warp = null;
    }
  }
  let endU = 60;
  let upP = false,
    upw = false,
    wdir = 1;
  function scene(dt) {
    if (sv < -1.2) upw = true;
    else if (sv > 1.2) upw = false;
    wdir = mix(wdir, upw ? -1 : 1, 1 - Math.exp(-dt * 5));
    if (wdir < -0.3) upP = true;
    else if (wdir > 0.3) upP = false;
    const ph = prog('hero'),
      pr = prog('room'),
      pa = prog('arm'),
      rR = Q('room'),
      rA = Q('arm'),
      rD = Q('road'),
      rP = Q('part'),
      rE = Q('end');
    const inHero = rA.top > H * 0.98,
      inArm = !inHero && rR.top > H * 0.6,
      inRoom = !inHero && !inArm && rD.top > H * 0.6,
      inRoad = !inHero && !inRoom && !inArm && rP.top > H * 0.45,
      inPart = !inHero && !inRoom && !inArm && !inRoad && rE.top > H * 0.55;
    const act = inHero ? 'hero' : inArm ? 'arm' : inRoom ? 'room' : inRoad ? 'road' : inPart ? 'part' : 'end',
      bob = Math.sin(tNow / 520) * 7,
      st = { act, ph, pr, ex: 0, lamp: 0, cave: 0, wind: 0, arms: [] };
    slow = mix(slow, Math.abs(sv), 0.25);
    if (slow > 1.1) going = true;
    else if (slow < 0.3) going = false;
    dist = 0;
    /* 1. a cave, a book, a cut in the page, and the drop behind it */
    const sm1 = small(),
      flX = inHero && ph > 0.5 && ws.x ? ws.x : W * 0.5,
      flY = H * (sm1 ? 0.975 : 0.93),
      flU = sm1 ? 54 : Math.min(150, H * 0.172),
      rise0 = sm(0.8, 0.93, ph),
      gone = ph > 0.025,
      sx0 = shake * Math.sin(tNow / 17) * 9,
      sy0 = shake * Math.cos(tNow / 13) * 7;
    shake = Math.max(0, shake - dt * 3.4);
    if (inHero && gone && armed) {
      armed = false;
      if (ph < 0.12) strike();
      else tk = 9;
    }
    if (ph < 0.015 && tk < 3) armed = true;
    const open1 = gone && (X.sl > 0.18 || (X.sl < 0 && !armed) || still) ? 3 + 6 * sm(0.03, 0.13, ph) : 0;
    if (open1 && tk < 0.05 && inHero && ph < 0.12) shake = flash = 1;
    tk = still ? open1 : mix(tk, open1, 1 - Math.exp(-dt * 8));
    put($('#h0'), 1 - sm(0.05, 0.11, ph));
    const hi = sm(0.46, 0.52, ph) * (1 - sm(0.74, 0.8, ph));
    put($('#h1'), hi);
    if (hi > 0.3) $$('[data-dec]', S.hero).forEach(say);
    const zq = cl((ph - 0.17) / 0.28),
      zoom = zq * zq * (1.6 - 0.6 * zq),
      cave = 1 - sm(0.425, 0.45, ph);
    st.cave = inHero ? cave : 0;
    show2('cave', st.cave);
    let T = null;
    if (st.cave > 0) {
      paintCave(Math.round(tk));
      const iw = Math.max(W, (H * 1920) / 1080) * 1.03,
        ih = (iw * 1080) / 1920,
        pan = sm1 ? mix(CV.foot[0] + 0.03, CV.hole[0], sm(0.12, 0.24, ph)) : mix(0.5, 0.56, sm(0.12, 0.26, ph)),
        px0 = Math.min(0, Math.max(W - iw, W / 2 - pan * iw)) - M.px * W * 0.012 + sx0,
        py0 = (sm1 ? -H * 0.07 : (H - ih) / 2) - M.py * H * 0.012 + sy0;
      const hx0 = px0 + CV.hole[0] * iw,
        hy0 = py0 + CV.hole[1] * ih,
        z = Math.exp(Math.log(22) * zoom),
        pz = sm(0, 0.8, zq),
        cx = mix(hx0, W / 2, pz),
        cy = mix(hy0, H * 0.5, pz);
      T = (p) => [cx + (px0 + p[0] * iw - hx0) * z, cy + (py0 + p[1] * ih - hy0) * z];
      const o = T([0, 0]);
      st.cv = [o[0], o[1], (iw * z) / 1920];
      st.cvb = 1 - sm(0.06, 0.2, ph);
      st.T = T;
      st.uu = CV.unit * iw * z;
      st.ring = null;
      st.hole = CV.ring.map(T);
      st.zoom = zoom;
      st.z = z;
      st.hz = [cx, cy, mix(0.5, 1, sm(0, 0.85, zq))];
    }
    const F = cl((ph - 0.3) / 0.57) * H * 3.4;
    st.wind = inHero ? sm(0.38, 0.47, ph) * (1 - sm(0.88, 0.94, ph)) : 0;
    show2('hero', inHero && ph > 0.02 ? 1 - sm(0.925, 0.965, ph) : 0);
    st.fern = inArm ? cl(rA.top / (H * 0.4) - 1.5) : inHero ? sm(0.9, 0.985, ph) : 0;
    st.F = F;
    st.rise = inHero ? rise0 : 1;
    st.out = rA.bottom < H ? rA.bottom - H : 0;
    if (inHero) ws.k = 0;
    if (rR.top < H * 1.2 && rR.bottom > 0) drawTree(dt, pr, inRoom && rR.top <= 0);
    /* 3. projects: a workshop. The scroll only says which weapon is wanted; everything else plays by itself */
    {
      const z = cl((scrollY - off.arm.t) / Math.max(1, off.arm.h - H)) * P.length,
        d = z - (cur + 0.5);
      if (Math.abs(d) > 0.56) cur = cl(Math.floor(z), 0, P.length - 1);
      if (cur !== tabs[0]._s) {
        tabs[0]._s = cur;
        for (const l of [tabs, wks]) l.forEach((b, i) => b.setAttribute('aria-current', i === cur));
        const tb = $('#tabs'),
          q = tabs[cur];
        tb.scrollTo({ left: q.offsetLeft - (tb.clientWidth - q.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
      }
    }
    const near = cur;
    /* how one world gives way to the next */
    st.hk = 0;
    const hallOut = sm(H * 0.9, H * 0.25, rR.top),
      dn = sm(H * 0.85, H * 0.12, rD.top),
      pn = sm(H * 0.9, H * 0.15, rP.top),
      en = sm(H * 1.32, H * 0.78, rE.top);
    /* everything behind the page is tied to the scroll position, so one place always melts into the next */
    st.sk = [
      ['arm', inHero ? sm(0.8, 0.98, ph) : 1],
      ['room', hallOut],
      ['road', dn],
      ['part', pn],
      ['end0', en],
    ];
    st.wall = dn * (1 - pn);
    st.en = en;
    st.hw = inHero ? 1 - sm(0.9, 0.99, ph) : 0;
    show2('hall', inHero ? (rise0 > 0 ? 1 : 0) : 1 - hallOut);
    st.veil = inHero ? 0 : cl(1 - rA.top / (H * 0.7));
    st.ring = st.edge = null;
    show2('pool', st.wall > 0.002 ? 1 : 0);
    st.circ = [0, 0, 0, 1];
    st.wy = rD.top * 0.16;
    show2('hive', pn * (1 - en));
    st.lamp = pn * (1 - en);
    st.pn = pn;
    if (grp.hall) cam = mix(cam || 120, inHero ? 120 : 120 + 30 * cl(1 - rA.top / H) + near * 9, inHero || still ? 1 : 1 - Math.exp(-dt * 2.6));
    const pd = cl(-rP.top / (S.part.offsetHeight || 1)),
      lw = Math.max(W * 0.8, H * 1.15),
      lcx = W * 0.84,
      gnd = H * 0.9;
    st.hive = [pd, lw, lcx, gnd];
    /* the shiba's part in all this */
    if (inHero) {
      if (ph < 0.5) ws.x = 0;
      ws.ph = 'stand';
      ws.held = -1;
      ws.fly = null;
      seat = 0;
      trip = null;
      lastPos = ys;
      /* one unbroken flight: crouch, leap, flip over at the top, dive through the page, level out, land. (px, py) is the middle of the body */
      const u0 = sm1 ? 76 : Math.min(128, H * 0.155),
        fu = sm1 ? 66 : Math.min(120, H * 0.15),
        jt = cl((ph - 0.135) / 0.15),
        land = cl((ph - 0.86) / 0.075),
        BC = 0.9;
      st.inHole = false;
      if (T && ph < 0.285) {
        const a = T(CV.foot),
          b = T(CV.hole),
          q = cl((jt - 0.1) / 0.9),
          up = u0 * (sm1 ? 1.9 : 1.2),
          sc = mix(1, 0.4, sm(0.42, 1, q)) * Math.min(st.z, 3),
          ay = a[1] - BC * u0 * Math.min(st.z, 3),
          c1x = mix(a[0], b[0], 0.62),
          c1y = Math.min(ay, b[1]) - up * 1.45,
          m = 1 - q,
          px = m * m * a[0] + 2 * m * q * c1x + q * q * b[0],
          py = m * m * ay + 2 * m * q * c1y + q * q * b[1],
          u = u0 * sc;
        Y = {
          x: px,
          y: py + BC * u,
          u,
          o: 1,
          a: 0,
          m: ph <= 0.135 ? 'idle' : upP && q > 0.16 ? 'fly' : q < 0.42 ? 'jump' : 'dive',
          jt: q < 0.42 ? (jt < 0.1 ? jt * 1.2 : 0.13 + (q / 0.42) * 0.5) : 0,
          df: cl((q - 0.42) / 0.5) * 7,
          hard: true,
          sh: ph <= 0.135,
        };
        X.zq = u;
      } else {
        const e = sm(0, 1, (ph - 0.285) / 0.165),
          wx1 = W * (sm1 ? 0.5 : 0.68),
          wy1 = H * (sm1 ? 0.72 : 0.56),
          sway = Math.sin(tNow / 900) * 12 * (1 - land) * e;
        if (land >= 1 && air) {
          puffAt(flX, flY, 20, 190);
          shake = 0.7;
          sq = 0;
        }
        air = land < 1;
        const h0 = T ? T(CV.hole) : [W / 2, H / 2],
          u1 = T ? u0 * 0.4 * Math.min(st.z, 3) : fu,
          u = mix(mix(u1, fu, e), flU, land),
          cyb = mix(mix(h0[1], wy1, e) + bob * e * (1 - land), flY - BC * flU, land * land);
        Y = {
          x: mix(mix(h0[0], wx1, e), flX, sm(0, 1, land)) + sway,
          y: cyb + BC * u + sy0,
          u,
          o: 1,
          a: sway * 0.005,
          m:
            upP && land < 1
              ? 'fly'
              : land >= 1
                ? ph < 0.95
                  ? 'jump'
                  : going
                    ? 'run'
                    : 'idle'
                : ph < 0.4
                  ? 'dive'
                  : land > 0.3
                    ? 'dive'
                    : 'fall',
          df: ph < 0.4 ? 7 + cl((ph - 0.35) / 0.05) * 4.4 : 12 + cl((land - 0.3) / 0.6) * 3.4,
          jt: 0.97,
          hard: true,
          sh: land >= 1,
        };
        dist = 0;
        st.inHole = st.cave > 0;
      }
    } else if (rE.top > -20) {
      const k = cl(1 - rA.top / H),
        out = rA.bottom < H ? rA.bottom - H : 0;
      dist = 0;
      dtNow = dt;
      const s = perch(rA, rR, rD, rP, [ws.x || flX, flY + out, mix(flU, shop().u, ws.k)]);
      st.who = s.to === 0 ? 'arm' : s.to === 2 && !trip ? null : 'room';
      Y = { x: s.p[0], y: s.p[1], u: s.p[2], o: 1, a: 0, m: s.m, jt: s.jt, sq: s.sq, face: s.dir || 1, hard: true, sh: !s.air };
      ws.k = cl(1 - rA.top / (H * 0.7));
      if (warp);
      else if (s.to === 0 && !trip) Y = { ...Y, ...work(dt, near, flX, flY + out, flU) };
      else if (ws.held >= 0) putBack();
    } else Y = { x: X.x, y: H * 3, u: X.u, o: 0, a: 0, m: 'idle', hard: true };
    lastCam = cam;
    if (Math.abs(sv) > 0.8 && Y.m === 'run') X.face = sv > 0 ? 1 : -1;
    if (Y.m === 'idle' || Y.m === 'fall') X.face = 1;
    if (Y.face) X.face = Y.face;
    /* in the workshop the weapon changes hands by itself, without a puff of dust */
    if (st.who === 'arm' && ws.held >= 0 && X.w !== P[ws.held].w) {
      X.w = P[ws.held].w;
      X.mx = 1;
    }
    if (st.who === 'arm' && ws.held < 0 && ws.ph !== 'stand') X.w = 'ears';
    const wpn = st.who === 'arm' ? X.w : 'ears';
    if (rP.top < H * 1.5) CAMP.forEach((n) => sp(n));
    if (rA.top < H * 3 && rR.top > 0) P.forEach((p, i) => Math.abs(i - near) < 2 && arm(p.w));
    if (X.w !== wpn) {
      if (X.o > 0.5 && !warp && actWas) {
        puffAt(X.x, X.y - X.u, 12, 130);
        spark(X.x, X.y - X.u, 12, 230, WC[wpn === 'ears' ? X.w : wpn]);
      }
      X.w = wpn;
      X.mx = 1;
    }
    if (act !== actWas) {
      actWas = act;
      if (act !== 'room' && boxOpen) setBox(false);
      $$('.nav a.l').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + act));
    }
    return st;
  }
  /* ---------- drawing ---------- */
  const WC = { ears: '#7FA8FF', shard: '#FF5E6C', coin: '#FFC24B', key: '#FF8A4C', scissors: '#FF9FC4', candle: '#4FE0C8' };
  function crescent(c, x, y, R, a, k, th, col) {
    const span = 2.5,
      a0 = a - span / 2 + (k < 0.5 ? 0 : (k - 0.5) * span * 0.7),
      a1 = a - span / 2 + span * cl(k * 2.4),
      n = 22;
    c.globalAlpha = 1 - sm(0.45, 1, k);
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const q = mix(a0, a1, i / n);
      c.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R);
    }
    for (let i = n; i >= 0; i--) {
      const f = i / n,
        q = mix(a0, a1, f),
        r = R - th * Math.sin(Math.PI * f) * (1 - k * 0.5);
      c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r);
    }
    c.closePath();
    c.shadowColor = col || '#7FA8FF';
    c.shadowBlur = 30;
    c.fillStyle = '#fff';
    c.fill();
    c.shadowBlur = 0;
    c.globalAlpha = 1;
  }
  const mv2 = () => Math.min(1, Math.abs(sv) / 20);
  /* every picture of the world goes on one canvas, so there are no big layers for the browser to drop while scrolling */
  const wd = $('#wd'),
    wx = wd.getContext('2d');
  let wK = 1,
    hbuf = null,
    hvb = 0;
  const PIC = {};
  for (const k of ['hfar', 'tree', 'ledge', 'pool', 'bough']) PIC[k] = load(k + '.webp');
  const soft = {};
  const faded = (k) => {
    if (soft[k]) return soft[k];
    const i = PIC[k];
    if (!ok(i)) return null;
    const c = document.createElement('canvas');
    c.width = i.naturalWidth;
    c.height = i.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(i, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    const q = x.createLinearGradient(0, 0, 0, c.height);
    q.addColorStop(0, 'rgba(0,0,0,0)');
    q.addColorStop(0.22, '#000');
    q.addColorStop(0.78, '#000');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, c.width, c.height);
    return (soft[k] = c);
  };
  const pic = (c, i, x, y, w, flip) => {
    if (!i || i.complete === false || !(i.naturalWidth || i.width)) return;
    const hh = (w * (i.naturalHeight || i.height)) / (i.naturalWidth || i.width);
    if (y > H || y + hh < 0 || x > W || x + w < 0) return;
    if (flip) {
      c.save();
      c.translate(x + w, y);
      c.scale(-1, 1);
      c.drawImage(i, 0, 0, w, hh);
      c.restore();
    } else c.drawImage(i, x, y, w, hh);
  };
  function hallOn(c) {
    lay.forEach((l, i) => {
      if (!ok(l.im)) return;
      const hh = i === 2 ? H * 0.54 : H,
        w = (hh * l.im.naturalWidth) / l.im.naturalHeight,
        y = (i === 2 ? H - hh : 0) - M.py * (3 + i * 4),
        off1 = ((cam * l.s + tNow * 0.00025) * H) / 100 + M.px * (6 + i * 10);
      let x = -(((off1 % w) + w) % w);
      for (; x < W; x += w) c.drawImage(l.im, x, y, w + 0.6, hh + 14);
    });
    const q = c.createLinearGradient(0, H * 0.6, 0, H);
    q.addColorStop(0, 'rgba(38,30,120,0)');
    q.addColorStop(1, 'rgba(38,30,120,.55)');
    c.fillStyle = q;
    c.fillRect(0, H * 0.6, W, H * 0.4);
  }
  function drawWorld(st, dt) {
    const c = wx,
      sm1 = small();
    c.setTransform(wK, 0, 0, wK, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    c.imageSmoothingQuality = 'medium';
    if (grp.hero > 0) {
      const F = st.F,
        fw = Math.max(1.12 * W, 1.99 * H),
        tw = Math.max(1.08 * W, 1.92 * H),
        lw = Math.max(0.52 * W, 0.64 * H);
      c.globalAlpha = grp.hero;
      c.save();
      if (st.hz && grp.cave > 0) {
        const [a, b, s] = st.hz;
        c.translate(a, b);
        c.scale(s, s);
        c.translate(-W / 2, -H / 2);
      }
      for (const i of [0, 1]) pic(c, faded('hfar'), (W - fw) / 2 - M.px * 8, i * fw * 0.47 - F * 0.2 - M.py * 5, fw, i);
      for (const i of [0, 1])
        pic(c, faded('tree'), (W - tw) / 2 - M.px * 20, H * 0.25 + i * tw * 0.52 - F * 0.46 - M.py * 10, tw, i);
      for (const i of [0, 1, 2])
        pic(
          c,
          PIC.ledge,
          [-0.18, 0.74, -0.26][i] * W + (sm1 ? [-0.3, 0.1, -0.3][i] * W : 0) - M.px * 34,
          H * [1.5, 2.35, 3.2][i] - F * 1.02 - M.py * 14,
          lw,
          i % 2,
        );
      c.restore();
      c.globalAlpha = 1;
    }
    if (grp.cave > 0 && st.cv) {
      const [x, y, s] = st.cv;
      c.globalAlpha = grp.cave;
      const a = Math.max(0, -x / s),
        b = Math.max(0, -y / s),
        w = Math.min(1920 - a, W / s + 2),
        hh = Math.min(1080 - b, H / s + 2);
      if (w > 0 && hh > 0) c.drawImage(cvc, a, b, w, hh, x + a * s, y + b * s, w * s, hh * s);
      if (y + 1080 * s < H) {
        c.fillStyle = '#3140A6';
        c.fillRect(0, y + 1080 * s - 1, W, H);
      }
      if (st.cvb > 0) {
        const t0 = H * (sm1 ? 0.38 : 0.66),
          q = c.createLinearGradient(0, t0, 0, H);
        q.addColorStop(0, 'rgba(30,24,104,0)');
        q.addColorStop(sm1 ? 0.4 : 0.62, sm1 ? 'rgba(30,24,104,.9)' : 'rgba(30,24,104,.82)');
        q.addColorStop(sm1 ? 0.62 : 1, '#1D1764');
        c.globalAlpha = grp.cave * st.cvb;
        c.fillStyle = q;
        c.fillRect(0, t0, W, H - t0);
      }
      c.globalAlpha = 1;
    }
    if (grp.hall > 0) {
      c.save();
      c.globalAlpha = grp.hall;
      if (st.rise < 1) {
        hbuf = hbuf || document.createElement('canvas');
        if (hbuf.width !== wd.width || hbuf.height !== wd.height) {
          hbuf.width = wd.width;
          hbuf.height = wd.height;
        }
        const b = hbuf.getContext('2d');
        b.setTransform(wK, 0, 0, wK, 0, 0);
        b.globalCompositeOperation = 'source-over';
        b.clearRect(0, 0, W, H);
        hallOn(b);
        b.globalCompositeOperation = 'destination-in';
        const q = b.createLinearGradient(0, 0, 0, H * 0.34),
          k = 1 - sm(0.95, 1, st.rise);
        q.addColorStop(0, `rgba(0,0,0,${1 - k})`);
        q.addColorStop(1, '#000');
        b.fillStyle = q;
        b.fillRect(0, 0, W, H);
        c.drawImage(hbuf, 0, (1 - st.rise) * 1.18 * H, W, H);
      } else {
        c.save();
        if (st.hk > 0) {
          const k = st.hk * 1.1 * H,
            a = H * 0.72,
            b = H * 0.28;
          c.beginPath();
          c.moveTo(0, -H * 2);
          c.lineTo(W, -H * 2);
          c.lineTo(W, b - k);
          c.lineTo(0, a - k);
          c.closePath();
          c.moveTo(0, a + k);
          c.lineTo(W, b + k);
          c.lineTo(W, H * 3);
          c.lineTo(0, H * 3);
          c.closePath();
          c.clip();
        }
        hallOn(c);
        c.restore();
      }
      if (st.veil > 0) {
        c.globalAlpha = grp.hall * st.veil * 0.44;
        c.fillStyle = '#2A2490';
        c.fillRect(0, 0, W, H);
      }
      c.restore();
    }
    drawShop(c, st, grp.hall, st.out);
    drawAround(c, st, dt);
    if (grp.pool > 0 && ok(PIC.pool)) {
      const [x, y, R, d] = st.circ,
        i = PIC.pool,
        w = Math.min(0.36 * H, 0.3 * W) * (sm1 ? 0.57 : 1),
        hh = (w * i.naturalHeight) / i.naturalWidth;
      c.save();
      if (d < 1) {
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        c.clip();
      }
      for (const s of [0, 1]) {
        const o = s ? st.wy * 1.12 + 300 : st.wy;
        for (let v = (((o % hh) + hh) % hh) - hh; v < H; v += hh) {
          const q = (1 - st.wall) * w * 1.1 + w * 0.13 + 8,
            z = M.px * 7;
          pic(c, i, s ? W - w + q - z : -q - z, v, w, s);
        }
      }
      c.restore();
    }
    if (grp.hive > 0) {
      const [pd, lw, lcx, gnd] = st.hive;
      c.save();
      c.globalAlpha = grp.hive;
      if (st.edge !== null) {
        c.beginPath();
        c.moveTo(0, H * 1.4);
        for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * W, waveY(i / 40, st.edge) * H);
        c.lineTo(W, H * 1.4);
        c.closePath();
        c.clip();
      }
      if (ok(PIC.hfar)) {
        const i = PIC.hfar,
          s = Math.max((W * 1.06) / i.naturalWidth, (H * 1.06) / i.naturalHeight),
          w = i.naturalWidth * s;
        c.globalAlpha = 0.75 * grp.hive;
        pic(c, i, (W - w) / 2 - M.px * 8, (H - i.naturalHeight * s) / 2 - M.py * 5, w);
      }
      c.globalAlpha = Math.min(1, grp.hive * 2.2);
      const bw = Math.max(1.08 * W, 1.5 * H);
      pic(
        c,
        PIC.bough,
        (W - bw) / 2 - M.px * 22,
        -H * 0.02 - (1 - st.pn * (1 - st.en)) * H * 0.46 - M.py * 10 - pd * H * 0.12 + Math.sin(tNow / 2600) * 5,
        bw,
      );
      pic(c, PIC.ledge, -W * 9, 0, 1);
      c.restore();
    } else hvb = 0;
  }
  function drawPuffs(dt, st) {
    puffs = puffs.filter((p) => (p.l -= dt * p.d) > 0);
    const sh = st.act === 'hero' || st.act === 'arm' ? dist : 0;
    for (const p of puffs) {
      p.x += p.vx * dt - sh;
      p.y += p.vy * dt;
      const R = p.r + (1 - p.l) * 46;
      g.globalAlpha = p.l * p.l * 0.8;
      g.drawImage(puffImg, p.x - R, p.y - R, R * 2, R * 2);
    }
    g.globalAlpha = 1;
  }
  function paint(n, f, al, u) {
    g.globalAlpha = al;
    if (frame(g, n, f, u)) X.good = [n, f];
    else if (X.good) frame(g, ...X.good, u);
  }
  /* every weapon has its own attack: length in seconds, and which effect fires on which frame */
  const ATK = {
    ears: [null, { t: 0.6, fx: [[4, 'up']] }, { t: 0.56, fx: [[3.6, 'lunge']] }],
    shard: [
      {
        t: 0.62,
        fx: [
          [3, 'down'],
          [7, 'up'],
        ],
      },
      {
        t: 0.8,
        fx: [
          [2.5, 'spin'],
          [7.6, 'down'],
        ],
      },
      {
        t: 0.8,
        fx: [
          [3, 'lunge'],
          [6.6, 'up'],
        ],
      },
    ],
    coin: [
      { t: 0.82, fx: [[7, 'slam']] },
      {
        t: 0.9,
        fx: [
          [3, 'spin'],
          [7.3, 'burst'],
        ],
      },
      {
        t: 0.85,
        fx: [
          [4, 'up'],
          [4.6, 'rain'],
        ],
      },
    ],
    key: [
      {
        t: 0.72,
        fx: [
          [2.5, 'spin'],
          [5.5, 'spin'],
        ],
      },
      {
        t: 0.85,
        fx: [
          [5.7, 'down'],
          [7, 'slam'],
        ],
      },
      {
        t: 0.95,
        fx: [
          [3, 'lunge'],
          [7, 'burst'],
        ],
      },
    ],
    scissors: [
      {
        t: 0.7,
        fx: [
          [4, 'snip'],
          [8, 'snip'],
        ],
      },
      { t: 0.8, fx: [[6, 'bigsnip']] },
      {
        t: 0.85,
        fx: [
          [2.5, 'spin'],
          [8, 'snip'],
        ],
      },
    ],
    candle: [
      {
        t: 0.74,
        fx: [
          [2, 'stab'],
          [5, 'stab'],
          [8, 'stab'],
        ],
      },
      {
        t: 0.85,
        fx: [
          [3.8, 'down'],
          [9, 'lunge'],
        ],
      },
      {
        t: 0.95,
        fx: [
          [3.5, 'up'],
          [5.5, 'pillar'],
        ],
      },
    ],
  };
  function drawShiba(dt, st) {
    if (X.o < 0.02 && Y.o > 0) {
      X.x = Y.x;
      X.y = Y.y;
      X.u = Y.u;
    }
    const k = Y.hard ? 1 : 1 - Math.exp(-dt * 9);
    for (const q of ['x', 'y', 'u', 'a']) X[q] = mix(X[q], Y[q], k);
    X.o = mix(X.o, Y.o, 1 - Math.exp(-dt * 14));
    if (X.o < 0.015) return;
    let m = Y.m,
      f;
    X.hop = Math.min(1, X.hop + dt / 0.42);
    const u = X.u,
      hop = Math.sin(Math.PI * X.hop) * u * 0.55;
    if (X.sl >= 0) {
      const o = X.sl;
      X.sl += dt;
      const q = ATK[X.w][X.v || 0],
        T0 = q ? q.t : 0.52;
      m = q ? ['atk', 'b', 'c'][X.v || 0] : 'slash';
      f = q
        ? Math.min(19.9, (X.sl / T0) * 20)
        : Math.min(9, X.sl < 0.17 ? (X.sl / 0.17) * 2.6 : 2.6 + ((X.sl - 0.17) / (T0 - 0.17)) * 6.6) * 2.11;
      const c = WC[X.w],
        x = X.x + u * 0.7,
        y = X.y - u * 1.05;
      if (!q) {
        if (o < 0.18 && X.sl >= 0.18) {
          arcs.push({ x, y, R: u * 2, a: -0.15, t: 0, d: 0.34, th: u * 0.62, c });
          spark(X.x + u * 2.1, X.y - u, 16, 380, c);
        }
      } else
        for (const [fr, k] of q.fx) {
          const w = (fr / 12) * T0;
          if (o < w && X.sl >= w) {
            if (k === 'down') arcs.push({ x, y, R: u * 2.3, a: -0.15, t: 0, d: 0.26, th: u * 0.5, c });
            if (k === 'up')
              arcs.push({ x: x + u * 0.1, y: y - u * 0.2, R: u * 2.3, a: -0.5, t: 0, d: 0.26, th: u * 0.5, c, f: -1 });
            if (k === 'slam') {
              for (const R of [1.5, 2.6]) arcs.push({ k: 'ring', x: X.x + u * 1.75, y: X.y, R: u * R, t: 0, d: 0.5, c });
              shake = 0.6;
              puffAt(X.x + u * 1.75, X.y, 14, 200);
              spark(X.x + u * 1.75, X.y - 8, 26, 420, c);
            }
            if (k === 'spin') arcs.push({ k: 'halo', x: X.x, y: X.y - u * 1.0, R: u * 2.5, t: 0, d: 0.5, c });
            if (k === 'snip') {
              for (const s of [1, -1])
                arcs.push({ k: 'snip', s, x: X.x + u * 1.4, y: X.y - u * 0.85, R: u * 1.9, t: 0, d: 0.24, c });
              spark(X.x + u * 2.6, X.y - u, 10, 300, c);
            }
            if (k === 'lunge') {
              arcs.push({ k: 'thrust', x: X.x + u * 1.7, y: X.y - u * 0.58, R: u * 3.5, t: 0, d: 0.3, c });
              spark(X.x + u * 3.9, X.y - u * 0.55, 18, 420, c);
            }
            if (k === 'bigsnip') {
              for (const s of [1, -1])
                arcs.push({ k: 'snip', s: s * 1.7, x: X.x + u * 1.7, y: X.y - u * 0.85, R: u * 2.9, t: 0, d: 0.34, c });
              spark(X.x + u * 3.6, X.y - u * 1.1, 22, 420, c);
            }
            if (k === 'burst') {
              arcs.push({ k: 'burst', x: X.x + u * 2.9, y: X.y - u * 0.8, R: u * 1.5, t: 0, d: 0.42, c });
              spark(X.x + u * 2.9, X.y - u * 0.8, 24, 460, c);
            }
            if (k === 'pillar') {
              arcs.push({ k: 'pillar', x: X.x + u * 1.5, y: X.y, R: u * 3.1, t: 0, d: 0.55, c });
              arcs.push({ k: 'ring', x: X.x + u * 1.5, y: X.y, R: u * 1.4, t: 0, d: 0.5, c });
              puffAt(X.x + u * 1.5, X.y, 8, 130);
            }
            if (k === 'rain' || k === 'pillar')
              for (let i = 0; i < 26 && !still; i++) {
                const a = -1.57 + (Math.random() - 0.5) * 1.1,
                  v = 330 + Math.random() * 420;
                sparks.push({
                  x: X.x + u * (1.2 + Math.random() * 0.6),
                  y: X.y - u * 0.4,
                  vx: Math.cos(a) * v,
                  vy: Math.sin(a) * v,
                  l: 1,
                  d: 0.9 + Math.random() * 0.7,
                  c: i % 3 ? c : '#fff',
                });
              }
            if (k === 'stab') {
              arcs.push({ k: 'thrust', x: X.x + u * 1.2, y: X.y - u * 0.95, R: u * 2.7, t: 0, d: 0.2, c });
              spark(X.x + u * 3.1, X.y - u, 7, 300, c);
            }
          }
        }
      if (X.sl > T0) X.sl = -1;
    } else if (m === 'jump') f = Y.jt * 15.8;
    else if (m === 'dive') f = Math.min(30, Y.df * 2);
    else if (m === 'gr') f = Math.min(11.9, Y.gt * 12);
    else {
      X.f += dt * (m === 'fr' ? 27 : m === 'run' ? 18 : m === 'idle' ? (X.w === 'ears' ? 9 : 10) : 13.5);
      f = X.f;
    }
    if (still) f = 0;
    X.lf = f;
    if (Y.sh && tpS > 0.9) {
      const lift = hop / u;
      g.globalAlpha = 0.4 * X.o * (1 - lift);
      g.fillStyle = '#1B1560';
      g.beginPath();
      g.ellipse(X.x, X.y, u * 0.7, u * 0.12, 0, 0, 6.3);
      if (m !== 'jump') g.fill();
    }
    g.save();
    g.translate(X.x, X.y - hop - u * 0.95 * (1 - tpS));
    g.rotate(X.a + (1 - tpS) * 5);
    sq += dt;
    const by = (Y.sq || 1) * (sq < 0.7 && !still ? 1 - 0.2 * Math.exp(-sq * 6.5) * Math.cos(sq * 19) : 1);
    g.scale(X.face * tpS * (2 - by), tpS * by);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.3 * X.o;
    g.drawImage(dotImg, -u * 1.9, -u * 2.9, u * 3.8, u * 3.8);
    g.globalCompositeOperation = 'source-over';
    /* one shiba, always whole: poses follow each other like the pages of a flip book, nothing melts */
    paint(nameOf(X.w, m), f, X.o, u);
    g.restore();
    g.globalAlpha = 1;
    if (m === 'run' && !still && going && Math.random() < 0.4)
      puffs.push({ x: X.x - u * 0.4 * X.face, y: X.y - 4, vx: -50 * X.face, vy: -16, r: 5, l: 0.7, d: 1.4 });
  }
  /* three rings close into one behind the sword */
  function drawRings(st) {
    if (st.act !== 'room') return;
    const p = st.pr,
      m = sm(0.1, 0.32, p),
      out = sm(0.88, 1, p),
      o = sm(0.02, 0.1, p) * (1 - out);
    if (o <= 0) return;
    const cy = H * (small() ? 0.33 : 0.6);
    g.save();
    g.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      const x = W / 2 + i * W * 0.27 * (1 - m),
        R = mix(H * 0.15, (small() ? W * 0.36 : H * 0.3) + (i + 1) * H * 0.035, m) * (1 + out * 1.6),
        a = (tNow / (2600 + i * 700)) * (i || 1);
      g.globalAlpha = o * (0.75 - 0.15 * (i + 1));
      g.strokeStyle = ['#8FE4FF', '#F1F0FF', '#FF9FC4'][i + 1];
      g.beginPath();
      g.arc(x, cy, R, 0, 6.3);
      g.stroke();
      g.beginPath();
      for (let q = 0; q < 24; q++) {
        const b = a + (q * Math.PI) / 12,
          r2 = R + (q % 3 ? 7 : 15);
        g.moveTo(x + Math.cos(b) * R, cy + Math.sin(b) * R);
        g.lineTo(x + Math.cos(b) * r2, cy + Math.sin(b) * r2);
      }
      g.stroke();
    }
    g.restore();
    if (st.ex > 0.3 && !still && Math.random() < 0.5)
      sparks.push({
        x: W * (0.3 + Math.random() * 0.5),
        y: cy + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 190,
        l: 0.8,
        d: 1.2,
        c: '#8FE4FF',
      });
  }
  /* petals come off the bough and swirl round the pointer */
  let petals = [];
  /* what surrounds the world tree: a great dial behind it, five small isles that wake when their branch is lit, clouds and petals */
  const ISL = ['i-web', 'i-data', 'i-mobile', 'i-back', 'i-ui'],
    /* where light runs off each isle */
    LIP = [0.95, -0.95, -0.55, 0.75, -0.9],
    orb = { a: null, at: 0, hit: [] },
    DIM = {};
  /* an isle asleep: the same picture, in the blue of the distance */
  const dimIsle = (k) => {
    if (DIM[k]) return DIM[k];
    const i = TH[k];
    if (!i || !ok(i)) return null;
    const c = document.createElement('canvas'),
      q = 0.6;
    c.width = PR[k].w * q;
    c.height = PR[k].h * q;
    const x = c.getContext('2d');
    x.drawImage(i, 0, 0, c.width, c.height);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(92,76,196,.62)';
    x.fillRect(0, 0, c.width, c.height);
    return (DIM[k] = c);
  };
  let moonImg = null;
  const moonOf = () => {
    const c = document.createElement('canvas'),
      n = 640,
      x = c.getContext('2d');
    c.width = c.height = n;
    const q = x.createRadialGradient(n * 0.4, n * 0.34, n * 0.05, n * 0.5, n * 0.5, n * 0.4);
    q.addColorStop(0, '#F6F1FF');
    q.addColorStop(0.55, '#CDBEFF');
    q.addColorStop(1, '#8E7BE8');
    x.fillStyle = q;
    x.beginPath();
    x.arc(n / 2, n / 2, n * 0.4, 0, 7);
    x.fill();
    x.globalCompositeOperation = 'source-atop';
    for (const [a, b, r] of [[0.36, 0.3, 0.07], [0.62, 0.26, 0.045], [0.7, 0.44, 0.08], [0.3, 0.52, 0.05], [0.5, 0.42, 0.03], [0.24, 0.4, 0.028], [0.56, 0.62, 0.09]]) {
      x.fillStyle = 'rgba(122,102,214,.34)';
      x.beginPath();
      x.arc(a * n, b * n, r * n, 0, 7);
      x.fill();
      x.fillStyle = 'rgba(214,202,255,.5)';
      x.beginPath();
      x.arc(a * n + r * n * 0.2, b * n + r * n * 0.22, r * n * 0.86, 0, 7);
      x.fill();
    }
    const w = x.createLinearGradient(0, n * 0.45, 0, n * 0.9);
    w.addColorStop(0, 'rgba(110,79,208,0)');
    w.addColorStop(1, 'rgba(110,79,208,.95)');
    x.fillStyle = w;
    x.fillRect(0, 0, n, n);
    return c;
  };
  const wake = [0, 0, 0, 0, 0];
  let clo = null;
  const drift = Array.from({ length: 9 }, (_, i) => ({ x: i / 9 + Math.random() * 0.08, y: 0.84 + 0.17 * ((i * 0.41) % 1), s: 0.7 + 0.6 * Math.random(), k: i % 3, v: 0.004 + 0.005 * Math.random() }));
  const fall2 = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), z: 0.5 + Math.random(), a: Math.random() * 6, c: (Math.random() * 3) | 0 }));
  function drawOrbit(c, top, al, dt, t, b) {
    const wb = $('#wb'),
      z0 = $('#oz'),
      zx = wb.offsetLeft,
      zw = wb.offsetWidth,
      zy = top + wb.offsetTop + z0.offsetTop,
      zh = z0.offsetHeight;
    if (zh < 60) return;
    const A5 = Math.PI * 0.4,
      goal = Math.PI / 2 + orb.at * A5,
      TAU = Math.PI * 2;
    if (orb.a === null || still) orb.a = goal;
    const df = ((((goal - orb.a) % TAU) + TAU * 1.5) % TAU) - Math.PI;
    if (!orb.drag) orb.a += df * (1 - Math.exp(-dt * 4.4));
    const ox = zx + zw / 2 - M.px * 10,
      u0 = Math.min(zh / 5, zw / 9),
      rx = (orb.rx = Math.min(zw * 0.5 - u0 * 1.25, Math.max(zh * 1.35, zw * 0.3))),
      ry = Math.min(zh * 0.21, rx * 0.27),
      oy = zy + Math.max(zh * 0.62, u0 * 2.95) - ry - M.py * 5,
      low = u0 * 0.12,
      col = SK[orb.at][5],
      on = Math.max(...wake);
    /* the moon the ring turns around */
    moonImg = moonImg || moonOf();
    const mr = Math.min(zh * 0.46, zw * 0.36) / 0.4;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = al * 0.3;
    c.drawImage(GLOW('#CFC4FF'), ox - mr * 0.85 + M.px * 6, oy - ry - mr * 0.85, mr * 1.7, mr * 1.7);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = al * 0.8;
    c.drawImage(moonImg, ox - mr / 2 + M.px * 6, oy - ry * 0.35 - mr / 2, mr, mr);
    /* soft cloud behind */
    for (let i = 0; i < 3; i++) {
      const w = zw * (0.42 + 0.1 * i),
        x = ox + (i - 1) * rx * 0.95 + Math.sin(t * 0.09 + i * 2) * 26 - w / 2;
      c.globalAlpha = al * 0.4;
      c.drawImage(clo[i], x, oy + ry * 0.2 + low - w * 0.24 + i * 7, w, w * 0.476);
    }
    const ring = (from, to) => {
      c.strokeStyle = '#DCD8FF';
      for (const [k, w, o] of [[1, 3, 0.95], [1.1, 1.4, 0.6], [0.84, 1.4, 0.5]]) {
        c.globalAlpha = al * o;
        c.lineWidth = w;
        c.beginPath();
        c.ellipse(ox, oy + low, rx * k, ry * k, 0, from, to);
        c.stroke();
      }
      c.globalAlpha = al * 0.6;
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i < 80; i++) {
        const a = ((i / 80) * TAU + orb.a) % TAU,
          p = a < 0 ? a + TAU : a;
        if (p < from || p > to) continue;
        const q = i % 4 ? 1.055 : 1.14;
        c.moveTo(ox + Math.cos(p) * rx * 1.02, oy + low + Math.sin(p) * ry * 1.02);
        c.lineTo(ox + Math.cos(p) * rx * q, oy + low + Math.sin(p) * ry * q);
      }
      c.stroke();
      /* one arc of colour for every lit skill, as on the dial round the tree */
      for (let i = 0; i < 5; i++) {
        if (wake[i] < 0.02) continue;
        const a = (((orb.a - i * A5) % TAU) + TAU) % TAU;
        const h0 = 0.34 * wake[i];
        for (const d of [-TAU, 0, TAU]) {
          const a0 = Math.max(from, a + d - h0),
            a1 = Math.min(to, a + d + h0);
          if (a1 <= a0) continue;
          c.strokeStyle = SK[i][5];
          for (const [w, o] of [[13, 0.28], [4, 1]]) {
            c.globalAlpha = al * wake[i] * o;
            c.lineWidth = w;
            c.beginPath();
            c.ellipse(ox, oy + low, rx, ry, 0, a0, a1);
            c.stroke();
          }
        }
      }
    };
    ring(Math.PI, TAU);
    const l = ISL.map((k, i) => {
      const a = orb.a - i * A5,
        d = (Math.sin(a) + 1) / 2;
      return { k, i, d, x: ox + Math.cos(a) * rx, y: oy + Math.sin(a) * ry + Math.sin(t * 0.8 + i * 1.7) * 5, u: u0 * mix(0.36, 1, Math.pow(d, 2.4)) };
    }).sort((p, q) => p.d - q.d);
    let cut = false;
    for (const { k, i, d, x, y, u } of l) {
      if (!cut && d > 0.5) {
        ring(0, Math.PI);
        cut = true;
      }
      const w = wake[i],
        p = TR[i][TR[i].length - 1],
        ax = b.x + p[0] * b.s,
        ay = top + b.y + p[1] * b.s;
      if (w > 0.02) {
        /* a thread of light from its branch */
        const ty = y + u * 0.2,
          mx = (ax + x) / 2,
          my = Math.min(ay, ty) - H * 0.09,
          pt = (v) => {
            const o = 1 - v;
            return [o * o * ax + 2 * o * v * mx + v * v * x, o * o * ay + 2 * o * v * my + v * v * ty];
          };
        c.strokeStyle = SK[i][5];
        c.globalAlpha = al * w * mix(0.3, 0.8, d);
        c.lineWidth = 2;
        c.setLineDash([3, 9]);
        c.lineDashOffset = -t * 26;
        c.beginPath();
        for (let v = 0; v <= 24; v++) c.lineTo(...pt((v / 24) * w));
        c.stroke();
        c.setLineDash([]);
        c.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 2 && !still; q++) {
          const v = ((t * 0.35 + q / 2 + i * 0.2) % 1) * w,
            [X1, Y1] = pt(v);
          c.globalAlpha = al * w * Math.sin(Math.PI * v);
          c.drawImage(dotImg, X1 - 13, Y1 - 13, 26, 26);
        }
        c.globalAlpha = al * w * mix(0.35, 0.7, d);
        c.drawImage(GLOW(SK[i][5]), x - u * 3.6, y - u * 3.3, u * 7.2, u * 6.6);
        /* a pillar of light behind the one in front */
        const f = sm(0.9, 1, d) * w;
        if (f > 0.02) {
          const q = c.createLinearGradient(0, y - u * 4.2, 0, y);
          q.addColorStop(0, SK[i][5] + '00');
          q.addColorStop(0.72, SK[i][5] + '55');
          q.addColorStop(1, SK[i][5] + '00');
          c.globalAlpha = al * f * (0.7 + 0.12 * Math.sin(t * 1.7));
          c.fillStyle = q;
          c.beginPath();
          c.moveTo(x - u * 1.5, y);
          c.lineTo(x - u * 2.3, y - u * 4.2);
          c.lineTo(x + u * 2.3, y - u * 4.2);
          c.lineTo(x + u * 1.5, y);
          c.fill();
        }
        c.globalCompositeOperation = 'source-over';
      }
      const D0 = dimIsle(k),
        P0 = PR[k],
        z = u / P0.s;
      if (D0 && w < 0.99) {
        c.globalAlpha = al;
        c.drawImage(D0, x - P0.x * z, y - P0.y * z, P0.w * z, P0.h * z);
      }
      if (w > 0.01 || !D0) thing(c, k, x, y, u, al * (D0 ? w : 0));
      if (w > 0.02 && !still) {
        /* light keeps falling over the edge */
        c.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 7; q++) {
          const v = (t * 0.42 + q * 0.143 + i * 0.3) % 1,
            r = u * (0.14 - 0.08 * v);
          c.globalAlpha = al * w * (1 - v) * Math.min(1, v * 8) * 0.9;
          c.drawImage(dotImg, x + (LIP[i] + 0.12 * Math.sin(q * 2.4 + t)) * u - r, y + (0.15 + 2.6 * v) * u - r, r * 2, r * 2);
        }
        for (let q = 0; q < 6; q++) {
          const v = (t * 0.16 + q * 0.167 + i * 0.21) % 1,
            r = u * 0.09;
          c.globalAlpha = al * w * Math.sin(Math.PI * v) * 0.8;
          c.drawImage(dotImg, x + Math.sin(q * 2.1 + v * 3) * u * 1.8 - r, y - v * u * 3 - r, r * 2, r * 2);
        }
        c.globalCompositeOperation = 'source-over';
      }
      orb.hit.unshift([i, x, y - u * 0.15, u * 2.1, u * 2.3]);
    }
    /* a last veil of cloud at the foot of the scene */
    for (let i = 0; i < 2; i++) {
      const w = zw * 0.5,
        x = ox + (i ? 1 : -1) * rx * 0.72 + Math.sin(t * 0.11 + i * 3) * 30 - w / 2;
      c.globalAlpha = al * 0.34;
      c.drawImage(clo[i + 1], x, zy + zh - w * 0.3, w, w * 0.476);
    }
    c.lineCap = 'round';
    if (M.in && (!M.on || orb.drag) && !$('#det:not([hidden])')) {
      const q = isleAt(M.x, M.y);
      if (q !== null && !orb.drag) label = q !== orb.at || !skOn.length ? SK[q][0] : boxOpen ? 'Close' : 'See what I made';
      else if (orb.drag || inRing(M.x, M.y)) label = 'Drag to turn';
    }
  }
  const isleAt = (x, y) => {
    for (const [i, a, b, w, h] of orb.hit) if (((x - a) / w) ** 2 + ((y - b) / h) ** 2 < 1) return i;
    return null;
  };
  const inRing = (x, y) => {
    const r = $('#oz').getBoundingClientRect();
    return !small() && x > r.left && x < r.right && y > r.top - 30 && y < r.bottom;
  };
  /* the ring turns under the pointer and comes to rest on the nearest isle. On a phone the box itself is swiped */
  const free = (e) => actWas === 'room' && !dlg.open && $('#det').hidden;
  let grab = null,
    moved = false;
  addEventListener(
    'pointerdown',
    (e) => {
      moved = false;
      if (!free() || (e.button || 0) > 0) return;
      const s1 = small();
      if (s1 ? !e.target.closest('#wp') : e.target.closest('button,a,.sp') || !(inRing(e.clientX, e.clientY) || isleAt(e.clientX, e.clientY) !== null)) return;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, a: orb.a, lx: e.clientX, t: performance.now(), v: 0, s1 };
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const dx = e.clientX - grab.x,
        t = performance.now();
      if (!moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - grab.y)) moved = true;
      if (!moved) return;
      grab.v = mix(grab.v, (e.clientX - grab.lx) / Math.max(8, t - grab.t), 0.5);
      grab.lx = e.clientX;
      grab.t = t;
      if (!grab.s1) {
        orb.drag = true;
        orb.a = grab.a - dx / (orb.rx || 300);
        $('#oz').classList.add('held');
      }
    },
    { passive: true },
  );
  const drop = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const G = grab,
      dx = G.lx - G.x;
    grab = null;
    orb.drag = false;
    $('#oz').classList.remove('held');
    if (!moved || (e.type === 'pointercancel' && G.s1)) return;
    const step = Math.sign(-dx);
    if (G.s1) return Math.abs(dx) > 46 && spin(step);
    const v = performance.now() - G.t > 90 ? 0 : G.v,
      A5 = Math.PI * 0.4;
    let n = Math.round((orb.a - (v * 170) / (orb.rx || 300) - Math.PI / 2) / A5);
    const from = Math.round((G.a - Math.PI / 2) / A5);
    if (n === from && Math.abs(dx) > 46) n += step;
    toFront(((n % 5) + 5) % 5);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  /* the click that ends a turn is not a click */
  addEventListener(
    'click',
    (e) => {
      if (!moved) return;
      moved = false;
      if (e.target.closest('#room')) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  /* a click on an isle calls it to the front and opens the box; a click on the one in front opens or closes it */
  document.addEventListener('click', (e) => {
    if (!free() || small() || e.target.closest('button,a,.sp')) return;
    const i = isleAt(e.clientX, e.clientY);
    if (i === null) return;
    if (skOn[skOn.length - 1] === i) setBox(!boxOpen);
    else {
      toFront(i);
      setBox(true);
    }
  });
  $('#more').onclick = () => setBox(!boxOpen);
  $('#pv').onclick = () => spin(-1);
  $('#nv').onclick = () => spin(1);
  addEventListener('keydown', (e) => {
    if (!free() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') spin(-1);
    if (e.key === 'ArrowRight') spin(1);
    if (e.key === 'Escape' && boxOpen) setBox(false);
  });
  function drawAround(c, st, dt) {
    const r0 = Q('room'),
      al = sm(H * 0.95, H * 0.3, r0.top) * (1 - sm(H * 0.8, H * 0.2, Q('road').top));
    label = '';
    if (al < 0.01) return;
    const s1 = small(),
      b = box || treeBox(),
      top = r0.top > 0 ? r0.top : Math.min(0, r0.bottom - H),
      cx = b.x + b.s * 0.5,
      cy = top + b.y + b.s * 0.42,
      R = b.s * 0.53,
      t = tNow / 1000;
    c.save();
    /* the dial: rings, marks, and one arc of colour for every skill */
    c.globalAlpha = al * 0.5;
    c.strokeStyle = '#C9CCFF';
    c.lineWidth = 1.4;
    for (const k of [1, 0.93, 0.68]) {
      c.beginPath();
      c.arc(cx, cy, R * k, 0, 7);
      c.stroke();
    }
    c.save();
    c.translate(cx, cy);
    c.rotate(t * 0.02);
    c.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = (i * Math.PI) / 30,
        q = i % 5 ? 0.965 : 1.045;
      c.moveTo(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93);
      c.lineTo(Math.cos(a) * R * q, Math.sin(a) * R * q);
    }
    c.stroke();
    c.rotate(-t * 0.05);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * 2.513 - 1.57,
        q = a + 2.513;
      c.moveTo(Math.cos(a) * R * 0.68, Math.sin(a) * R * 0.68);
      c.lineTo(Math.cos(q) * R * 0.68, Math.sin(q) * R * 0.68);
    }
    c.globalAlpha = al * 0.28;
    c.stroke();
    c.restore();
    c.lineCap = 'round';
    const LA = [3.0, 3.75, 4.71, 5.6, 6.4];
    for (let i = 0; i < 5; i++) {
      wake[i] = mix(wake[i], skOn.includes(i) ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 3.4));
      if (wake[i] < 0.02) continue;
      c.strokeStyle = SK[i][5];
      const w = 0.33 * wake[i];
      c.globalAlpha = al * wake[i] * 0.3;
      c.lineWidth = 16;
      c.beginPath();
      c.arc(cx, cy, R * 1.0, LA[i] - w, LA[i] + w);
      c.stroke();
      c.globalAlpha = al * wake[i];
      c.lineWidth = 4;
      c.stroke();
    }
    clo = clo || [5, 77, 913].map((q) => cloudIn('#C9A6FF', '#6E4FD0', q));
    orb.hit.length = 0;
    if (!s1) drawOrbit(c, top, al, dt, t, b);
    /* a sea of cloud under the roots */
    for (const q of drift) {
      if (!still) q.x = (q.x + q.v * dt) % 1.12;
      const w = Math.max(W, 900) * 0.34 * q.s,
        x = (q.x - 0.06) * W * 1.1 - w / 2 - M.px * 14 * q.s;
      c.globalAlpha = al * 0.34;
      c.drawImage(clo[q.k], x, top * 0.8 + H * (q.y + 0.05) - w * 0.2, w, w * 0.476);
    }
    /* petals of the tree cross the whole sky */
    if (!still)
      for (const q of fall2) {
        q.a += dt * (1 + q.z);
        q.x += dt * (0.018 + 0.02 * q.z);
        q.y += dt * (0.03 + 0.025 * q.z) + (sv / H) * -0.4 * q.z;
        if (q.y > 1.05) {
          q.y = -0.05;
          q.x = Math.random() * 0.7;
        }
        if (q.y < -0.06) q.y = 1.04;
        if (q.x > 1.05) q.x = -0.05;
        const w = 7 * q.z;
        c.globalAlpha = al * 0.8;
        c.fillStyle = ['#FFA6CF', '#8FB4FF', '#FFC2DE'][q.c];
        c.beginPath();
        c.ellipse(q.x * W, q.y * H + Math.sin(q.a) * 9, w, w * (0.25 + 0.35 * Math.abs(Math.sin(q.a * 1.3))), q.a * 0.6, 0, 7);
        c.fill();
      }
    c.restore();
  }
  function drawPetals(dt, o) {
    if (o < 0.02) return;
    if (!petals.length)
      petals = Array.from({ length: small() ? 8 : 18 }, () => ({
        x: Math.random() * W * 1.2,
        y: Math.random() * H,
        z: 0.5 + Math.random(),
        a: Math.random() * 6.3,
        s: Math.random() * 6.3,
        vx: 0,
        vy: 0,
        c: ['#FFB3D6', '#FF9CCB', '#CDB0FF', '#FFE3F0'][(Math.random() * 4) | 0],
      }));
    for (const p of petals) {
      p.a += dt * (1 + p.z);
      p.s += dt * 1.7 * p.z;
      p.vx *= 0.95;
      p.vy *= 0.95;
      if (M.in) {
        const dx = p.x - M.x,
          dy = p.y - M.y,
          d = Math.hypot(dx, dy);
        if (d < 190) {
          const q = 1 - d / 190;
          p.vx += ((-dy / d) * 1.1 + M.dx * 0.02) * q;
          p.vy += (dx / d) * 1.1 * q;
        }
      }
      if (!still) {
        p.x += (-34 - 26 * Math.sin(p.s * 0.6)) * p.z * dt + p.vx;
        p.y += (42 + 18 * Math.sin(p.s)) * p.z * dt + p.vy - sv * p.z * 0.5;
      }
      if (p.y > H + 20) {
        p.y -= H + 40;
        p.x = Math.random() * W * 1.2;
      }
      if (p.y < -30) p.y += H + 40;
      if (p.x < -20) p.x += W * 1.1 + 20;
      if (p.x > W * 1.2) p.x -= W * 1.2;
      const r = 8 * p.z;
      g.save();
      g.globalAlpha = o * (0.55 + p.z * 0.28);
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.s)));
      g.fillStyle = p.c;
      g.beginPath();
      g.moveTo(-r, 0);
      g.quadraticCurveTo(0, -r * 1.05, r, -r * 0.15);
      g.lineTo(r * 0.7, 0);
      g.lineTo(r, r * 0.15);
      g.quadraticCurveTo(0, r * 1.05, -r, 0);
      g.fill();
      g.restore();
    }
  }
  function drawVines(dt, o) {
    if (o < 0.02) return;
    g.save();
    g.globalAlpha = o;
    g.scale(1, -1);
    drawStalks(g, 26, dt, '#6A5BE0', '#B78CFF', small() ? 0.7 : 1.15, -1, 0);
    g.restore();
  }
  /* bright rims where one world opens into another */
  function drawEdges(st) {
    g.save();
    g.strokeStyle = '#fff';
    g.shadowColor = '#8FE4FF';
    g.shadowBlur = 24;
    g.lineWidth = 4;
    if (st.ring && st.ring[2] > 4) {
      g.beginPath();
      g.arc(...st.ring, 0, 6.3);
      g.stroke();
    }
    if (st.edge !== null && st.edge !== undefined) {
      g.lineWidth = 6;
      g.beginPath();
      for (let i = 0; i <= 56; i++) g.lineTo((i / 56) * W, waveY(i / 56, st.edge) * H);
      g.stroke();
    }
    const hk = st.hk;
    if (hk > 0 && hk < 1 && (st.act === 'room' || st.act === 'arm')) {
      const k = hk * 1.1 * H;
      g.lineWidth = 5 * (1 - hk) + 1;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, H * 0.72 + s * k);
        g.lineTo(W, H * 0.28 + s * k);
        g.stroke();
      }
    }
    g.restore();
  }
  function drawTitle(dt, st) {
    /* light gathers into the name, then drains through the cut */
    if (!st.cave || !title || !born || st.ph > 0.34) return;
    const t = (tNow - born) / 1000,
      solid = still ? 1 : sm(1.15, 1.9, t),
      q = sm(0.075, 0.27, st.ph),
      o = solid * (1 - sm(0, 0.2, q)),
      hp = st.T(CV.hole);
    if (solid < 1) {
      g.globalAlpha = 1 - solid;
      for (const p of word) {
        p.vx += (p.hx - p.x) * p.k;
        p.vy += (p.hy - p.y) * p.k;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;
        g.fillStyle = p.c;
        g.fillRect(p.x, p.y, p.s, p.s);
      }
      g.globalAlpha = 1;
    }
    if (o > 0.01) {
      g.globalAlpha = o * (0.95 + 0.05 * Math.sin(tNow / 700));
      g.drawImage(title.c, 0, 0, W, H * 0.8);
      g.globalAlpha = 1;
    }
    if (q > 0 && !still)
      for (const p of word) {
        const k = cl(q * 1.7 - p.d * 0.7);
        if (k >= 1) continue;
        const e = k * k,
          sw = Math.sin(k * Math.PI) * (60 + p.d * 130),
          a = p.d * 40 + k * 5,
          x = mix(p.hx, hp[0] + (p.hx - W / 2) * 0.12 * (1 - k), e) + Math.cos(a) * sw,
          y = mix(p.hy, hp[1], e) + Math.sin(a) * sw * 0.5;
        g.globalAlpha = sm(0, 0.2, q) * (1 - sm(0.85, 1, k));
        g.fillStyle = p.c;
        const s = p.s * (1.5 - k * 0.7);
        g.fillRect(x, y, s, s);
      }
    g.globalAlpha = 1;
    if (flash > 0) {
      const a = st.hole[16],
        b = st.hole[0],
        w = 15 * flash,
        nx = a[1] - b[1],
        ny = b[0] - a[0],
        L = Math.hypot(nx, ny);
      g.save();
      g.globalAlpha = flash;
      g.fillStyle = '#fff';
      g.shadowColor = '#8FE4FF';
      g.shadowBlur = 40;
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        ex = (b[0] - a[0]) * 0.22,
        ey = (b[1] - a[1]) * 0.22;
      g.beginPath();
      g.moveTo(a[0] - ex, a[1] - ey);
      g.quadraticCurveTo(mx + (nx / L) * w, my + (ny / L) * w, b[0] + ex, b[1] + ey);
      g.quadraticCurveTo(mx - (nx / L) * w, my - (ny / L) * w, a[0] - ex, a[1] - ey);
      g.fill();
      g.restore();
      if (flash === 1 && !still)
        for (let i = 0; i < 8; i++) spark(mix(a[0], b[0], i / 7), mix(a[1], b[1], i / 7), 8, 330, i % 2 ? '#FFF1D0' : '#8FE4FF');
      flash = Math.max(0, flash - dt * 2.6);
    }
  }
  /* once the shiba is through, the torn page is laid back over it, so the real paper edge hides what it should */
  function coverPage(st) {
    if (!st.cv) return;
    const c = st.T(CV.hole),
      [x, y, s] = st.cv;
    g.save();
    g.beginPath();
    st.hole.forEach((p, i) => {
      const q = [c[0] + (p[0] - c[0]) * 1.7, c[1] + (p[1] - c[1]) * 2.2];
      i ? g.lineTo(...q) : g.moveTo(...q);
    });
    g.closePath();
    g.clip();
    g.globalAlpha = st.cave;
    const a = Math.max(0, -x / s),
      b = Math.max(0, -y / s),
      w = Math.min(1920 - a, W / s + 2),
      hh = Math.min(1080 - b, H / s + 2);
    if (w > 0 && hh > 0) g.drawImage(cvc, a, b, w, hh, x + a * s, y + b * s, w * s, hh * s);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-atop';
    g.translate(W / 2, H * 0.45);
    g.scale(W * 0.9, H * 0.9);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0.45, 'rgba(30,22,96,0)');
    q.addColorStop(1, 'rgba(30,22,96,.42)');
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  /* bonfire: three tongues in three heats, embers, and light that breathes */
  let ember = [];
  function drawFire(dt, st) {
    if (!st.cave) return;
    const [x, y] = st.T(CV.fire),
      s = st.uu,
      t = tNow / 1000;
    if (x < -s * 3 || x > W + s * 3) return;
    g.save();
    g.globalAlpha = st.cave;
    g.globalCompositeOperation = 'lighter';
    const gl0 = s * (4.6 + 0.3 * Math.sin(t * 9) + 0.25 * Math.sin(t * 13.7));
    g.globalAlpha = 0.34 * st.cave;
    g.drawImage(warm, x - gl0, y - s * 0.8 - gl0, gl0 * 2, gl0 * 2);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.94 * st.cave;
    for (const [l, c] of [
      [1, '#FF5B2E'],
      [0.74, '#FF9838'],
      [0.46, '#FFE28C'],
    ])
      for (const j of [-1, 1, 0]) {
        const f = 1 + 0.16 * Math.sin(t * 8.3 + j * 2.1 + l * 3) + 0.07 * Math.sin(t * 17 + j),
          hh = s * 1.95 * l * f * (j ? 0.64 : 1),
          w = s * 0.4 * l * (j ? 0.8 : 1),
          bx = x + j * s * 0.36 * l,
          by = y + s * 0.12,
          tp = bx + s * 0.2 * Math.sin(t * 5.1 + j * 1.7 + l) * l - j * s * 0.06,
          fg = g.createLinearGradient(0, by, 0, by - hh);
        fg.addColorStop(0, l > 0.9 ? '#FFB24A' : c);
        fg.addColorStop(0.45, c);
        fg.addColorStop(1, c + (l > 0.9 ? '55' : 'BB'));
        g.fillStyle = fg;
        g.shadowColor = c;
        g.shadowBlur = s * 0.22 * D;
        g.beginPath();
        g.moveTo(tp, by - hh);
        g.bezierCurveTo(tp + w * 0.35, by - hh * 0.62, bx + w * 1.35, by - hh * 0.42, bx + w * 0.8, by);
        g.quadraticCurveTo(bx, by + w * 0.5, bx - w * 0.8, by);
        g.bezierCurveTo(bx - w * 1.35, by - hh * 0.42, tp - w * 0.55, by - hh * 0.55, tp, by - hh);
        g.fill();
      }
    g.shadowBlur = 0;
    if (!still && Math.random() < 0.45)
      ember.push({ x: (Math.random() - 0.5) * 0.7, y: -0.8, v: 0.8 + Math.random() * 1.1, a: Math.random() * 6, l: 1 });
    g.globalCompositeOperation = 'lighter';
    ember = ember.filter((e) => (e.l -= dt * 0.42) > 0);
    for (const e of ember) {
      e.y -= e.v * dt;
      e.x += Math.sin(t * 2.2 + e.a) * 0.45 * dt;
      const r = s * 0.085 * e.l + 1.5;
      g.globalAlpha = e.l * st.cave;
      g.drawImage(warm, x + e.x * s - r * 1.6, y + e.y * s - r * 1.6, r * 3.2, r * 3.2);
    }
    g.restore();
  }
  /* falling: air rushing past and loose pages coming down too */
  let air2 = [],
    leaves = [];
  function drawWind(dt, st) {
    if (st.wind < 0.02 || still) return;
    if (!air2.length) {
      air2 = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() }));
      leaves = Array.from({ length: 13 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.5 + Math.random() * 0.9,
        a: Math.random() * 6,
        s: Math.random() * 6,
        k: i % 3,
      }));
    }
    const v = 420 + Math.min(1500, Math.abs(sv) * 42);
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = '#fff';
    for (const q of air2) {
      q.y -= (v * wdir * q.z * dt) / H;
      if (q.y > 1.4) {
        q.y = -0.28;
        q.x = Math.random();
      }
      if (q.y < -0.3) {
        q.y = 1.1 + Math.random() * 0.2;
        q.x = Math.random();
      }
      const L = (40 + v * 0.1) * q.z;
      g.globalAlpha = st.wind * 0.34 * q.z;
      g.lineWidth = 1.2 + q.z;
      g.beginPath();
      g.moveTo(q.x * W, q.y * H);
      g.lineTo(q.x * W, q.y * H + L);
      g.stroke();
    }
    for (const q of leaves) {
      q.a += dt * (1.1 + q.z);
      q.s += dt * 2.1;
      q.y -= ((70 + v * 0.16) * wdir * q.z * dt) / H;
      if (q.y > 1.18) {
        q.y = -0.14;
        q.x = Math.random();
      }
      q.x += Math.sin(q.s * 0.6) * 0.03 * dt;
      if (q.y < -0.15) {
        q.y = 1.15;
        q.x = Math.random();
      }
      const w = 34 * q.z,
        hh = 44 * q.z;
      g.save();
      g.globalAlpha = st.wind;
      g.translate(q.x * W, q.y * H);
      g.rotate(Math.sin(q.a) * 0.9 + q.k);
      g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(q.s)));
      g.fillStyle = Math.cos(q.s) > 0 ? '#FFF1D6' : '#E4C79A';
      g.beginPath();
      g.moveTo(-w, -hh);
      g.lineTo(w * 0.7, -hh * 1.05);
      g.lineTo(w, hh * 0.3);
      g.lineTo(w * 0.55, hh);
      g.lineTo(-w * 0.2, hh * 0.82);
      g.lineTo(-w * 0.9, hh);
      g.closePath();
      g.fill();
      g.strokeStyle = '#A8764E';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        g.moveTo(-w * 0.65, -hh * 0.55 + i * hh * 0.42);
        g.lineTo(w * 0.5, -hh * 0.58 + i * hh * 0.42);
      }
      g.stroke();
      g.restore();
    }
    g.restore();
  }
  function drawStalks(c, base, dt, colA, colB, hs, mouseY, part) {
    for (const s of stalks) {
      if (part && part < 0 !== s.h > 78) continue;
      const near = Math.abs(M.x - s.x),
        R = 150;
      if (M.in && near < R && M.y > mouseY) s.v += cl(M.dx, -40, 40) * 0.0042 * (1 - near / R);
      s.v += -(s.a - Math.sin(tNow / 1100 + s.x * 0.008 + s.t) * 0.07) * 0.05 - sv * 0.0011;
      s.v *= 0.9;
      s.a = cl(s.a + s.v, -1.1, 1.1);
      const L = s.h * hs,
        a = s.a + s.l,
        tx = s.x + Math.sin(a) * L,
        ty = base - Math.cos(a) * L,
        mx = s.x + Math.sin(a * 0.35) * L * 0.55,
        my = base - L * 0.55;
      c.strokeStyle = c.fillStyle = s.k ? colB : colA;
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(s.x, base);
      c.quadraticCurveTo(mx, my, tx, ty);
      c.stroke();
      for (let i = 2; i < 8; i++) {
        const f = i / 8,
          q = 1 - f,
          x = q * q * s.x + 2 * q * f * mx + f * f * tx,
          y = q * q * base + 2 * q * f * my + f * f * ty,
          l = L * 0.23 * Math.sin(Math.PI * (f * 0.8 + 0.12));
        for (const e of [-1, 1]) {
          const ex = x + e * l * Math.cos(a * 0.7),
            ey = y - l * 0.42 + e * l * Math.sin(a * 0.7);
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + e * l * 0.5, y - l * 0.7, ex, ey);
          c.quadraticCurveTo(x + e * l * 0.45, y - l * 0.05, x, y);
          c.fill();
        }
      }
      if (s.k && s.h > 80) {
        const ga = c.globalAlpha;
        c.globalAlpha = 0.85 * ga;
        c.drawImage(warm, tx - 9, ty - 9, 18, 18);
        c.globalAlpha = ga;
      }
    }
  }
  const JC = [
    ['rgba(255,150,190,', '#FFB9D3'],
    ['rgba(130,255,232,', '#9FFFF0'],
    ['rgba(190,150,255,', '#CDB4FF'],
  ];
  let LW = 1;
  const faint = (w, f) => {
    if (w < 0.01) return;
    LW = w;
    g.globalAlpha = w;
    f();
    g.globalAlpha = 1;
    LW = 1;
  };
  function drawLife(dt, act) {
    if (still) return; /* birds */
    if (act === 'end') {
      g.fillStyle = act === 'end' ? 'rgba(46,36,130,.8)' : 'rgba(46,40,140,.8)';
      let far = true;
      for (const b of birds) {
        b.x += (58 + 14 * b.s) * dt;
        b.p += dt * 9;
        if (b.x < W + 60) far = false;
        const f = Math.sin(b.p) * 9 * b.s,
          s = 13 * b.s,
          y = b.y + Math.sin(b.x * 0.008 + b.s * 5) * 16;
        g.beginPath();
        g.moveTo(b.x + 5, y);
        g.quadraticCurveTo(b.x - 2, y - f * 0.5 - 3, b.x - 7, y - f - s * 0.5);
        g.quadraticCurveTo(b.x - 3, y - f * 0.2, b.x - 2, y + 2);
        g.quadraticCurveTo(b.x - 6, y - f * 0.3 + 2, b.x - 13, y - f * 0.8 - s * 0.2);
        g.quadraticCurveTo(b.x - 8, y + 2, b.x + 5, y);
        g.fill();
      }
      if (far) birds.forEach((b, i) => (b.x = -W * 0.25 - i * 46));
    }
    if (act === 'none') {
      g.strokeStyle = '#C4CCFF';
      g.lineWidth = 1.1;
      for (const z of [0.3, 0.16]) {
        g.globalAlpha = LW * z;
        g.beginPath();
        for (const r of rain) {
          if (r.z > 0.95 !== z > 0.2) continue;
          r.y += 900 * r.z * dt;
          r.x -= (120 + sv * 14) * r.z * dt + sv * r.z * 0.4;
          if (r.y > H) {
            r.y = -40;
            r.x = Math.random() * W * 1.2;
          }
          if (r.x < -20) r.x += W * 1.2;
          if (r.x > W * 1.2) r.x -= W * 1.2;
          g.moveTo(r.x, r.y);
          g.lineTo(r.x + 3.4 * r.z, r.y - 26 * r.z);
        }
        g.stroke();
      }
      g.globalAlpha = LW;
    }
    if (act === 'road')
      for (const j of jelly) {
        j.a += dt * (1.5 + j.z);
        const pu = Math.sin(j.a),
          R = 17 * j.z * (small() ? 0.7 : 1.25);
        j.vy += -(0.5 + Math.max(0, pu)) * 0.05;
        if (M.in) {
          const dx = j.x - M.x,
            dy = j.y - M.y,
            d = Math.hypot(dx, dy);
          if (d < 170) {
            j.vx += (dx / d) * 0.16;
            j.vy += (dy / d) * 0.16;
          }
        }
        j.vx += Math.sin(j.a * 0.3 + j.z * 9) * 0.012;
        j.vx *= 0.965;
        j.vy *= 0.955;
        j.x += j.vx;
        j.y += j.vy - sv * j.z * 0.55;
        const mg = 90;
        if (j.y < -mg) j.y = H + mg;
        if (j.y > H + mg) j.y = -mg;
        if (j.x < W * 0.08) j.vx += 0.08;
        if (j.x > W * 0.92) j.vx -= 0.08;
        const [ra, so] = JC[j.c],
          w = R * (1.12 - 0.16 * pu),
          hh = R * (0.86 + 0.16 * pu);
        wx.save();
        wx.translate(j.x, j.y);
        wx.rotate(cl(j.vx * 0.12, -0.5, 0.5));
        wx.globalCompositeOperation = 'lighter';
        wx.globalAlpha = LW * 0.55;
        wx.drawImage(dotImg, -R * 3, -R * 3, R * 6, R * 6);
        wx.globalAlpha = LW;
        wx.strokeStyle = ra + '.55)';
        wx.lineWidth = 1.6;
        for (let i = -2; i <= 2; i++) {
          wx.beginPath();
          wx.moveTo(i * w * 0.32, 0);
          for (let q = 1; q < 7; q++) wx.lineTo(i * w * 0.32 + Math.sin(j.a * 1.3 - q * 0.8 + i) * q * 1.7, q * R * 0.42);
          wx.stroke();
        }
        const gd = wx.createLinearGradient(0, -hh, 0, hh * 0.3);
        gd.addColorStop(0, so);
        gd.addColorStop(1, ra + '.12)');
        wx.fillStyle = gd;
        wx.beginPath();
        wx.moveTo(-w, 0);
        wx.bezierCurveTo(-w, -hh * 1.35, w, -hh * 1.35, w, 0);
        wx.quadraticCurveTo(w * 0.5, hh * 0.22, 0, 0);
        wx.quadraticCurveTo(-w * 0.5, hh * 0.22, -w, 0);
        wx.fill();
        wx.restore();
      }
  }
  let vibe = 0,
    ed = { m: 'sit', t: 0, pm: null, pf: 0, x: 1 },
    spell = null,
    said = 0,
    greet = false,
    hearts = [];
  const act2 = (m) => {
    ed.pm = ed.m;
    ed.pf = ed.f || 0;
    ed.m = m;
    ed.t = 0;
    ed.x = 0;
  };
  const speak = (s) => {
    const e = $('#say');
    e.textContent = s;
    e.hidden = false;
    clearTimeout(speak.t);
    speak.t = setTimeout(() => {
      e.hidden = true;
    }, 2600);
  };
  const flipFire = () => {
    vibe = (vibe + 1) % 3;
    if (vibe === 1) smoke = 1;
    pop = 0;
    fireSay();
  };
  let gust = 0;
  const castFire = () => {
    if (still) return flipFire();
    if (spell) return;
    const w = vibe === 0;
    act2(w ? 'gust' : 'cast');
    spell = { t: 0, wind: w, p: [], w: [], done: 0, n: 0 };
  };
  const petDog = () => {
    if (spell) return;
    const k = said++ % 3;
    speak(['Woof!', 'Thanks for coming this far.', 'Go on, write to Felix.'][k]);
    if (still) return;
    act2(k === 1 ? 'wave' : 'joy');
    for (let i = 0; i < 7; i++)
      hearts.push({
        x: (Math.random() - 0.5) * 1.1,
        y: -1.6 - Math.random() * 0.5,
        v: 0.5 + Math.random() * 0.7,
        l: 1 + Math.random() * 0.4,
        a: Math.random() * 6,
        k: i % 2,
      });
  };
  /* the last scene: a round cave mouth, a bonfire, and a sky that follows the fire. 0 night, 1 day, 2 dusk */
  const MO = { fire: [0.4741, 0.8912], dog: [0.6311, 0.9085], mid: [0.5, 0.472], rad: 0.1687, unit: 0.0738 },
    mA = load('mouth-a.webp'),
    mB = load('mouth-b.webp'),
    logI = load('log.webp'),
    ED = {
      sit: ['camp-sit', 24, 11.25],
      cast: ['camp-cast', 16, 14],
      gust: ['camp-gust', 16, 14],
      joy: ['camp-joy', 20, 22],
      wave: ['camp-wave', 20, 15],
    },
    HAND = {cast: [[[0.403, 0.646], [0.474, 0.667]], [[0.411, 0.645], [0.489, 0.616]], [[0.425, 0.644], [0.588, 0.557]], [[0.434, 0.644], [0.655, 0.574]], [[0.434, 0.644], [0.655, 0.574]], [[0.434, 0.644], [0.655, 0.574]], [[0.388, 0.647], [0.51, 0.559]], [[0.345, 0.656], [0.409, 0.654]], [[0.346, 0.655], [0.41, 0.653]], [[0.347, 0.652], [0.411, 0.651]], [[0.348, 0.648], [0.412, 0.648]], [[0.349, 0.645], [0.414, 0.646]], [[0.35, 0.644], [0.414, 0.645]], [[0.364, 0.645], [0.429, 0.653]], [[0.389, 0.646], [0.458, 0.663]], [[0.403, 0.646], [0.474, 0.667]]], gust: [[[0.403, 0.646], [0.474, 0.667]], [[0.419, 0.586], [0.491, 0.643]], [[0.467, 0.525], [0.588, 0.596]], [[0.494, 0.541], [0.655, 0.589]], [[0.498, 0.543], [0.658, 0.589]], [[0.501, 0.546], [0.661, 0.59]], [[0.424, 0.522], [0.497, 0.599]], [[0.339, 0.638], [0.407, 0.645]], [[0.34, 0.637], [0.408, 0.643]], [[0.342, 0.633], [0.41, 0.64]], [[0.344, 0.629], [0.412, 0.636]], [[0.346, 0.625], [0.413, 0.633]], [[0.346, 0.623], [0.414, 0.632]], [[0.359, 0.631], [0.428, 0.644]], [[0.387, 0.642], [0.457, 0.661]], [[0.403, 0.646], [0.474, 0.667]]]},
    mood = [1, 0, 0];
  let smoke = 0,
    pop = 9,
    sm0 = [],
    em0 = [],
    sha = null,
    fel = null,
    eb = null,
    shoot = { t: 3, x: 0, y: 0 };
  const rEndTop = () => off.end.t - ys,
    fireSay = () => {
      $('#fire span').textContent = ['Put the fire out', 'Light a small fire', 'Add more wood'][vibe];
    };
  const tint = (im, w, col, fl) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = Math.round((w * im.naturalHeight) / im.naturalWidth);
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, c.height);
    x.globalCompositeOperation = fl || 'multiply';
    x.fillStyle = col;
    x.fillRect(0, 0, w, c.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(im, 0, 0, w, c.height);
    return c;
  };
  const cloudIn = (top, low, seed) => {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 200;
    const x = c.getContext('2d');
    let s = seed;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      const a = R(),
        px = 60 + a * 300,
        r = 26 + 44 * Math.sin(Math.PI * a) * (0.6 + R() * 0.6),
        py = 150 - R() * 70 * Math.sin(Math.PI * a) - r * 0.25,
        q = x.createRadialGradient(px - r * 0.3, py - r * 0.4, r * 0.1, px, py, r);
      q.addColorStop(0, top);
      q.addColorStop(0.6, top);
      q.addColorStop(1, top + '00');
      x.fillStyle = q;
      x.beginPath();
      x.arc(px, py, r, 0, 7);
      x.fill();
    }
    x.globalCompositeOperation = 'source-atop';
    const g2 = x.createLinearGradient(0, 40, 0, 180);
    g2.addColorStop(0, low + '00');
    g2.addColorStop(1, low);
    x.fillStyle = g2;
    x.fillRect(0, 0, 420, 200);
    /* the under side melts away, so no cloud ends in a straight line */
    const g3 = x.createLinearGradient(0, 130, 0, 196);
    g3.addColorStop(0, '#000');
    g3.addColorStop(1, '#0000');
    x.globalCompositeOperation = 'destination-in';
    x.fillStyle = g3;
    x.fillRect(0, 0, 420, 200);
    const g4 = x.createLinearGradient(0, 0, 0, 46);
    g4.addColorStop(0, '#0000');
    g4.addColorStop(1, '#000');
    x.fillStyle = g4;
    x.fillRect(0, 0, 420, 200);
    return c;
  };
  const CL = [
    ['#6A60C8', '#2A2474'],
    ['#FFFFFF', '#B9C6FF'],
    ['#FFD9C2', '#C968B4'],
  ].map((c) => [5, 77, 913].map((s) => cloudIn(c[0], c[1], s)));
  const cl0 = Array.from({ length: 8 }, (_, i) => ({
      x: Math.random(),
      y: 0.25 + 0.75 * ((i * 0.37) % 1),
      s: 0.55 + 0.6 * Math.random(),
      k: i % 3,
      v: 0.006 + 0.008 * Math.random(),
    })),
    st0 = Array.from({ length: 110 }, () => [
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      0.5 + Math.random() * 1.6,
      Math.random() * 6,
    ]);
  const SKC = [
    ['#0D0A38', '#28217E', '#7A5AD0'],
    ['#4F9BF0', '#9CCBFF', '#F6E6FF'],
    ['#4B3FAE', '#DE7DBE', '#FFC48C'],
  ];
  function drawEnd(dt) {
    const el = S.end,
      FW = el.clientWidth,
      FH = el.clientHeight,
      k = Math.min(D, 1.25),
      sm1 = small();
    if (gr.width !== Math.round(FW * k) || gr.height !== Math.round(FH * k)) {
      gr.width = Math.round(FW * k);
      gr.height = Math.round(FH * k);
    }
    const c = gg;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, FW, FH);
    if (!ok(mA) || !ok(mB)) return;
    if (!sha) {
      sha = [tint(mA, 1440, '#7A74C4'), tint(mA, 1440, '#FFFFFF'), tint(mA, 1440, '#FFB4C6')];
      if (ok(PIC.far2 || (PIC.far2 = load('stree.webp')))) fel = 1;
    }
    for (let i = 0; i < 3; i++) mood[i] = mix(mood[i], i === vibe ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 1.7));
    pop += dt;
    const a1 = mood[1] / (mood[0] + mood[1] + 1e-6),
      a2 = mood[2] / (mood[0] + mood[1] + mood[2]),
      layer = (f) => {
        c.globalAlpha = 1;
        f(0);
        if (a1 > 0.004) {
          c.globalAlpha = a1;
          f(1);
        }
        if (a2 > 0.004) {
          c.globalAlpha = a2;
          f(2);
        }
        c.globalAlpha = 1;
      };
    const AR = mA.naturalHeight / mA.naturalWidth,
      iw = sm1 ? Math.max(FW, 640 / AR) : Math.max(FW, FH / AR),
      ih = iw * AR,
      x0 = (FW - iw) / 2 - M.px * 8,
      y0 = FH - ih,
      at = (q) => [x0 + q[0] * iw, y0 + q[1] * ih],
      [mx, my] = at(MO.mid),
      R = MO.rad * iw * 1.12,
      t = tNow / 1000,
      sx = -M.px * 14,
      sy = -M.py * 8;
    /* sky inside the opening */
    c.save();
    c.beginPath();
    c.arc(mx, my, R * 1.28, 0, 7);
    c.clip();
    layer((i) => {
      const q = c.createLinearGradient(0, my - R, 0, my + R);
      SKC[i].forEach((v, j) => q.addColorStop(j / 2, v));
      c.fillStyle = q;
      c.fillRect(mx - R * 1.4, my - R * 1.4, R * 2.8, R * 2.8);
    });
    if (mood[0] > 0.01) {
      for (const s of st0) {
        c.globalAlpha = mood[0] * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s[3]))) * cl(1.15 - (s[1] + 1) / 2);
        c.fillStyle = s[3] > 4 ? '#FFD9F0' : '#fff';
        c.beginPath();
        c.arc(mx + s[0] * R * 1.15 + sx * 0.4, my + s[1] * R * 1.1 + sy * 0.4, s[2], 0, 7);
        c.fill();
      }
      const X1 = mx + R * 0.42 + sx,
        Y1 = my - R * 0.42 + sy + (1 - mood[0]) * R,
        r = R * 0.15;
      c.globalAlpha = mood[0];
      c.drawImage(dotImg, X1 - r * 4, Y1 - r * 4, r * 8, r * 8);
      c.fillStyle = '#FFF6E6';
      c.beginPath();
      c.arc(X1, Y1, r, -1.9, 1.9);
      c.bezierCurveTo(X1 + r * 0.5, Y1 + r * 0.6, X1 + r * 0.5, Y1 - r * 0.6, X1 + r * Math.cos(1.9), Y1 - r * Math.sin(1.9));
      c.fill();
      shoot.t -= dt;
      if (shoot.t < 0) {
        shoot = { t: 4 + Math.random() * 5, x: -0.7 + Math.random() * 0.7, y: -0.8 + Math.random() * 0.4, l: 0 };
      }
      if (shoot.l < 1) {
        shoot.l += dt * 1.5;
        const p = shoot.l,
          X2 = mx + (shoot.x + p * 0.8) * R,
          Y2 = my + (shoot.y + p * 0.35) * R,
          q = c.createLinearGradient(X2, Y2, X2 - R * 0.3, Y2 - R * 0.13);
        q.addColorStop(0, '#fff');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        c.globalAlpha = mood[0] * Math.sin(Math.PI * cl(p));
        c.strokeStyle = q;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(X2, Y2);
        c.lineTo(X2 - R * 0.3, Y2 - R * 0.13);
        c.stroke();
      }
    }
    for (const [i, X3, Y3, r, g3] of [
      [1, -0.38, -0.45, 0.15, '#FFF7DA'],
      [2, 0.1, 0.34, 0.24, '#FFE0A8'],
    ])
      if (mood[i] > 0.01) {
        const X4 = mx + X3 * R + sx,
          Y4 = my + (Y3 + (1 - mood[i]) * 0.9) * R + sy;
        c.globalAlpha = mood[i];
        c.globalCompositeOperation = 'lighter';
        c.drawImage(warm, X4 - r * R * 5, Y4 - r * R * 5, r * R * 10, r * R * 10);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = g3;
        c.beginPath();
        c.arc(X4, Y4, r * R, 0, 7);
        c.fill();
      }
    for (const q of cl0) {
      if (!still) q.x = (q.x + q.v * dt) % 1;
      const w = R * q.s * 1.25,
        X5 = mx - R * 1.9 + q.x * R * 3.8 - w / 2 + sx * q.s,
        Y5 = my - R * 0.75 + q.y * R * 1.45 + sy * q.s;
      layer((i) => c.drawImage(CL[i][q.k], X5, Y5, w, w * 0.476));
    }
    if (ok(PIC.far2)) {
      if (fel === 1 || !fel)
        fel = [
          tint(PIC.far2, 560, 'rgba(48,40,130,.62)', 'source-atop'),
          tint(PIC.far2, 560, 'rgba(150,176,255,.42)', 'source-atop'),
          tint(PIC.far2, 560, 'rgba(150,80,170,.45)', 'source-atop'),
        ];
      const w = R * 1.02;
      layer((i) => c.drawImage(fel[i], mx - w * 0.62 + sx * 0.7, my - R * 0.16 + Math.sin(t * 0.5) * 3, w, w));
    }
    c.restore();
    /* the cave, its light, and the top edge melting into the page above */
    layer((i) => c.drawImage(sha[i], x0, y0, iw, ih));
    const pw = [1, 0, 0.46][0] * mood[0] + 0.46 * mood[2],
      fl = still ? 1 : 0.86 + 0.09 * Math.sin(t * 9) + 0.06 * Math.sin(t * 15.3);
    c.globalCompositeOperation = 'lighter';
    if (pw > 0.01) {
      c.globalAlpha = cl(pw * fl);
      c.drawImage(mB, x0, y0, iw, ih);
    }
    if (mood[1] + mood[2] > 0.02) {
      c.globalAlpha = 0.16 * mood[1] + 0.34 * mood[2];
      c.drawImage(mood[1] > mood[2] ? dotImg : warm, mx - R * 2.3, my - R * 2.1, R * 4.6, R * 4.6);
    }
    c.globalCompositeOperation = 'source-over';
    /* smoke, fire, embers */
    const [fx1, fy1] = at(MO.fire),
      s = MO.unit * iw * 0.78;
    if (smoke > 0) {
      smoke -= dt * 0.42;
      if (Math.random() < 0.5)
        sm0.push({ x: fx1 + (Math.random() - 0.5) * s * 0.4, y: fy1 - s * 0.4, l: 1, v: 40 + Math.random() * 40, r: s * 0.2 });
    }
    sm0 = sm0.filter((q) => (q.l -= dt * 0.4) > 0);
    for (const q of sm0) {
      q.y -= q.v * dt;
      q.x += Math.sin(t * 1.5 + q.v) * 14 * dt;
      const r = q.r + (1 - q.l) * s * 0.9;
      c.globalAlpha = q.l * 0.55;
      c.drawImage(puffImg, q.x - r, q.y - r, r * 2, r * 2);
    }
    if (pw > 0.03) {
      const S1 = s * (0.35 + 0.75 * pw);
      c.globalAlpha = cl(pw * 3);
      for (const [l, col] of [
        [1, '#FF5B2E'],
        [0.74, '#FF9838'],
        [0.46, '#FFE28C'],
      ])
        for (const j of [-1, 1, 0]) {
          const f = still ? 1 : 1 + 0.16 * Math.sin(t * 8.3 + j * 2.1 + l * 3) + 0.07 * Math.sin(t * 17 + j),
            hh = S1 * 1.95 * l * f * (j ? 0.64 : 1) * (1 - 0.55 * gust),
            w = S1 * 0.4 * l * (j ? 0.8 : 1),
            bx = fx1 + j * S1 * 0.36 * l,
            by = fy1 - s * 0.05,
            tp1 = bx + S1 * 0.2 * Math.sin(t * 5.1 + j * 1.7 + l) * l - j * S1 * 0.06 - gust * S1 * 1.5 * l,
            q = c.createLinearGradient(0, by, 0, by - hh);
          q.addColorStop(0, l > 0.9 ? '#FFB24A' : col);
          q.addColorStop(0.45, col);
          q.addColorStop(1, col + (l > 0.9 ? '55' : 'BB'));
          c.fillStyle = q;
          c.shadowColor = col;
          c.shadowBlur = s * 0.2 * k;
          c.beginPath();
          c.moveTo(tp1, by - hh);
          c.bezierCurveTo(tp1 + w * 0.35, by - hh * 0.62, bx + w * 1.35, by - hh * 0.42, bx + w * 0.8, by);
          c.quadraticCurveTo(bx, by + w * 0.5, bx - w * 0.8, by);
          c.bezierCurveTo(bx - w * 1.35, by - hh * 0.42, tp1 - w * 0.55, by - hh * 0.55, tp1, by - hh);
          c.fill();
        }
      c.shadowBlur = 0;
      if (!still && Math.random() < 0.4 * pw)
        em0.push({ x: (Math.random() - 0.5) * 0.7, y: -0.8, v: 0.8 + Math.random(), a: Math.random() * 6, l: 1 });
    }
    c.globalCompositeOperation = 'lighter';
    em0 = em0.filter((q) => (q.l -= dt * 0.4) > 0);
    for (const q of em0) {
      q.y -= q.v * dt;
      q.x += Math.sin(t * 2.2 + q.a) * 0.45 * dt;
      const r = s * 0.1 * q.l + 1.5;
      c.globalAlpha = q.l;
      c.drawImage(warm, fx1 + q.x * s - r * 1.5, fy1 + q.y * s - r * 1.5, r * 3, r * 3);
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    /* the shiba, home again */
    {
      const [dx, dy] = at(MO.dog),
        U = MO.unit * iw * 1.08,
        sw = 5.8 * U,
        sh = sw * 0.75,
        ox = dx - (2.9 + 0.25) * U + 0.1 * U,
        oy = dy - (1.75 + 2.175) * U;
      dogAt = [dx, dy - U * 1.2];
      endU = U;
      c.fillStyle = 'rgba(20,14,70,.42)';
      c.beginPath();
      c.ellipse(dx, dy, U * 1.05, U * 0.13, 0, 0, 7);
      c.fill();
      if (ok(logI)) c.drawImage(logI, ox, oy, sw, sh);
      if (!greet && rEndTop() < H * 0.15 && !warp && !still) {
        greet = true;
        act2('wave');
      }
      ed.t += dt;
      ed.x = Math.min(1, ed.x + dt / 0.1);
      let [im, nf, sp] = ED[ed.m],
        f = still ? 0 : ed.t * sp;
      if (ed.m !== 'sit' && f >= nf) {
        act2('sit');
        [im, nf, sp] = ED.sit;
        f = 0;
      }
      f = Math.floor(f) % nf;
      ed.f = f;
      const fr = (m, n, al) => {
        c.globalAlpha = al;
        c.save();
        c.translate(ox + (AT['camp-sit'].cw / 2 - AT['camp-sit'].x) * U, oy + (AT['camp-sit'].z + AT['camp-sit'].cw * 0.375) * U);
        if (frame(c, ED[m][0], n, U)) ed.good = al === 1 ? [ED[m][0], n] : ed.good;
        else if (al === 1 && ed.good) frame(c, ...ed.good, U);
        c.restore();
      };
      if (tpS > 0.01) {
        c.save();
        if (tpS !== 1) {
          c.translate(dogAt[0], dogAt[1]);
          c.rotate((1 - tpS) * 5);
          c.scale(tpS, tpS);
          c.translate(-dogAt[0], -dogAt[1]);
        }
        fr(ed.m, f, 1);
        c.restore();
      }
      c.globalAlpha = 1;
      /* the spell: gathers at the tip of the blade, arcs over, and lands in the wood */
      gust = mix(gust, spell && spell.wind && spell.t > 0.62 && !spell.done ? 1 : 0, 1 - Math.exp(-dt * 9));
      if (spell) {
        spell.t += dt;
        const S = spell,
          T1 = S.t,
          rel = 0.5,
          hit = S.wind ? 1.12 : 0.98,
          hs = HAND[S.wind ? 'gust' : 'cast'][ed.m === 'gust' || ed.m === 'cast' ? f : 9].map((q) => [
            ox + q[0] * sw,
            oy + q[1] * sh,
          ]),
          ty = fy1 - s * 0.35;
        c.save();
        if (T1 < rel) {
          const q = sm(0.08, rel, T1);
          if (S.wind) {
            c.strokeStyle = '#EAF6FF';
            c.lineCap = 'round';
            for (const [hx, hy] of hs)
              for (let i = 0; i < 3; i++) {
                const a = -T1 * 16 + i * 2.1;
                c.globalAlpha = q * (0.9 - i * 0.2);
                c.lineWidth = 3.4 - i * 0.8;
                c.beginPath();
                c.ellipse(hx, hy, U * (0.16 + i * 0.09) * q, U * (0.1 + i * 0.06) * q, -0.3, a, a + 2.6);
                c.stroke();
              }
          } else
            for (const [hx, hy] of hs.slice(1)) {
              const z = U * 0.5 * q;
              c.globalCompositeOperation = 'lighter';
              c.globalAlpha = q * 0.9;
              c.drawImage(warm, hx - z * 1.5, hy - z * 1.7, z * 3, z * 3);
              c.globalCompositeOperation = 'source-over';
              c.globalAlpha = q;
              for (const [l, col] of [
                [1, '#FF6A2E'],
                [0.68, '#FFA23C'],
                [0.4, '#FFE9A0'],
              ]) {
                const hh = z * 1.15 * l * (1 + 0.14 * Math.sin(t * 19 + l * 5)),
                  w = z * 0.42 * l,
                  lx = z * 0.16 * Math.sin(t * 13 + l * 2);
                c.fillStyle = col;
                c.beginPath();
                c.moveTo(hx + lx, hy - hh - z * 0.08);
                c.bezierCurveTo(
                  hx + w * 0.6 + lx * 0.4,
                  hy - hh * 0.6,
                  hx + w * 1.5,
                  hy - hh * 0.25,
                  hx + w * 0.7,
                  hy + z * 0.06,
                );
                c.quadraticCurveTo(hx, hy + w * 0.5, hx - w * 0.7, hy + z * 0.06);
                c.bezierCurveTo(
                  hx - w * 1.5,
                  hy - hh * 0.25,
                  hx - w * 0.6 + lx * 0.4,
                  hy - hh * 0.6,
                  hx + lx,
                  hy - hh - z * 0.08,
                );
                c.fill();
              }
            }
        } else if (T1 < hit) {
          S.n += dt * (S.wind ? 26 : 170);
          while (S.n > 1) {
            S.n--;
            const o = hs[Math.random() < 0.5 ? 0 : 1];
            if (S.wind)
              S.w.push({
                x: o[0],
                y: o[1] + (Math.random() - 0.5) * U * 0.5,
                k: 0,
                a: (Math.random() - 0.5) * U * 0.7,
                r: 0.5 + Math.random() * 0.7,
                s: Math.random() < 0.35 ? 1 : 0,
              });
            else
              S.p.push({
                x: o[0],
                y: o[1],
                x0: o[0],
                y0: o[1],
                k: 0,
                a: (Math.random() - 0.5) * U * 0.42,
                z: 0.5 + Math.random() * 0.7,
                c: Math.random(),
              });
          }
        }
        if (T1 >= hit && !S.done) {
          S.done = 1;
          flipFire();
          for (let i = 0; i < 24; i++) {
            const a = S.wind ? Math.PI * (1 + (Math.random() - 0.5) * 0.7) : -Math.PI * Math.random(),
              v = U * (0.9 + Math.random() * 2.2);
            em0.push({ x: (Math.random() - 0.5) * 0.5, y: -0.5, v: 1 + Math.random() * 1.6, a: Math.random() * 6, l: 1 });
            if (!S.wind) S.p.push({ x: fx1, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, z: 0.7, c: Math.random() });
          }
        }
        /* fire leaves the paw as a stream of flames */
        S.p = S.p.filter((q) => {
          if (q.vx !== undefined) {
            q.x += q.vx * dt;
            q.y += q.vy * dt;
            q.vy += U * 2.6 * dt;
            return (q.l -= dt * 1.7) > 0;
          }
          q.k += dt / 0.3;
          q.x = mix(q.x0, fx1, q.k);
          q.y = mix(q.y0, ty, q.k) - Math.sin(Math.PI * q.k) * U * 0.3 + q.a * Math.sin(Math.PI * q.k);
          return q.k < 1;
        });
        for (const q of S.p) {
          const g1 = q.vx !== undefined ? q.l : 0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, q.k * 0.9 + 0.1)),
            z = U * 0.145 * q.z * g1;
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = 0.75;
          c.drawImage(warm, q.x - z * 2, q.y - z * 2, z * 4, z * 4);
          c.globalCompositeOperation = 'source-over';
          c.globalAlpha = 0.92;
          c.fillStyle = q.c < 0.35 ? '#FF6A2E' : q.c < 0.75 ? '#FFA23C' : '#FFE9A0';
          c.beginPath();
          const an =
            q.vx !== undefined ? Math.atan2(q.vy, q.vx) : Math.atan2(ty - q.y0, fx1 - q.x0) + 0.6 * Math.cos(Math.PI * q.k) * -1;
          {
            const ca = Math.cos(an),
              sa = Math.sin(an),
              L2 = z * 2.3,
              w2 = z * 0.75;
            c.moveTo(q.x + ca * z, q.y + sa * z);
            c.quadraticCurveTo(q.x - sa * w2, q.y + ca * w2, q.x - ca * L2, q.y - sa * L2);
            c.quadraticCurveTo(q.x + sa * w2, q.y - ca * w2, q.x + ca * z, q.y + sa * z);
          }
          c.fill();
        }
        /* wind: long curling strokes that sweep over the wood and beyond */
        S.w = S.w.filter((q) => (q.k += dt / 0.62) < 1.35);
        c.lineCap = 'round';
        c.strokeStyle = '#F2F8FF';
        for (const q of S.w) {
          const pt = (v) => {
              const e = v,
                X = mix(q.x, fx1 - U * 2.2, e),
                Y1 =
                  mix(q.y, ty + q.a * 0.7 - U * 0.25, Math.min(1, e * 1.25)) -
                  Math.sin(Math.PI * Math.min(1, e)) * U * 0.22 +
                  Math.sin(e * 9 + q.r * 9) * U * 0.06;
              return [X, Y1];
            },
            h1 = Math.min(1, q.k),
            t1 = Math.max(0, q.k - 0.34);
          if (t1 >= h1) continue;
          const al = Math.sin(Math.PI * Math.min(1, q.k / 1.35));
          for (const [w, o] of [
            [U * 0.055 * q.r, 0.28],
            [U * 0.02 * q.r + 0.8, 0.95],
          ]) {
            c.globalAlpha = al * o;
            c.lineWidth = w;
            c.beginPath();
            for (let i = 0; i <= 14; i++) c.lineTo(...pt(mix(t1, h1, i / 14)));
            if (q.s) {
              const [ex, ey] = pt(h1),
                cr = U * 0.17 * q.r;
              for (let i = 0; i <= 16; i++) {
                const a = Math.PI / 2 + (i / 16) * 4.8,
                  rr = cr * (1 - i / 22);
                c.lineTo(ex - Math.sin((i / 16) * 1.2) * cr * 0.5 + Math.cos(a) * rr, ey - cr + Math.sin(a) * rr);
              }
            }
            c.stroke();
          }
        }
        c.restore();
        if (T1 > 2.2) spell = null;
      }
      hearts = hearts.filter((q) => (q.l -= dt * 0.8) > 0);
      for (const q of hearts) {
        q.y -= q.v * dt;
        const x = dx + (q.x + Math.sin(t * 3 + q.a) * 0.06) * U,
          y = dy + q.y * U,
          z = U * 0.085;
        c.globalAlpha = Math.min(1, q.l * 1.6);
        c.fillStyle = q.k ? '#FF9FC4' : '#FF8A5C';
        c.beginPath();
        if (q.k) {
          c.moveTo(x, y + z);
          c.bezierCurveTo(x - z * 2, y - z * 0.4, x - z, y - z * 1.6, x, y - z * 0.5);
          c.bezierCurveTo(x + z, y - z * 1.6, x + z * 2, y - z * 0.4, x, y + z);
        } else {
          c.ellipse(x, y + z * 0.3, z * 0.8, z * 0.65, 0, 0, 7);
          for (const [a, b] of [
            [-1, -0.4],
            [-0.38, -1],
            [0.38, -1],
            [1, -0.4],
          ]) {
            c.moveTo(x + a * z + z * 0.3, y + b * z);
            c.arc(x + a * z, y + b * z, z * 0.3, 0, 7);
          }
        }
        c.fill();
      }
      c.globalAlpha = 1;
      const pb = $('#pet');
      pb.style.left = dx + 'px';
      pb.style.top = dy - U * 1.05 + 'px';
      pb.style.width = U * 1.7 + 'px';
      pb.style.height = U * 2.1 + 'px';
      const sy1 = $('#say');
      sy1.style.left = dx + 'px';
      sy1.style.top = dy - U * 2.35 + 'px';
    }
    c.globalCompositeOperation = 'destination-in';
    const yt = Math.max(0, y0),
      ft = c.createLinearGradient(0, yt, 0, yt + ih * 0.36);
    for (let i = 0; i <= 8; i++) ft.addColorStop(i / 8, `rgba(0,0,0,${sm(0, 1, i / 8).toFixed(3)})`);
    c.fillStyle = ft;
    c.fillRect(0, 0, FW, FH);
    c.globalCompositeOperation = 'source-over';
    const fb = $('#fire');
    fb.style.left = fx1 + 'px';
    fb.style.top = fy1 + 'px';
    fb.style.width = fb.style.height = s * 2.3 + 'px';
  }
  function drawMotes(dt, act) {
    if (act === 'part') return;
    const em = act === 'part' || (act === 'end' && vibe === 1) || act === 'hero';
    for (const m of motes) {
      m.a += dt * 0.8;
      m.x += Math.cos(m.a) * 9 * dt * m.z - (act === 'arm' ? sv * m.z * 0.5 : 0) + m.vx;
      m.y +=
        (-(em ? 26 : 9) + Math.sin(m.a * 1.3) * 7) * dt * m.z - (act === 'road' || act === 'part' ? sv * m.z * 0.6 : 0) + m.vy;
      m.vx *= 0.93;
      m.vy *= 0.93;
      if (M.in) {
        const dx = m.x - M.x,
          dy = m.y - M.y,
          d = Math.hypot(dx, dy);
        if (d < 130) {
          const q = (1 - d / 130) * 0.9;
          m.vx += (dx / (d + 1)) * q;
          m.vy += (dy / (d + 1)) * q;
        }
      }
      if (m.x < -10) m.x += W + 20;
      if (m.x > W + 10) m.x -= W + 20;
      if (m.y < -10) m.y += H + 20;
      if (m.y > H + 10) m.y -= H + 20;
      const tw = 0.45 + 0.55 * Math.sin(m.a * 2.3),
        r = m.z * (em ? 7 : 6);
      g.globalAlpha = LW * ((0.2 + m.z * 0.6) * Math.max(0.15, tw));
      g.drawImage(em && m.z > 0.55 ? warm : dotImg, m.x - r, m.y - r, r * 2, r * 2);
    }
    g.globalAlpha = LW;
  }
  const fog = Array.from({ length: 7 }, (_, i) => ({
    x: (i / 7) * 1.4 - 0.2,
    s: 0.5 + (i % 3) * 0.22,
    v: 0.008 + (i % 4) * 0.004,
  }));
  function drawFog(dt, act) {
    if (act === 'part') return;
    for (const f of fog) {
      f.x += f.v * dt * (still ? 0 : 1) - (act === 'arm' ? sv * 0.0004 : 0);
      if (f.x > 1.6) f.x -= 2.2;
      if (f.x < -0.6) f.x += 2.2;
      const R = W * f.s * 0.5;
      g.globalAlpha = LW * (act === 'road' ? 0.16 : 0.34);
      g.drawImage(puffImg, f.x * W - R, H * 1.02 - R * 0.42, R * 2, R * 0.9);
    }
    g.globalAlpha = LW;
  }
  function drawHits(c, dt) {
    for (let i = arcs.length - 1; i >= 0; i--) {
      const a = arcs[i];
      a.t += dt;
      const k = a.t / a.d;
      if (k >= 1) {
        arcs.splice(i, 1);
        continue;
      }
      if (a.k === 'ring') {
        c.globalAlpha = 1 - k;
        c.strokeStyle = a.c;
        c.lineWidth = 9 * (1 - k) + 1;
        c.beginPath();
        c.ellipse(a.x, a.y, a.R * (0.3 + k), a.R * (0.3 + k) * 0.3, 0, 0, 6.3);
        c.stroke();
        c.globalAlpha = 1;
        continue;
      }
      if (a.k === 'halo') {
        c.save();
        c.translate(a.x, a.y);
        c.scale(1, 0.3);
        c.globalAlpha = 1 - k;
        c.strokeStyle = '#fff';
        c.shadowColor = a.c;
        c.shadowBlur = 30;
        c.lineWidth = 20 * (1 - k) + 2;
        c.beginPath();
        c.arc(0, 0, a.R, -k * 9, -k * 9 + 3.6);
        c.stroke();
        c.restore();
        continue;
      }
      if (a.k === 'snip') {
        const e = 0.55 * (1 - cl(k * 2.2)),
          l = a.R,
          w = 13 * (1 - k);
        c.save();
        c.translate(a.x, a.y);
        c.rotate(-0.15 + a.s * e);
        c.globalAlpha = 1 - sm(0.4, 1, k);
        c.fillStyle = '#fff';
        c.shadowColor = a.c;
        c.shadowBlur = 26;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(l * 0.6, -w, l, 0);
        c.quadraticCurveTo(l * 0.6, w, 0, 0);
        c.fill();
        c.restore();
        continue;
      }
      if (a.k === 'burst') {
        c.save();
        c.translate(a.x, a.y);
        c.globalAlpha = 1 - k;
        c.strokeStyle = '#fff';
        c.shadowColor = a.c;
        c.shadowBlur = 28;
        c.lineCap = 'round';
        c.lineWidth = 12 * (1 - k) + 1;
        c.beginPath();
        c.arc(0, 0, a.R * (0.25 + 0.6 * Math.sqrt(k)), 0, 6.3);
        c.stroke();
        c.strokeStyle = a.c;
        c.lineWidth = 7 * (1 - k) + 1;
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const q = i * 0.628 + 0.3,
            r = a.R * (i % 2 ? 1 : 1.35),
            p = Math.sqrt(k);
          c.moveTo(Math.cos(q) * r * p * 0.75, Math.sin(q) * r * p * 0.75);
          c.lineTo(Math.cos(q) * r * (0.35 + p * 0.65), Math.sin(q) * r * (0.35 + p * 0.65));
        }
        c.stroke();
        c.restore();
        continue;
      }
      if (a.k === 'pillar') {
        const l = a.R * Math.sqrt(cl(k * 2.2)),
          w = a.R * 0.2 * (1 - k);
        c.save();
        c.globalAlpha = 1 - sm(0.35, 1, k);
        c.shadowColor = a.c;
        c.shadowBlur = 34;
        for (const [z, o] of [
          [1, a.c],
          [0.5, '#fff'],
        ]) {
          c.fillStyle = o;
          c.beginPath();
          c.moveTo(a.x - w * z, a.y);
          c.quadraticCurveTo(a.x - w * z * 1.3, a.y - l * 0.55, a.x, a.y - l * (0.75 + 0.25 * z));
          c.quadraticCurveTo(a.x + w * z * 1.3, a.y - l * 0.55, a.x + w * z, a.y);
          c.fill();
        }
        c.restore();
        continue;
      }
      if (a.k === 'thrust') {
        const l = a.R * (0.4 + 0.6 * cl(k * 3)),
          w = 26 * (1 - k);
        c.globalAlpha = 1 - sm(0.4, 1, k);
        c.fillStyle = '#fff';
        c.shadowColor = a.c;
        c.shadowBlur = 30;
        c.beginPath();
        c.moveTo(a.x + l * k * 0.7, a.y);
        c.quadraticCurveTo(a.x + l * 0.6, a.y - w, a.x + l, a.y);
        c.quadraticCurveTo(a.x + l * 0.6, a.y + w, a.x + l * k * 0.7, a.y);
        c.fill();
        c.shadowBlur = 0;
        c.globalAlpha = 1;
        continue;
      }
      if (a.f) {
        c.save();
        c.translate(0, a.y * 2);
        c.scale(1, -1);
      }
      crescent(c, a.x, a.y, a.R * (0.85 + k * 0.25), a.a, k, a.th || 24, a.c);
      if (a.f) c.restore();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.l -= dt * p.d;
      if (p.l <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy = p.vy * 0.95 + 3;
      c.globalAlpha = p.l;
      c.strokeStyle = p.c;
      c.lineWidth = 2.2 * p.l + 0.4;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /* spirit moth that follows the pointer, with a ribbon of light */
  function drawMoth(dt) {
    if (!M.in) return;
    const tx = M.x + 20,
      ty = M.y + 24;
    moth.vx += (tx - moth.x) * 0.055;
    moth.vy += (ty - moth.y) * 0.055;
    moth.vx *= 0.74;
    moth.vy *= 0.74;
    moth.x += moth.vx;
    moth.y += moth.vy;
    if (small()) return;
    const sp = Math.hypot(moth.vx, moth.vy);
    if (!still) moth.tr.unshift({ x: moth.x, y: moth.y + Math.sin(tNow / 80) * 3 });
    moth.tr.length = Math.min(moth.tr.length, 26);
    h.globalCompositeOperation = 'lighter';
    h.lineCap = 'round';
    for (let i = 1; i < moth.tr.length; i++) {
      const a = moth.tr[i - 1],
        b = moth.tr[i],
        f = 1 - i / 26;
      h.globalAlpha = f * 0.5;
      h.strokeStyle = i % 2 ? '#9FB4FF' : '#8FE4FF';
      h.lineWidth = 9 * f * f + 0.5;
      h.beginPath();
      h.moveTo(a.x, a.y);
      h.lineTo(b.x, b.y);
      h.stroke();
    }
    h.globalAlpha = 0.7;
    h.drawImage(dotImg, moth.x - 32, moth.y - 32, 64, 64);
    h.globalCompositeOperation = 'source-over';
    h.globalAlpha = 1;
    h.save();
    h.translate(moth.x, moth.y);
    h.rotate(cl(moth.vx * 0.03, -0.6, 0.6));
    const fl = still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(tNow / (sp > 3 ? 38 : 85)));
    for (const s of [-1, 1]) {
      h.save();
      h.scale(s * fl, 1);
      h.fillStyle = 'rgba(244,242,255,.96)';
      h.beginPath();
      h.moveTo(0, -1);
      h.bezierCurveTo(7, -14, 19, -12, 15, -1);
      h.bezierCurveTo(13, 4, 5, 4, 0, 2);
      h.fill();
      h.fillStyle = 'rgba(176,176,255,.95)';
      h.beginPath();
      h.moveTo(0, 1);
      h.bezierCurveTo(7, 3, 12, 8, 8, 14);
      h.bezierCurveTo(4, 14, 1, 8, 0, 4);
      h.fill();
      h.restore();
    }
    h.fillStyle = '#FF8A5C';
    h.beginPath();
    h.ellipse(0, 1.5, 2.2, 6, 0, 0, 6.3);
    h.fill();
    h.restore();
    if (label) {
      h.font = '700 16px "Albert Sans", system-ui, sans-serif';
      const w = h.measureText(label).width + 28;
      const x = Math.min(moth.x + 18, W - w - 8),
        y = moth.y + 8;
      h.fillStyle = '#F1F0FF';
      h.beginPath();
      h.moveTo(x + 8, y);
      h.lineTo(x + w, y);
      h.lineTo(x + w - 8, y + 34);
      h.lineTo(x, y + 34);
      h.fill();
      h.fillStyle = '#130E40';
      h.fillText(label, x + 14, y + 23);
    }
  }
  let skyN = false;
  const slash = (mid) => mid();
  let last = performance.now(),
    labT = 0;
  function loop(now) {
    pace(now - last);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    tNow = still ? 0 : now;
    const was = ys,
      gap = scrollY - ys;
    ys = still || Math.abs(gap) < 0.3 ? scrollY : ys + gap * (1 - Math.exp(-dt * 11));
    sv = mix(sv, cl((ys - was) * (0.01667 / dt), -90, 90), 0.5);
    if (Math.abs(sv) < 0.02) sv = 0;
    M.dx = mix(M.dx, M.x - (M.lx ?? M.x), 0.6);
    M.lx = M.x;
    const e = 1 - Math.exp(-dt * 4.5);
    M.px = mix(M.px, still ? 0 : (M.x / W - 0.5) * 2, e);
    M.py = mix(M.py, still ? 0 : (M.y / H - 0.5) * 2, e);
    const open = !$('#det').hidden;
    h.clearRect(0, 0, W, H);
    if (!open) {
      const st = scene(dt);
      drawWorld(st, dt);
      g.clearRect(0, 0, W, H);
      /* the sky moves slowly, so every other frame is enough */
      if (fx._re) skyN = fx._re = false;
      skyN = !skyN;
      if (skyN || Math.abs(sv) > 12) drawSky(skyN ? dt * 2 : 0, st);
      /* creatures stay in their own world while the next one cuts in */
      const half = (f, top) => {
        if (st.edge === null || st.edge === undefined) return f();
        const y = top ? -H : H * 2;
        g.save();
        g.beginPath();
        g.moveTo(0, y);
        for (let i = 0; i <= 28; i++) g.lineTo((i / 28) * W, waveY(i / 28, st.edge) * H);
        g.lineTo(W, y);
        g.clip();
        f();
        g.restore();
      };
      if (vis('road')) walkWay();
      faint(st.wall, () => drawLife(dt, 'road'));
      wx.globalAlpha = 1;
      wx.globalCompositeOperation = 'source-over';
      drawWind(dt, st);
      drawFire(dt, st);
      drawTitle(dt, st);
      faint(st.hw * (1 - st.cave), () => drawFog(dt, 'end'));
      if (st.fern > 0.01) drawStalks(g, H + 10 + (1 - st.fern) * 190, dt, '#2A2584', '#4A41B4', small() ? 0.7 : 1, H * 0.72, -1);
      drawPuffs(dt, st);
      drawFly(g, dt, st.out);
      drawShiba(dt, st);
      if (st.inHole) coverPage(st);
      if (st.fern > 0.01) drawStalks(g, H + 14 + (1 - st.fern) * 190, dt, '#1E1A66', '#2E2788', small() ? 0.7 : 0.9, H * 0.72, 1);
      faint(st.hw, () => drawMotes(dt, 'hero'));
      const z = st.who && !(boxOpen && small()) ? 5 : 2;
      if (fx._z !== z) {
        fx._z = z;
        fx.style.zIndex = z;
      }
      if (rEndTop() < H * 1.1) drawEnd(dt);
      $('#bar').style.transform = `scaleX(${cl(ys / Math.max(1, off.end.t + off.end.h - H))})`;
    }
    drawHits(h, dt);
    if (warp) drawWarp(dt);
    drawMoth(dt);
    requestAnimationFrame(loop);
  }
  /* ---------- opening and closing a project ---------- */
  let back = 0,
    from = null;
  function show(i) {
    const p = P[i],
      d = $('#det'),
      q = P[(i + 1) % P.length];
    d.innerHTML = `<button type="button" class="btn back" id="bk">Back to projects</button><div class="top gut" style="background-image:url(img/${p.img}.webp)"><div><h2 tabindex="-1">${p.n}</h2><p>${p.line}</p><div class="row">${p.l.map((l, k) => `<a class="btn ${k ? '' : 'p'}" href="${l[1]}">${l[0]}</a>`).join('')}</div></div></div><div class="gut"><div class="big"><b>${p.big}</b><span>${p.bt}</span></div><div class="fx4">${['Problem', 'Decision', 'My part', 'Built with'].map((t, k) => `<div><h3>${t}</h3><p>${p.f[k]}</p></div>`).join('')}</div><div class="gal">${p.g.map((s) => `<img src="img/${s}.webp" alt="${p.n}">`).join('')}</div><div class="nxt"><button type="button" class="btn" id="b2">Back to projects</button><button type="button" class="btn p" id="nx">Next: ${q.n}</button></div></div>`;
    d.hidden = false;
    d.scrollTop = 0;
    $('.nav').hidden = true;
    document.body.style.overflow = 'hidden';
    $('#bk').onclick = $('#b2').onclick = () => {
      location.hash = 'arm-' + (i + 1);
    };
    $('#nx').onclick = () => {
      location.hash = q.id;
    };
    const t = $('h2', d);
    t.focus({ preventScroll: true });
  }
  function hide() {
    $('#det').hidden = true;
    $('#det').innerHTML = '';
    $('.nav').hidden = false;
    document.body.style.overflow = '';
  }
  const armY = (i) => S.arm.offsetTop + ((S.arm.offsetHeight - H) * (i + 0.5)) / P.length;
  const jump = (y, soft) => {
    scrollTo({ top: y, behavior: soft && !still ? 'smooth' : 'instant' });
    if (!soft) {
      ys = scrollY;
      sv = slow = 0;
    }
  };
  function route(first) {
    const k = location.hash.slice(1),
      i = P.findIndex((p) => p.id === k),
      m = k.match(/^arm-(\d)$/),
      open = !$('#det').hidden;
    if (i >= 0) {
      const f = () => {
        jump(armY(i));
        show(i);
      };
      first === true ? f() : slash(f, P[i].w);
    } else if (m) {
      const f = () => {
        hide();
        jump(armY(+m[1] - 1));
      };
      open ? slash(f, P[+m[1] - 1].w) : f();
    } else if (open) slash(hide, P[cur].w);
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.pj button,.sn button');
    if (b) {
      const id = P[+(b.dataset.i ?? b.dataset.p)].id;
      if (location.hash === '#' + id) route();
      else location.hash = id;
      return;
    }
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      if (warp) return;
      const t = $(a.getAttribute('href'));
      if (t) {
        const y =
          t.id === 'arm'
            ? armY(0)
            : t.id === 'part'
              ? t.offsetTop + H * 0.05
              : t.id === 'end'
                ? small()
                  ? t.offsetTop
                  : document.documentElement.scrollHeight - H
                : t.offsetTop;
        if (!still && $('#det').hidden && Math.abs(y - scrollY) > H * 1.6)
          teleport(y, () => {
            if (t.id === 'hero') {
              armed = true;
              tk = 0;
              born = performance.now();
              for (const p of word) {
                p.x = W / 2 + (Math.random() - 0.5) * W;
                p.y = H * Math.random();
                p.vx = p.vy = 0;
              }
            }
          });
        else jump(y, true);
      }
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#det').hidden) $('#bk').click();
  });
  wns.forEach((b) => (b.onclick = () => pickSkill(+b.dataset.s)));
  [...tabs, ...$$('#rack button')].forEach((b) => (b.onclick = () => jump(armY(+b.dataset.t))));
  $('#fire').onclick = castFire;
  $('#pet').onclick = petDog;
  fireSay();
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(resize, 120);
  });
  const sizeLabels = () => {};
  resize();
  sizeLabels();
  new ResizeObserver(() => {
    measure();
    layPath();
    sizeLabels();
  }).observe($('main'));
  const go = () => {
    if (born) return;
    makeTitle();
    layPath();
    plate();
    measure();
    sizeLabels();
    born = still ? 1 : performance.now();
  };
  (document.fonts
    ? Promise.all([document.fonts.load('900 80px Cinzel', 'FELIX'), document.fonts.ready])
    : Promise.resolve()
  ).then(go, go);
  setTimeout(go, 2500);
  route(true);
  requestAnimationFrame(loop);
}
