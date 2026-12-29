/* Секция buy: версия, дополнения и страна складываются в честный итог с доставкой, картинка меняется вместе с выбором.
   Заказ уходит в магазин так же, как с нынешней страницы заказа: форма POST с товаром, вариантом доставки и дополнениями. */
import { SHOP, PLACES, money } from './shop.js';

const places = PLACES.flatMap(group => group.places.map(place => ({ ...place, region: group.region })));

export const initBuy = () => {
  const form = document.querySelector('.buy__form');
  const region = document.querySelector('.region select');
  if (!form || !region) return;
  const { place: select, version } = form.elements;
  const view = document.querySelector('.buy__view');
  const note = form.querySelector('[data-delivery]');

  PLACES.forEach(group => {
    const list = document.createElement('optgroup');
    list.label = group.label;
    group.places.forEach(place => list.append(new Option(place.name, place.name)));
    select.append(list);
  });

  const state = () => {
    const place = places.find(p => p.name === select.value);
    const extras = Array.from(form.querySelectorAll('[name="extra"]:checked'), el => el.value);
    return { place, extras, kind: version.value, route: place && place[version.value], shop: SHOP[region.value] };
  };

  const deliveryNote = ({ place, route }) => {
    if (!place) return 'Plus delivery to your country.';
    if (!route) return `This version does not ship to ${place.name}.`;
    const cost = route[2];
    if (cost === null) return `Delivery to ${place.name} is not included.`;
    return `Delivery to ${place.name}: ${money(region.value, cost)}, included${place.taxes ? `, with ${place.taxes}` : ''}.`;
  };

  const update = () => {
    const now = state();
    const sum = now.shop[now.kind] + now.extras.reduce((all, key) => all + now.shop[key], 0) + ((now.route && now.route[2]) || 0);
    document.querySelectorAll('[data-total]').forEach(el => { el.textContent = money(region.value, sum); });
    note.textContent = deliveryNote(now);
    select.setCustomValidity(now.place && !now.route ? note.textContent : '');
    view.dataset.view = now.kind !== 'base' && now.extras.includes('holder') ? `${now.kind}-tablet` : now.kind;
  };

  /* Страна и регион в шапке всегда согласованы: у каждого региона своя валюта и свой магазин */
  select.addEventListener('change', () => {
    const { place } = state();
    if (!place || place.region === region.value) return;
    region.value = place.region;
    region.dispatchEvent(new Event('change'));
  });
  region.addEventListener('change', () => {
    const { place } = state();
    const own = places.filter(p => p.region === region.value);
    if (!place || place.region !== region.value) select.value = own.length === 1 ? own[0].name : '';
    update();
  });
  form.addEventListener('change', update);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const { place, extras, kind, route, shop } = state();
    const fields = {
      'add-to-cart': route[0],
      'variation_id': route[1],
      'attribute_shipping-destination': (kind === 'wall' && place.wallAttr) || place.attr || place.name,
    };
    if (extras.length) fields['add-more-to-cart'] = extras.map(key => shop.ids[key]).join(',');
    const order = document.createElement('form');
    order.method = 'POST';
    order.action = shop.cart;
    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement('input');
      Object.assign(input, { type: 'hidden', name, value });
      order.append(input);
    });
    document.body.append(order);
    order.submit();
    order.remove();
  });

  /* «Choose this one» в секции fit сразу отмечает версию, к форме ведёт сама ссылка */
  document.querySelectorAll('[data-pick]').forEach(link => link.addEventListener('click', () => {
    version.value = link.dataset.pick;
    update();
  }));

  /* Кнопка в шапке ведёт к выбору, а когда страна уже выбрана – сразу кладёт в корзину */
  document.querySelector('.bar__buy a').addEventListener('click', e => {
    if (!form.checkValidity()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    form.requestSubmit();
  });

  /* Пока видна кнопка секции, такая же кнопка в шапке не нужна */
  const bar = document.querySelector('.bar');
  new IntersectionObserver(([e]) => bar.classList.toggle('is-buying', e.isIntersecting)).observe(form.querySelector('[type="submit"]'));

  if (region.value === 'uk') select.value = 'United Kingdom';
  update();
};
