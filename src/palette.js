/*
 * Sweet Home — the card editor's furniture list: which pieces each group shows, the group a room starts on, and the
 * search (by name, in the card's language or English, or by what else people call a piece). Pure, unit-tested.
 */
import { FURN_TYPES, roomWords, garageOf } from './model.js';

// [key, label, icon, pieces]. A piece can be in more than one group; "All" lists it once, in its first group.
export const PIECE_GROUPS = [
  ['furniture', 'Furniture', 'mdi:sofa-outline', ['sofa', 'bed', 'nightstand', 'table', 'chair', 'box', 'rug', 'curtain', 'blinds', 'plant', 'stairs']],
  ['kitchen', 'Kitchen & appliances', 'mdi:countertop-outline', ['block', 'fridge', 'freezer', 'oven', 'cooktop', 'hood', 'dishwasher', 'airfryer', 'coffee', 'kettle', 'box', 'table', 'chair']],
  ['bath', 'Bathroom & laundry', 'mdi:shower', ['toilet', 'sink', 'shower', 'bathtub', 'towel', 'washer', 'dryer']],
  ['devices', 'Lights & devices', 'mdi:lightbulb-outline', ['lamp', 'fan', 'ac', 'tv', 'charger', 'vacuum', 'marker', 'blinds', 'curtain']],
  ['outdoor', 'Garden & car', 'mdi:tree-outline', ['path', 'planter', 'plant', 'tree', 'hedge', 'bench', 'picnic', 'shed', 'bbq', 'pool', 'sprinkler', 'car', 'lamp', 'table', 'chair']],
];
// other words for a piece, in English, French and Arabic (its own name in the card's language is always searched)
const WORDS = {
  sofa: 'couch settee divan canape كنبه صوفا', bed: 'lit سرير', nightstand: 'nightstand drawers chevet كومودينو', table: 'desk dining bureau مكتب طاوله', chair: 'seat stool armchair كرسي', box: 'cupboard wardrobe closet dresser shelf bookcase armoire placard etagere خزانه دولاب', rug: 'carpet mat tapis سجاد',
  curtain: 'drapes rideau ستاره', blinds: 'shades shutter store volet ستاره', plant: 'flower pot palm fern plante نبته', stairs: 'steps staircase escalier درج سلم',
  block: 'worktop countertop island kitchen counter plan de travail كاونتر رخام', fridge: 'fridge refrigerator frigo براد ثلاجه', freezer: 'deep freeze chest congelateur فريزر مجمد', oven: 'oven range stove cooker microwave four cuisiniere فرن طباخ', cooktop: 'hob stove induction gas burner plaque طباخ غاز', hood: 'extractor fan range hood vent hotte شفاط',
  dishwasher: 'dish washer lave-vaisselle جلايه', airfryer: 'airfryer fryer friteuse قلايه', coffee: 'coffee maker espresso machine nespresso cafe cafetiere قهوه اسبريسو', kettle: 'water boiler bouilloire غلايه',
  toilet: 'wc loo مرحاض', sink: 'basin vanity mirror washbasin lavabo miroir مغسله مرايه', shower: 'douche دش', bathtub: 'bath tub jacuzzi baignoire بانيو', towel: 'towel rail radiator heater', washer: 'washer laundry machine lave-linge غساله', dryer: 'tumble dryer laundry seche-linge نشافه مجفف',
  lamp: 'light floor lamp lampe ضوء', fan: 'ceiling fan ventilateur مروحه', ac: 'air conditioner conditioning climate split climatiseur clim مكيف', tv: 'television screen monitor tele تلفزيون شاشه', charger: 'phone charger pad شاحن', vacuum: 'robot vacuum hoover aspirateur مكنسه', marker: 'sensor plug speaker router other custom capteur prise حساس قابس',
  path: 'patio paving terrace gravel deck ممر', planter: 'flower bed planter bac حوض', tree: 'arbre شجره', hedge: 'bush haie', bench: 'seat banc مقعد', picnic: 'pique-nique', shed: 'garden house hut abri', bbq: 'barbecue grill kamado شواء', pool: 'swimming piscine مسبح', sprinkler: 'irrigation arroseur مرش ري', car: 'vehicle garage ev voiture سياره',
};
// lower case, no accents, one form of each Arabic letter: spelling variants match
const fold = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘`]/g, "'");
const seen = lists => [...new Set(lists.flat())];
export const ALL_PIECES = seen(PIECE_GROUPS.map(g => g[3]));
export const groupPieces = key => PIECE_GROUPS.find(g => g[0] === key)?.[3] || ALL_PIECES;
// every group with the pieces no group before it had
export function groupsOnce() { const had = new Set(); return PIECE_GROUPS.map(([k, n, i, list]) => [k, n, i, list.filter(p => !had.has(p) && had.add(p))]); }

// the group a room starts on: outdoors and garages, kitchens, bathrooms and laundries have their own
export function groupFor(rc, name) {
  const n = roomWords(name || rc?.name || rc?.area || '');
  if (rc?.outdoor || garageOf(rc) || /garden|yard|patio|terrace|balcony|outdoor|garage|parking|carport|driveway/.test(n)) return 'outdoor';
  return /kitchen/.test(n) ? 'kitchen' : /bath|toilet|wc|shower|laundry|utility/.test(n) ? 'bath' : 'furniture';
}
// the pieces a search finds, best first: the name starts with it, a word of the name does, one of its other words does,
// it is somewhere in the name. Several words must all match.
export function findPieces(q, t = x => x) {
  const want = fold(q).split(/\s+/).filter(Boolean); if (!want.length) return [];
  const rank = k => {
    const en = FURN_TYPES[k][0], names = [fold(t(en)), fold(en)], words = names.flatMap(n => n.split(/[^\p{L}\p{N}]+/u)), more = fold(WORDS[k]).split(/\s+/);
    const one = w => (names.some(n => n.startsWith(w)) ? 0 : words.some(x => x.startsWith(w)) ? 1 : more.some(x => x.startsWith(w)) ? 2 : names.some(n => n.includes(w)) ? 3 : 9);
    return Math.max(...want.map(one));
  };
  return ALL_PIECES.map((k, i) => [k, rank(k), i]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
}
