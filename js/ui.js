/* Интерфейс без анимаций: регион и цены, полоса с ценой, выбор хода, покупка (buy.js). Работает и в ?static, и при prefers-reduced-motion. */

import { SHOP, PLACES, money } from './shop.js';
import { initBuy } from './buy.js';

/* Регион меняет цены везде сразу. Значения – js/shop.js */
const initRegion = () => {
  const select = document.querySelector('.region select');
  if (!select) return;
  /* Размеры: в разметке сантиметры, в data-in – дюймы для США */
  document.querySelectorAll('[data-in]').forEach(el => { el.dataset.cm = el.textContent; });
  /* Доставка «от»: самая низкая цена комплекта с базой в регионе */
  document.querySelectorAll('[data-from]').forEach(el => {
    const region = el.dataset.from;
    const costs = PLACES.filter(g => g.region === region).flatMap(g => g.places).filter(p => p.kit && p.kit[2] !== null).map(p => p.kit[2]);
    el.textContent = money(region, Math.min(...costs));
  });
  const apply = () => {
    const region = select.value;
    document.querySelectorAll('[data-price]').forEach(el => { el.textContent = money(region, SHOP[region][el.dataset.price]); });
    document.querySelectorAll('[data-in]').forEach(el => { el.textContent = region === 'us' ? el.dataset.in : el.dataset.cm; });
    document.querySelectorAll('[data-only]').forEach(el => { el.hidden = el.dataset.only !== region; });
  };
  select.addEventListener('change', apply);
  apply(); // браузер помнит выбор после перезагрузки
};

/* После первого экрана шапка становится полосой с ценой и кнопкой. jump – секция из ?static&to= */
const initBar = (jump) => {
  const bar = document.querySelector('.bar');
  if (!bar) return;
  const set = () => bar.classList.toggle('is-past', jump ? jump.id !== 'hero' : window.scrollY > window.innerHeight * 0.86);
  window.addEventListener('scroll', set, { passive: true });
  set();
};

const initStroke = () => {
  const section = document.querySelector('[data-stroke]');
  if (!section) return;
  const buttons = section.querySelectorAll('.stroke__switch button');
  buttons.forEach(button => button.addEventListener('click', () => {
    section.dataset.stroke = button.value;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
};

export const initUi = (jump) => { initRegion(); initBar(jump); initStroke(); initBuy(); };
