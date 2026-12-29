/* Реестр приёмов data-reveal. Каждый приём описан в docs/motion.md до того, как появился здесь.
   Порядок в элементе: подготовить начальное состояние → пометить is-ready (снять visibility: hidden) → твин по ScrollTrigger.
   Переопределения из разметки: data-reveal-delay="0.2", data-reveal-stagger="0.05",
   data-reveal-on="load" – сразу при загрузке, не дожидаясь прокрутки (только первый экран). */
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const num = (el, key, fallback) => (el.dataset[key] !== undefined ? parseFloat(el.dataset[key]) : fallback);
const ready = el => el.classList.add('is-ready');
const trigger = (el, once = true) => (el.dataset.revealOn === 'load' ? undefined : { trigger: el, start: 'top 85%', once });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const inOut = t => t * t * (3 - 2 * t);
const yPx = () => parseFloat(css('--reveal-y')) || 24;

/* Снег на холсте для приёма evening. Хлопья разной формы и смазаны по ходу падения, как на снимке с выдержкой.
   Дальние – мелкая густая пыль, ближние – редкие, вне фокуса. Порывы ветра идут волной слева направо.
   Хлопья светлеют в луче из окна (lamp.on 0…1), на тёмной стене почти не видны. Вне экрана холст стоит */
