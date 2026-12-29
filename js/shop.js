/* Магазин: цены, доставка и номера товаров. Снято со страницы заказа skifastergo.com 23.12.2026, перед публикацией сверить.
   Место доставки: kit (с базой), wall (на стену), base (только база) = [товар, вариант, цена доставки].
   null – магазин не показывает цену доставки. attr – как это место называется в магазине, если имя отличается. taxes – что магазин обещает включить в доставку. */
export const SHOP = {
  eu: { sign: '€', kit: 1015, wall: 750, base: 265, holder: 80, pulse: 80, ids: { holder: 2991, pulse: 2149 }, cart: 'https://kayakpro.com/eu_shop/cart/' },
  uk: { sign: '£', kit: 819, wall: 639, base: 180, holder: 67, pulse: 70, ids: { holder: 2782, pulse: 2784 }, cart: 'https://kayakpro.com/uk_shop/cart/' },
  us: { sign: '$', kit: 860, wall: 685, base: 205, holder: 80, pulse: 80, ids: { holder: 2690, pulse: 2668 }, cart: 'https://kayakpro.com/store/cart/' },
};

export const money = (region, sum) => SHOP[region].sign + sum.toLocaleString('en-US');

export const PLACES = [
  { region: 'eu', label: 'Europe', places: [
    { name: 'Austria', kit: [240, 244, 200], wall: [1912, 3065, 170], base: [3021, 3056, 100] },
    { name: 'Denmark', kit: [240, 3043, 200], wall: [1912, 3064, 170], base: [3021, 3055, 100] },
    { name: 'Estonia', kit: [240, 3042, 200], wall: [1912, 3063, 170], base: [3021, 3029, 100] },
    { name: 'Finland', kit: [240, 3041, 235], wall: [1912, 3062, 170], base: [3021, 3053, 100] },
    { name: 'France', kit: [240, 3040, 200], wall: [1912, 3061, 170], base: [3021, 3052, 100] },
    { name: 'Germany', kit: [240, 3038, 200], wall: [1912, 3060, 170], base: [3021, 3051, 100] },
    { name: 'Iceland', kit: [240, 3036, 350], wall: [1912, 3059, 170], base: [3021, 3050, 100] },
    { name: 'Italy', kit: [240, 3035, 200], wall: [1912, 3058, 170], base: [3021, 3027, 100] },
    { name: 'Latvia', kit: [240, 3034, 235], wall: [1912, 1918, 170], base: [3021, 3024, 100] },
    { name: 'Lithuania', kit: [240, 3033, 200], wall: [1912, 3028, 170], base: [3021, 3025, 100] },
    { name: 'Netherlands', attr: 'Netherland', kit: [240, 3032, 200], wall: [1912, 1915, 170], base: [3021, 3026, 100] },
    { name: 'Norway', kit: [240, 241, 280], wall: [1912, 1916, 170], base: [3021, 3023, 100] },
    { name: 'Poland', kit: [240, 242, 200], wall: [1912, 1917, 170] },
    { name: 'Slovakia', kit: [240, 243, 200], wall: [1912, 1914, 170] },
    { name: 'Sweden', kit: [240, 748, 200], wall: [1912, 1913, 170], base: [3021, 3022, 100] },
    { name: 'Switzerland', kit: [240, 750, 280], wall: [1912, 3066, 170], base: [3021, 3057, 100] },
  ] },
  { region: 'uk', label: 'United Kingdom', places: [
    { name: 'United Kingdom', attr: 'UK Standard', kit: [3261, 3262, 90], wall: [3256, 3258, 60], base: [3263, 3264, 40] },
  ] },
  { region: 'us', label: 'United States', places: [
    { name: 'US mainland', attr: 'US Mainland', kit: [2370, 2472, 110], wall: [2353, 2354, 80], base: [2386, 2387, 50] },
    { name: 'Hawaii', attr: 'Hawaii (Honolulu)', kit: [2370, 2371, 110], wall: [2353, 2355, 280], base: [2386, 2388, 160] },
    { name: 'Alaska', kit: [2370, 2372, 430], wall: [2353, 2356, 290], base: [2386, 2389, 600] },
  ] },
  { region: 'us', label: 'Canada', places: [
    { name: 'Alberta', taxes: 'taxes and customs clearance', kit: [2370, 2381, 600], wall: [2353, 2365, 600], base: [2386, 2398, 600] },
    { name: 'British Columbia', taxes: 'taxes and customs clearance', kit: [2370, 2378, 600], wall: [2353, 2362, 600], base: [2386, 2395, 600] },
    { name: 'Manitoba', taxes: 'taxes and customs clearance', kit: [2370, 2377, 600], wall: [2353, 2361, 600], base: [2386, 2394, 600] },
    { name: 'New Brunswick', taxes: 'taxes and customs clearance', kit: [2370, 2376, 600], wall: [2353, 2360, 600], base: [2386, 2393, 600] },
    { name: 'Newfoundland and Labrador', taxes: 'taxes and customs clearance', kit: [2370, 2382, 600], wall: [2353, 2366, 600], base: [2386, 2399, 600] },
    { name: 'Northwest Territories', taxes: 'taxes and customs clearance', kit: [2370, 2383, 600], wall: [2353, 2367, 600], base: [2386, 2400, 600] },
    { name: 'Nova Scotia', taxes: 'taxes and customs clearance', kit: [2370, 2375, 600], wall: [2353, 2359, 600], base: [2386, 2392, 600] },
    { name: 'Nunavut', taxes: 'taxes and customs clearance', kit: [2370, 2385, 600], wall: [2353, 2369, 600], base: [2386, 2402, 600] },
    { name: 'Ontario', taxes: 'taxes and customs clearance', kit: [2370, 2373, 600], wall: [2353, 2357, 600], base: [2386, 2390, 600] },
    { name: 'Prince Edward Island', attr: 'Prince Edward Isle', taxes: 'taxes and customs clearance', kit: [2370, 2379, 600], wall: [2353, 2363, 600], base: [2386, 2396, 600] },
    { name: 'Quebec', taxes: 'taxes and customs clearance', kit: [2370, 2374, 600], wall: [2353, 2358, 600], base: [2386, 2391, 600] },
    { name: 'Saskatchewan', taxes: 'taxes and customs clearance', kit: [2370, 2380, 600], wall: [2353, 2364, 600], base: [2386, 2397, 600] },
    { name: 'Yukon', taxes: 'taxes and customs clearance', kit: [2370, 2384, 600], wall: [2353, 2368, 600], base: [2386, 2401, 600] },
  ] },
  { region: 'us', label: 'Rest of the world', places: [
    { name: 'Argentina', kit: [2489, 2490, 600], wall: [2451, 2464, 600], base: [2477, 2478, 600] },
    { name: 'Australia', attr: 'Australia - incl Taxes', wallAttr: 'Australia - includes Taxes and Duties', taxes: 'taxes', kit: [2456, 2459, 400], wall: [2448, 2449, 300], base: [2473, 2475, 210] },
    { name: 'Brazil', kit: [2489, 2493, null], wall: [2451, 2454, null], base: [2477, 2481, null] },
    { name: 'Chile', kit: [2489, 2492, null], wall: [2451, 2453, null], base: [2477, 2480, null] },
    { name: 'Colombia', kit: [2489, 2491, null], wall: [2451, 2452, null], base: [2477, 2479, null] },
    { name: 'French Polynesia', kit: [2456, 2499, 750], wall: [2448, 2500, 450], base: [2473, 2474, 340] },
    { name: 'Israel', kit: [2458, 2460, null], wall: [2467, 2468, null], base: [2484, 2485, null] },
    { name: 'Japan', kit: [2458, 2461, 280], wall: [2467, 2469, 230], base: [2484, 2486, 150] },
    { name: 'New Zealand', kit: [2456, 2457, 465], wall: [2448, 2450, 345], base: [2473, 2476, 210] },
    { name: 'South Africa', kit: [2465, 2466, 590], wall: [2494, 2495, 430], base: [2482, 2483, 240] },
    { name: 'South Korea', attr: 'Korea', kit: [2458, 2462, 280], wall: [2467, 2470, 240], base: [2484, 2487, 150] },
    { name: 'United Arab Emirates', attr: 'UAE', kit: [2458, 2463, null], wall: [2467, 2471, null], base: [2484, 2488, null] },
  ] },
];