const snowfall = (el) => {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'close__snow' });
  canvas.setAttribute('aria-hidden', 'true'); el.append(canvas);
  const ctx = canvas.getContext('2d'), lamp = { on: 0 }, dpr = Math.min(devicePixelRatio || 1, 2), rnd = gsap.utils.random;
  const SIZE = 96, HALF = SIZE / 2;
  const flakeSprite = (rgb, blur) => { // комок из нескольких пятен: круглых снежинок не бывает
    const c = document.createElement('canvas'); c.width = c.height = SIZE;
    const x = c.getContext('2d');
    for (let k = 0; k < 7; k++) {
      const turn = rnd(0, 6.28), off = k ? rnd(4, 15) : 0, px = HALF + Math.cos(turn) * off, py = HALF + Math.sin(turn) * off, r = rnd(12, 24) + blur * 10;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgb(${rgb} / ${0.62 - blur * 0.34})`); g.addColorStop(0.5, `rgb(${rgb} / ${0.3 - blur * 0.12})`); g.addColorStop(1, `rgb(${rgb} / 0)`);
      x.fillStyle = g; x.fillRect(0, 0, SIZE, SIZE);
    }
    return c;
  };
  const kinds = Array.from({ length: 6 }, (_, k) => ({ cold: flakeSprite('206 216 240', k > 3 ? 1 : 0), warm: flakeSprite('255 226 190', k > 3 ? 1 : 0) }));
  let W = 0, H = 0, lampX = 0, flakes = [], time = 0;
  const flake = (y) => {
    const near = Math.pow(Math.random(), 4.5); // почти все дальние
    return { x: Math.random(), y, near, r: 1 + near * 9 + rnd(0, 0.9), fall: (46 + near * 210) * rnd(0.85, 1.15), sway: rnd(3, 12) * (0.4 + near), beat: rnd(0.5, 1.7), at: rnd(0, 6.28),
      a: (near > 0.35 ? 0.42 : rnd(0.45, 1)), kind: kinds[near > 0.35 ? gsap.utils.random([4, 5]) : gsap.utils.random([0, 1, 2, 3])] };
  };
  const fit = () => {
    W = el.clientWidth; H = el.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr;
    /* Середина окна на экране: в широком кадре окно стоит на 68 % ширины фото, в высоком – по центру */
    const photo = el.querySelector('.close__lit'), wide = !matchMedia('(max-width: 1100px), (max-aspect-ratio: 7/5)').matches;
    const photoW = Math.max(W, H * 16 / 9);
    lampX = wide ? (W - photoW) * parseFloat(getComputedStyle(photo).objectPosition) / 100 + photoW * 0.68 : W / 2;
    flakes = Array.from({ length: Math.round(clamp(W * H / 1500, 240, 1000)) }, () => flake(rnd(0, H))).sort((a, b) => a.near - b.near);
  };
  const draw = (_, ms) => {
    const dt = Math.min(ms, 50) / 1000; time += dt;
    const glow = Math.min(W, H) * 0.6;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    flakes.forEach(f => {
      const ground = H * (0.86 + f.near * 0.9); // дальние ложатся у стены, ближние улетают за край кадра
      const depth = 0.45 + f.near * 1.5;
      const vx = (15 + 24 * Math.sin(time * 0.37 - f.x * 2.4) + 11 * Math.sin(time * 0.93 + f.at)) * depth + Math.cos(time * f.beat + f.at) * f.sway;
      f.y += f.fall * dt; f.x += vx * dt / W;
      if (f.y > Math.min(ground, H + 30)) { f.y = -30; f.x = Math.random(); }
      f.x = (f.x + 1) % 1;
      const x = f.x * W * 1.06 - W * 0.03;
      const lit = lamp.on * clamp(1.3 - Math.hypot(x - lampX, (f.y - H * 0.58) * 0.85) / glow);
      const a = f.a * clamp((ground - f.y) / 30) * (0.5 + 0.5 * lit), stretch = 1 + f.fall / 230, tilt = -Math.atan2(vx, f.fall);
      const cos = Math.cos(tilt) * dpr, sin = Math.sin(tilt) * dpr, w = f.r * 1.7, h = w * stretch;
      ctx.setTransform(cos, sin, -sin, cos, x * dpr, f.y * dpr);
      if (lit < 1) { ctx.globalAlpha = a * (1 - lit); ctx.drawImage(f.kind.cold, -w, -h, w * 2, h * 2); }
      if (lit > 0) { ctx.globalAlpha = a * lit; ctx.drawImage(f.kind.warm, -w, -h, w * 2, h * 2); }
    });
  };
  new ResizeObserver(fit).observe(el); fit();
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: self => gsap.ticker[self.isActive ? 'add' : 'remove'](draw) });
  return lamp;
};

export const PRESETS = {
  'fade': (el) => {
    gsap.set(el, { autoAlpha: 0, y: yPx() }); ready(el);
    gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'lines': (el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' }); ready(el);
    gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: num(el, 'revealStagger', 0.08), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el), onComplete: () => split.revert() });
  },
  'chars': (el) => {
    const split = SplitText.create(el, { type: 'lines,chars', mask: 'lines', linesClass: 'line' }); ready(el);
    gsap.from(split.chars, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: num(el, 'revealStagger', 0.025), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el), onComplete: () => split.revert() });
  },
  'clip': (el) => {
    gsap.set(el, { clipPath: 'inset(100% 0 0 0)' }); ready(el);
    gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: css('--ease-sharp') || 'power4.inOut', delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'card': (el) => {
    const kids = Array.from(el.children);
    gsap.set(el, { autoAlpha: 0, y: yPx() * 2, scale: 0.98 }); gsap.set(kids, { autoAlpha: 0, y: yPx() * 0.6 }); ready(el);
    const tl = gsap.timeline({ scrollTrigger: trigger(el), delay: num(el, 'revealDelay', 0) });
    tl.to(el, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' })
      .to(kids, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: num(el, 'revealStagger', 0.1) }, '-=0.5');
  },
  'stagger': (el) => {
    const kids = Array.from(el.children);
    gsap.set(kids, { autoAlpha: 0, y: yPx() }); ready(el);
    gsap.to(kids, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: num(el, 'revealStagger', 0.08), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'scrub': (el) => {
    /* Прогресс прокрутки элемента через экран → CSS-переменная --p (0…1). Что с ней делать, решает правило секции */
    ready(el);
    gsap.fromTo(el, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 } });
  },
  'phases': (el) => {
    /* Список фаз идёт за видео секции: у текущей фазы is-on и --fill 0…1. Время фаз – data-cut="от до" */
    const film = el.closest('section').querySelector('video');
    const steps = Array.from(el.children).map(li => ({ li, cut: li.dataset.cut.split(' ').map(Number) }));
    const turn = steps[steps.length - 1].cut[1];
    const tick = () => {
      if (!film.duration) return;
      const t = film.currentTime >= turn ? film.currentTime - film.duration : film.currentTime;
      steps.forEach(({ li, cut: [a, b] }) => {
        const on = t >= a && t < b;
        li.classList.toggle('is-on', on); li.style.setProperty('--fill', on ? clamp((t - a) / (b - a)) : 0);
      });
    };
    ready(el);
    ScrollTrigger.create({ trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', onToggle: self => gsap.ticker[self.isActive ? 'add' : 'remove'](tick) });
  },
  'season': (el) => {
    /* Секция приходит зимней и заполняет экран. Чуть прокрутил дальше – за окном наступает лето (is-on, смену рисует CSS),
       следом строками выезжает заголовок. Ушёл наверх – снова зима, смену можно увидеть ещё раз. Без закрепления */
    const title = el.querySelector('h2');
    let rise;
    gsap.set(title, { autoAlpha: 0 }); ready(el);
    ScrollTrigger.create({ trigger: el, start: 'top 5%', onEnter: () => {
      if (el.classList.contains('is-on')) return;
      el.classList.add('is-on');
      const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line' });
      gsap.set(title, { autoAlpha: 1 });
      rise = gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: num(el, 'revealStagger', 0.08), delay: num(el, 'revealDelay', 0.45), onComplete: () => split.revert() });
    } });
    ScrollTrigger.create({ trigger: el, start: 'top 75%', onLeaveBack: () => {
      rise?.progress(1); el.classList.remove('is-on'); gsap.set(title, { autoAlpha: 0 });
    } });
  },
  'evening': (el) => {
    /* В доме загорается свет, слева от окна выезжают слова, следом цена и кнопка. Всё время, пока секция на экране, идёт снег */
    const words = Array.from(el.querySelectorAll('h2 span')), offer = el.querySelector('.close__offer');
    const lamp = snowfall(el);
    gsap.set([...words, offer], { autoAlpha: 0 }); ready(el);
    ScrollTrigger.create({ trigger: el, start: 'top 40%', once: true, onEnter: () => {
      el.classList.add('is-on');
      gsap.to(lamp, { on: 1, duration: parseFloat(css('--dur-lamp')) / 1000 });
      words.forEach((word, i) => {
        const split = SplitText.create(word, { type: 'lines', mask: 'lines', linesClass: 'line' });
        gsap.set(word, { autoAlpha: 1 });
        gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', delay: 0.5 + i * 0.18, onComplete: () => split.revert() });
      });
      gsap.to(offer, { autoAlpha: 1, duration: 0.8, ease: 'power3.out', delay: 1.1 });
    } });
  },
  'through': (el) => {
    /* «Сквозь планшет»: на планшете с первого кадра идёт видео гонки. Камера едет к нему, видео растёт на весь экран
       и, не прерываясь, встаёт на своё место справа. Вне экрана видео на паузе.
       Единственная закреплённая сцена сайта. Доли – от фото tablet-scene.jpg: экран планшета и крупный слой вокруг него.
       Меняется фото – доли пересчитать (скрипт planshet-16x9.py печатает их строкой TAB) */
    const PHOTO = { w: 2200, h: 1238, x: 0.4, y: 0.5 }; // x, y = object-position
    const TAB = { x: 0.374773, y: 0.37697, w: 0.126136 }, NEAR = { x: 640 / 2200, y: 362 / 1237.5, w: 650 / 2200, k: 4 };
    const q = s => el.querySelector(s);
    const stage = q('.ergverse__stage'), photo = q('.scene__photo'), near = q('.scene__near'), cable = q('.scene__cable');
    const screen = q('.race__screen'), title = q('.scene h2'), items = Array.from(q('.race__text').children);
    const ratio = screen.getAttribute('height') / screen.getAttribute('width');
    let T, N, C, Q; // планшет на фото, крупный слой, экран во весь кадр, место экрана в сетке
    const measure = () => {
      photo.style.transform = screen.style.transform = 'none';
      const W = stage.clientWidth, H = stage.clientHeight, s = Math.max(W / PHOTO.w, H / PHOTO.h);
      const iw = PHOTO.w * s, ih = PHOTO.h * s, ox = (W - iw) * PHOTO.x, oy = (H - ih) * PHOTO.y;
      T = { x: ox + iw * TAB.x, y: oy + ih * TAB.y, w: iw * TAB.w };
      N = { x: ox + iw * NEAR.x, y: oy + ih * NEAR.y }; near.style.width = `${iw * NEAR.w * NEAR.k}px`;
      const bar = parseFloat(css('--h-btn-s')) + 2 * parseFloat(css('--space-8')); // высота полосы is-past: цифры гонки стоят под ней, а не за ней
      const cw = Math.max(W, (H - bar) / ratio); C = { x: (W - cw) / 2, y: bar, w: cw };
      const a = stage.getBoundingClientRect(), b = screen.getBoundingClientRect(); Q = { x: b.left - a.left, y: b.top - a.top, w: b.width };
    };
    const draw = p => {
      const a = inOut(clamp((p - 0.05) / 0.4)), b = inOut(clamp((p - 0.6) / 0.17)); // наезд, гонка на весь экран, затем встаёт на место
      const w = T.w * Math.pow(C.w / T.w, a), u = (w - T.w) / (C.w - T.w);
      const R = { x: mix(mix(T.x, C.x, u), Q.x, b), y: mix(mix(T.y, C.y, u), Q.y, b), w: mix(w, Q.w, b) };
      const s = R.w / T.w, close = clamp((a - 0.08) / 0.3);
      photo.style.transform = cable.style.transform = `translate(${R.x - T.x * s}px,${R.y - T.y * s}px) scale(${s})`;
      near.style.transform = `translate(${R.x + (N.x - T.x) * s}px,${R.y + (N.y - T.y) * s}px) scale(${s / NEAR.k})`;
      near.style.opacity = close; cable.style.opacity = 1 - close; // трос тает, когда камера его проходит
      photo.style.visibility = near.style.visibility = b > 0 ? 'hidden' : 'inherit';
      screen.style.transform = `translate(${R.x - Q.x}px,${R.y - Q.y}px) scale(${R.w / Q.w})`;
      screen.style.borderRadius = `calc(var(--radius-m) * ${1 - u * (1 - b)})`; // на весь экран – без скруглений
      const gone = clamp((p - 0.05) / 0.12);
      title.style.opacity = 1 - gone; title.style.transform = `translateY(${-60 * gone}px)`;
      stage.style.setProperty('--shade', 1 - clamp((p - 0.05) / 0.2));
      items.forEach((n, i) => { const k = inOut(clamp((p - 0.72 - i * 0.03) / 0.09)); n.style.opacity = k; n.style.transform = `translateX(${(1 - k) * -40}px)`; n.style.visibility = k ? 'inherit' : 'hidden'; });
    };
    ready(el);
    measure(); // до create: если страница открыта сразу ниже сцены (#buy), onUpdate срабатывает ещё при создании
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: self => draw(self.progress), onRefresh: self => { measure(); draw(self.progress); } });
    draw(st.progress);
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: self => (self.isActive ? screen.play().catch(() => {}) : screen.pause()) });
  },
};

export const initMotion = () => {
  gsap.config({ nullTargetWarn: false });
  document.querySelectorAll('[data-reveal]').forEach(el => {
    const name = el.dataset.reveal;
    const fn = PRESETS[name];
    if (!fn) { console.warn(`motion: приёма "${name}" нет в реестре (docs/motion.md)`); ready(el); return; }
    fn(el);
  });
  ScrollTrigger.refresh();
};
