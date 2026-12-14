'use strict';
/* Craigslist iOS redesign - coded prototype.
   Illustrative listings only. Nothing is sent: email, chat, sign-in and flagging are simulated. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.32,.72,0,1)'; // iOS default: fast start, long soft settle (navigation, sheets)
/* Springs, sampled from a damped spring (see README, Motion). BOUNCE: damping .5, for small objects that answer a tap.
   POP: damping .68, for things that arrive (chips, bubbles). Browsers without linear() get a cubic overshoot. */
const LIN = !!window.CSS?.supports?.('animation-timing-function', 'linear(0, 1)');
const BOUNCE = LIN ? 'linear(0, 0.053, 0.185, 0.359, 0.547, 0.725, 0.879, 1, 1.085, 1.137, 1.16, 1.161, 1.145, 1.119, 1.089, 1.059, 1.032, 1.009, 0.992, 0.981, 0.975, 0.973, 0.975, 0.978, 0.983, 0.988, 0.993, 0.997, 1, 1.002, 1.004, 1.004, 1.004, 1.004, 1.003, 1.002, 1)' : 'cubic-bezier(.34,1.56,.64,1)';
const POP = LIN ? 'linear(0, 0.04, 0.139, 0.27, 0.411, 0.548, 0.674, 0.781, 0.868, 0.936, 0.985, 1.019, 1.04, 1.051, 1.054, 1.052, 1.047, 1.04, 1.032, 1.025, 1.018, 1.012, 1.007, 1.004, 1.001, 0.999, 0.998, 0.997, 0.997, 0.997, 1)' : 'cubic-bezier(.3,1.3,.6,1)';

/* ---------- Icons (SF Symbols stand-ins) ---------- */
const F = 'fill="currentColor" stroke="none"';
const ICONS = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>',
  chevU: '<path d="M6 15l6-6 6 6"/>',
  xmark: '<path d="M6 6l12 12M18 6 6 18"/>',
  xFill: `<circle cx="12" cy="12" r="9" ${F}/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" stroke="var(--bg)" stroke-width="2"/>`,
  bookmark: '<path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.5a1 1 0 0 1 1-1z"/>',
  tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.2 6.2a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  briefcase: '<rect x="3.5" y="7" width="17" height="12.5" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17"/>',
  wrench: '<path d="M15.6 4.2a4.5 4.5 0 0 0-5.4 6L4.3 16.1a2 2 0 0 0 2.8 2.8l5.9-5.9a4.5 4.5 0 0 0 6-5.4l-2.7 2.7-2.4-.6-.6-2.4z"/>',
  person2: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="16.5" cy="9" r="2.5"/><path d="M16 14c2.6 0 4.5 1.8 4.5 4.5"/>',
  bolt: '<path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z"/>',
  bubbles: '<path d="M4 4.5h10a1.5 1.5 0 0 1 1.5 1.5v5.5A1.5 1.5 0 0 1 14 13H8l-3.5 3v-3H4a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M15.5 8H20a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5h-.5v3l-3.5-3h-4.5a1.5 1.5 0 0 1-1.5-1.5v-1"/>',
  doc: '<path d="M6.5 3.5h7l4 4v12a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M13.5 3.5v4h4M9 12h6M9 15.5h6"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  list: `<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" ${F}/><circle cx="4.5" cy="12" r="1.2" ${F}/><circle cx="4.5" cy="18" r="1.2" ${F}/>`,
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  share: '<path d="M12 3.5v11M8 7l4-4 4 4"/><path d="M8.5 10H6.5a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V11a1 1 0 0 0-1-1h-2"/>',
  ellipsis: `<circle cx="6" cy="12" r="1.6" ${F}/><circle cx="12" cy="12" r="1.6" ${F}/><circle cx="18" cy="12" r="1.6" ${F}/>`,
  pinCircle: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="10" r="2.2"/><path d="M12 12.2v4.3"/>',
  location: '<path d="M20 4 4 11l7 2 2 7z"/>',
  message: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4 3.5V17H6a2 2 0 0 1-2-2z"/>',
  bubble: '<path d="M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.4C4.5 14.8 3.5 13 3.5 11c0-3.9 3.8-7 8.5-7z"/>',
  envelope: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7 12 13l8.5-6"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.6-1.4 1.8-2.2 3.2-2.2s2.6.8 3.2 2.2M14.5 10h4M14.5 13.5h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3.5 5 6v5.5c0 4.2 3 7.8 7 9 4-1.2 7-4.8 7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  photo: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4.5 4"/>',
  eyeSlash: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 4l16 16"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  safari: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  star: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4.1-3.9 5.6-.7z"/>',
  flag: '<path d="M5 21V4M5 4.5h11l-2 4 2 4H5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  arrowUpFill: `<circle cx="12" cy="12" r="10" ${F}/><path d="M12 17V7.5M8 11.5l4-4 4 4" stroke="var(--on-accent)" stroke-width="2.2"/>`,
  plusCircle: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  person: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.2c1.2-2 3.2-3 5.5-3s4.3 1 5.5 3"/>',
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n] || ''}</svg>`;

/* ---------- Data (illustrative) ---------- */
const SUBS = [['all', 'All'], ['furniture', 'Furniture'], ['bicycles', 'Bicycles'], ['electronics', 'Electronics'], ['cars', 'Cars & trucks'], ['antiques', 'Antiques'], ['appliances', 'Appliances'], ['sporting-goods', 'Sporting goods']];
const SUB_GROUPS = [
  ['Home and garden', ['Appliances', 'Farm and garden', 'Furniture', 'Garage and moving sales', 'Household items', 'Materials', 'Tools']],
  ['Vehicles and parts', ['ATVs, UTVs and snowmobiles', 'Auto parts', 'Aviation', 'Boat parts', 'Boats', 'Cars and trucks', 'Heavy equipment', 'Motorcycle parts', 'Motorcycles', 'RVs and camping', 'Trailers', 'Wheels and tires']],
  ['Electronics and media', ['Books and magazines', 'CDs, DVDs and VHS', 'Cell phones', 'Computer parts', 'Computers', 'Electronics', 'Photo and video', 'Video gaming']],
  ['Clothing and beauty', ['Beauty and health', 'Clothing and accessories', 'Jewelry']],
  ['Family, hobbies and leisure', ['Antiques', 'Arts and crafts', 'Baby and kid stuff', 'Bicycles', 'Bike parts', 'Collectibles', 'Musical instruments', 'Sporting goods', 'Tickets', 'Toys and games']],
  ['Other', ['Barter', 'Business', 'Free stuff', 'General for sale', 'Wanted']],
];
const KEY_OF = { 'Furniture': 'furniture', 'Bicycles': 'bicycles', 'Electronics': 'electronics', 'Cars and trucks': 'cars', 'Antiques': 'antiques' };
const slug = s => KEY_OF[s] || s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SUB_NAMES = Object.fromEntries(SUBS);
SUB_GROUPS.forEach(([, items]) => items.forEach(n => { if (!SUB_NAMES[slug(n)]) SUB_NAMES[slug(n)] = n; }));
const subName = k => SUB_NAMES[k] || 'All';

const CATS = [
  { key: 'forsale', name: 'For sale', icon: 'tag' }, { key: 'housing', name: 'Housing', icon: 'house' },
  { key: 'jobs', name: 'Jobs', icon: 'briefcase' }, { key: 'services', name: 'Services', icon: 'wrench' },
  { key: 'community', name: 'Community', icon: 'person2' }, { key: 'gigs', name: 'Gigs', icon: 'bolt' },
  { key: 'discussion', name: 'Discussion', icon: 'bubbles' }, { key: 'resumes', name: 'Resumes', icon: 'doc' },
];
const CONDS = ['New', 'Like new', 'Excellent', 'Good', 'Fair', 'Salvage'];
const STOPS = [5, 10, 25, 50, 100];
const SORTS = { newest: 'Newest', oldest: 'Oldest', low: 'Price: low to high', high: 'Price: high to low', near: 'Distance: nearest' };
const HIST = [8, 12, 18, 26, 34, 42, 48, 50, 46, 40, 36, 32, 28, 24, 20, 18, 15, 13, 11, 10, 9, 8, 7, 7, 6, 5, 5, 4, 4, 3];

const L = [
  { id: 'l1', title: 'Mid-century chair', price: 85, place: 'Minneapolis', h: 2, cat: 'furniture', cond: 'Excellent', seller: 'Owner', mi: 3, photos: ['chair', 'chair-side', 'chair-detail', 'chair-back'], phone: '(612) 555-0148', desc: 'Mid-century style armchair with a solid wood frame. Light wear on the arms; cushions in good shape. Smoke-free home. Pickup in Minneapolis.' },
  { id: 'l2', title: 'Trek road bike', price: 150, place: 'St. Paul', h: 3, cat: 'bicycles', cond: 'Good', seller: 'Owner', make: 'Trek', mi: 9, photos: ['bike'], desc: '56 cm aluminum frame, 18 speeds. New tubes this fall and it shifts cleanly. Pickup in St. Paul.' },
  { id: 'l3', title: 'Accent chair', price: 120, place: 'St. Paul', h: 3, cat: 'furniture', cond: 'Like new', seller: 'Owner', mi: 9, photos: ['accent-chair'], desc: 'Green velvet accent chair with wood legs. Used in a guest room; no stains.' },
  { id: 'n1', title: 'Flat-screen TV, 55 inch', price: 260, place: 'Minneapolis', h: 4, cat: 'electronics', cond: 'Excellent', seller: 'Owner', mi: 5, photos: ['tv'], desc: '55 inch 4K smart TV with remote and stand legs. Moving and it will not fit the new place. Media console not included.' },
  { id: 'l4', title: 'Office chair', price: 45, place: 'Bloomington', h: 4, cat: 'furniture', cond: 'Good', seller: 'Dealer', mi: 12, photos: ['office-chair'], phone: '(952) 555-0117', desc: 'Mesh-back task chair with adjustable arms and lumbar support. Office refresh; several available.' },
  { id: 'n2', title: 'Stand mixer', price: 140, place: 'Edina', h: 5, cat: 'appliances', cond: 'Like new', seller: 'Owner', mi: 8, photos: ['stand-mixer'], desc: 'Red tilt-head stand mixer with steel bowl, whisk, paddle and dough hook. Used a handful of times.' },
  { id: 'l5', title: 'Dining chairs, set of 4', price: 60, place: 'Minneapolis', h: 5, cat: 'furniture', cond: 'Fair', seller: 'Owner', mi: 4, photos: ['dining-chairs'], desc: 'Four solid wood spindle-back chairs. Sturdy, with some finish wear on the seats. Sold as a set.' },
  { id: 'n3', title: '2016 Subaru Outback', price: 11900, place: 'Roseville', h: 6, cat: 'cars', cond: 'Good', seller: 'Owner', make: 'Subaru', mi: 10, photos: ['outback'], phone: '(651) 555-0192', desc: 'AWD, 112,000 miles, clean title. New tires and brakes last year; winter mats included. Two owners, all records.' },
  { id: 'l6', title: 'Rocking chair', price: 70, place: 'Edina', h: 7, cat: 'furniture', cond: 'Good', seller: 'Owner', mi: 8, photos: ['rocking-chair'], desc: 'Solid wood spindle rocking chair. Sturdy and smooth; some weathering on the arms from porch use.' },
  { id: 'n4', title: 'Vintage typewriter', price: 95, place: 'St. Paul', h: 8, cat: 'antiques', cond: 'Good', seller: 'Owner', mi: 9, photos: ['typewriter'], desc: 'Mint green portable manual typewriter from the 1960s. All keys strike; new ribbon installed. Carrying case included.' },
  { id: 'l7', title: 'Folding chairs, set of 6', price: 30, place: 'Richfield', h: 9, cat: 'furniture', cond: 'Good', seller: 'Owner', mi: 7, photos: ['folding-chairs'] },
  { id: 'n5', title: 'Cross-country skis with boots', price: 80, place: 'Minneapolis', h: 10, cat: 'sporting-goods', cond: 'Good', seller: 'Owner', mi: 4, photos: ['skis'], desc: 'Classic skis, 190 cm, with poles and size 9 boots. Waxed and ready for the Loppet trails.' },
  { id: 'l8', title: 'Bluetooth speaker', price: 35, place: 'Minneapolis', h: 11, cat: 'electronics', cond: 'Like new', seller: 'Owner', mi: 2, photos: ['speaker'] },
  { id: 'n6', title: 'Walnut dining table', price: 290, place: 'Minneapolis', h: 12, cat: 'furniture', cond: 'Excellent', seller: 'Owner', mi: 3, photos: ['dining-table'], desc: 'Solid walnut table, seats six. 72 x 38 inches. Minor marks on the top, legs detach for transport.' },
  { id: 'n7', title: 'Mid-century dresser', price: 280, place: 'Golden Valley', h: 14, cat: 'furniture', cond: 'Good', seller: 'Dealer', mi: 6, photos: ['dresser'], desc: 'Teak six-drawer dresser with tapered legs. Drawers glide well; light scratches on top.' },
  { id: 'n8', title: 'Mountain bike', price: 320, place: 'Burnsville', h: 15, cat: 'bicycles', cond: 'Good', seller: 'Owner', mi: 15, photos: ['mountain-bike'], desc: 'Hardtail, size large, 29 inch wheels, hydraulic disc brakes. Tuned up in spring.' },
  { id: 'n9', title: 'Record player', price: 120, place: 'Minneapolis', h: 18, cat: 'electronics', cond: 'Like new', seller: 'Owner', mi: 2, photos: ['record-player'], desc: 'Belt-drive turntable with built-in preamp and dust cover. Records not included.' },
  { id: 'l18', title: '2012 Honda Civic', price: 6400, place: 'Blaine', h: 20, cat: 'cars', cond: 'Good', seller: 'Owner', make: 'Honda', mi: 20, photos: ['civic'], desc: 'Silver sedan, 138,000 miles, automatic. Recent oil change; small dent on the rear bumper. Clean title.' },
  { id: 'n10', title: 'Standing desk', price: 180, place: 'Minneapolis', h: 22, cat: 'furniture', cond: 'Excellent', seller: 'Owner', mi: 3, photos: ['standing-desk'], desc: 'Electric sit-stand desk, 48 x 24 inch oak top, memory presets. Disassembled for pickup on request.' },
  { id: 'l9', title: 'Leather recliner chair', price: 250, place: 'Maple Grove', h: 26, cat: 'furniture', cond: 'Good', seller: 'Dealer', mi: 18, photos: ['recliner'] },
  { id: 'l10', title: 'Kids desk chair', price: 15, place: 'Roseville', h: 30, cat: 'furniture', cond: 'Fair', seller: 'Owner', mi: 10, photos: ['kids-desk-chair'] },
  { id: 'l11', title: 'Bar stools, pair', price: 90, place: 'Minneapolis', h: 44, cat: 'furniture', cond: 'Like new', seller: 'Owner', mi: 2, photos: ['bar-stools'] },
  { id: 'l12', title: 'Gaming chair', price: 110, place: 'Eagan', h: 50, cat: 'furniture', cond: 'New', seller: 'Dealer', mi: 14, photos: ['gaming-chair'] },
  { id: 'l13', title: 'Kids bike, 20 inch', price: 40, place: 'Richfield', h: 52, cat: 'bicycles', cond: 'Good', seller: 'Owner', mi: 7, photos: ['kids-bike'] },
  { id: 'l19', title: 'Brass floor lamp', price: 75, place: 'Minneapolis', h: 60, cat: 'antiques', cond: 'Good', seller: 'Dealer', mi: 3, photos: ['floor-lamp'] },
  { id: 'l14', title: 'Patio chairs, set of 2', price: 40, place: 'St. Louis Park', h: 70, cat: 'furniture', cond: 'Fair', seller: 'Owner', mi: 6, photos: ['patio-chairs'] },
  { id: 'l15', title: 'Antique side chair', price: 180, place: 'Stillwater', h: 75, cat: 'antiques', cond: 'Good', seller: 'Owner', mi: 24, photos: ['antique-chair'] },
  { id: 'l16', title: 'Lounge chair and ottoman', price: 650, place: 'Wayzata', h: 96, cat: 'furniture', cond: 'Excellent', seller: 'Dealer', mi: 15, photos: ['lounge-chair'] },
  { id: 'l17', title: 'Hanging egg chair', price: 140, place: 'Woodbury', h: 110, cat: 'furniture', cond: 'Like new', seller: 'Owner', mi: 16, photos: ['egg-chair'] },
  { id: 'l20', title: 'Salvaged church pew', price: 200, place: 'Northfield', h: 130, cat: 'antiques', cond: 'Salvage', seller: 'Owner', mi: 40, photos: ['church-pew'] },
].map(l => ({ photos: [], make: 'Unbranded', desc: `${l.title}. ${l.cond} condition. Pickup in ${l.place}; cash at pickup.`, ...l }));

const byId = id => L.find(l => l.id === id);
const money = n => '$' + n.toLocaleString('en-US');
const ago = h => h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
const agoLong = h => h < 24 ? `${h} hour${h > 1 ? 's' : ''} ago` : `${Math.floor(h / 24)} day${h >= 48 ? 's' : ''} ago`;
const relay = l => (l.id === 'l1' ? '3f9a2c71' : [...l.id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(16).padStart(8, '0').slice(0, 8)) + '@sale.craigslist.org';
const postUrl = l => `minneapolis.craigslist.org/${l.cat === 'furniture' ? 'fuo' : 'sss'}/d/${l.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}/78123456${l.id.slice(1).padStart(2, '0')}.html`;
const nowTime = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/* ---------- State ---------- */
const load = (k, d) => { try { const v = localStorage.getItem('cl.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem('cl.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const defaults = () => ({ min: 0, max: 1000, distance: 25, cond: [], seller: 'All', hasImage: false, today: false });
const S = {
  filters: defaults(), sort: 'newest', view: 'grid', savedSeg: 'searches',
  saved: new Set(load('saved', [])), searches: load('searches2', null), recent: load('recent', ['mid-century chair', 'road bike', 'dining table']),
  emailed: new Set(), chats: {}, signedIn: false, hidden: new Set(), theme: load('theme', 'system'),
};

const stem = w => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) ? w.slice(0, -1) : w;
const words = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).map(stem);
const matches = (l, q) => { const tw = words(l.title + ' ' + subName(l.cat)); return words(q).every(w => tw.some(t => t.startsWith(w))); };

/* ---------- Return visits (Journey C) ----------
   A saved search keeps its filters and the listings the buyer has already seen.
   Anything that matches now and was not seen counts as new; opening the search shows new ones first, then marks them seen.
   A first visit starts with no saved searches. "Simulate a return visit" (Account, or ?demo=return)
   seeds three, as if the buyer saved them last week. */
const newOf = x => query(x, x.f).filter(l => !x.seen.includes(l.id));
const ssName = x => { const q = x.q || 'Everything'; return q.charAt(0).toUpperCase() + q.slice(1); };
const ssLabel = x => [x.sub !== 'all' ? subName(x.sub) : x.cat === 'forsale' ? 'For sale' : 'All categories', priceLabel(x.f)].filter(Boolean).join(' · ');
function seedSearches() {
  const mk = (q, sub, max, freshH) => { const x = { q, sub, cat: null, f: { ...defaults(), max } }; x.seen = query(x, x.f).filter(l => l.h >= freshH).map(l => l.id); return x; };
  return [mk('chair', 'all', 500, 5), mk('dining table', 'furniture', 300, 24), mk('road bike', 'bicycles', 1000, 0)];
}
let markNew = null; // ids to badge as New while a saved search renders
if (new URLSearchParams(location.search).get('demo') === 'return') {
  S.searches = seedSearches(); store('searches2', S.searches);
  history.replaceState(null, '', location.pathname);
}
if (!S.searches) { S.searches = []; store('searches2', S.searches); }

function query(p, f = S.filters) {
  let r = L.filter(l => !S.hidden.has(l.id));
  if (p.sub && p.sub !== 'all') r = r.filter(l => l.cat === p.sub);
  if (p.q) r = r.filter(l => matches(l, p.q));
  r = r.filter(l => l.price >= (f.min || 0) && (f.max >= 1000 || l.price <= f.max) && l.mi <= f.distance
    && (!f.cond.length || f.cond.includes(l.cond)) && (f.seller === 'All' || l.seller === f.seller)
    && (!f.hasImage || l.photos.length) && (!f.today || l.h < 24));
  const by = { newest: (a, b) => a.h - b.h, oldest: (a, b) => b.h - a.h, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, near: (a, b) => a.mi - b.mi }[S.sort];
  return r.sort(by);
}
function priceLabel(f) {
  const hasMax = f.max < 1000;
  if (f.min > 0 && hasMax) return `${money(f.min)} to ${money(f.max)}`;
  if (hasMax) return `Up to ${money(f.max)}`;
  if (f.min > 0) return `${money(f.min)}+`;
  return '';
}
function activeChips(f) {
  const c = [];
  const pl = priceLabel(f); if (pl) c.push({ k: 'price', label: pl });
  if (f.distance !== 25) c.push({ k: 'distance', label: `Within ${f.distance} mi` });
  if (f.cond.length) c.push({ k: 'cond', label: f.cond.join(', ') });
  if (f.seller !== 'All') c.push({ k: 'seller', label: `By ${f.seller.toLowerCase()}` });
  if (f.hasImage) c.push({ k: 'hasImage', label: 'Has image' });
  if (f.today) c.push({ k: 'today', label: 'Posted today' });
  return c;
}

/* ---------- Shared fragments ---------- */
const media = (l, cls = '') => l.photos.length ? `<img src="img/${l.photos[0]}.jpg" alt="" loading="lazy" decoding="async" class="${cls}">` : `<div class="ph">${icon('photo')}</div>`;
const thumb = l => `<span class="thumb">${media(l)}</span>`;
const saveBtn = l => { const on = S.saved.has(l.id); return `<button class="save-btn" data-action="save" data-id="${l.id}" aria-pressed="${on}" aria-label="Save ${esc(l.title)}">${icon('bookmark')}</button>`; };
function card(l) {
  return `<article class="card">
    <a href="#" class="card-link" data-action="open" data-id="${l.id}" aria-label="${esc(l.title)}, ${money(l.price)}, ${esc(l.place)}, ${agoLong(l.h)}${l.photos.length ? '' : ', no photos'}">
      <div class="card-media">${media(l)}${markNew?.has(l.id) ? '<span class="new-tag">New</span>' : ''}</div>
      <div class="card-body"><div class="card-price">${money(l.price)}</div><div class="card-title">${esc(l.title)}</div><div class="card-meta">${esc(l.place)} · ${ago(l.h)}</div></div>
    </a>${saveBtn(l)}</article>`;
}
const skeleton = () => `<div class="grid skel" aria-hidden="true">${'<div class="card"><div class="card-media"></div><div class="sk w60"></div><div class="sk w40"></div></div>'.repeat(4)}</div>`;
const empty = (ic, title, body, btns = '') => `<div class="empty">${icon(ic)}<h2>${title}</h2><p>${body}</p>${btns ? `<div class="btns">${btns}</div>` : ''}</div>`;
function ctxBar(p) {
  const cat = p.sub && p.sub !== 'all' ? subName(p.sub) : (p.cat === 'forsale' ? 'For sale' : 'All categories');
  return `<div class="ctx">
    <button data-action="location"><span class="ctx-l"><span class="cap">Location</span><span class="val">Minneapolis, MN</span></span>${icon('chevD', 'sm')}</button>
    <span class="div"></span>
    <button data-action="subSheet"><span class="ctx-l"><span class="cap">Category</span><span class="val">${esc(cat)}</span></span>${icon('chevD', 'sm')}</button>
  </div>`;
}

/* ---------- Screens ---------- */
const Screens = {
  home: { render: renderHome },
  search: { render: renderSearch, mount: mountSearch, noRedraw: true, hideTabs: true },
  results: { render: renderResults },
  listing: { render: renderListing, mount: mountListing, hideTabs: true },
  chat: { render: renderChat, mount: mountChat, hideTabs: true, noRedraw: true },
  saved: { render: renderSaved },
  messages: { render: renderMessages },
  post: { render: () => `<div class="scroll"><header class="large-head"><h1 tabindex="-1">Post</h1></header>${empty('plusCircle', 'Posting is outside this prototype', 'The redesign covers the buyer side: browsing, searching, evaluating and contacting sellers.')}</div>` },
  account: { render: renderAccount },
};

function renderHome(p, s) {
  const fresh = S.searches.map((x, k) => ({ x, k, n: newOf(x).length })).filter(e => e.n);
  const pool = L.filter(l => !S.hidden.has(l.id)).sort((a, b) => a.h - b.h), seen = new Set();
  const recent = [...pool.filter(l => !seen.has(l.cat) && seen.add(l.cat)), ...pool].filter((l, i, a) => a.indexOf(l) === i).slice(0, 8);
  s.list = recent.map(l => l.id);
  return `<div class="scroll" data-keep="home">
    <header class="home-head"><h1 class="wordmark" tabindex="-1">craigslist</h1>
      <button class="loc-pill" data-action="location" aria-label="Location, Minneapolis">${icon('pinCircle')}<span>Minneapolis</span>${icon('chevD', 'sm')}</button></header>
    <button class="search-prominent" data-action="openSearch">${icon('search')}<span>Search craigslist</span></button>
    ${fresh.length ? `<h2 class="section-title">New in your saved searches</h2>
    <div class="ss-cards" data-keep="ss">${fresh.map(({ x, k, n }) => `<button class="ss-card" data-action="openSaved" data-k="${k}"><span class="ss-top"><span class="ss-q">${esc(ssName(x))}</span><span class="new-pill">${n} new</span></span><span class="ss-meta">${esc(ssLabel(x))}</span></button>`).join('')}</div>` : ''}
    <h2 class="section-title">Browse categories</h2>
    <div class="tiles">${CATS.map(c => `<button class="tile" data-action="category" data-cat="${c.key}">${icon(c.icon)}<span>${c.name}</span></button>`).join('')}</div>
    <div class="section-head"><h2 class="section-title">Recently listed</h2><button class="link" data-action="seeAll">See all</button></div>
    <div class="grid">${recent.map(card).join('')}</div>
  </div>`;
}

function renderSearch(p) {
  const ph = p.sub && p.sub !== 'all' ? `Search ${subName(p.sub).toLowerCase()}` : p.cat === 'forsale' ? 'Search for sale' : 'Search craigslist';
  return `<header class="search-head">${ctxBar(p)}
    <form class="search-row" data-form="search" role="search">
      <label class="field">${icon('search')}<input id="q" type="search" name="q" value="${esc(p.q || '')}" placeholder="${ph}" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="${ph}">
        <button type="button" class="clear-btn" data-action="clearInput" aria-label="Clear text" ${p.q ? '' : 'hidden'}>${icon('xFill')}</button></label>
      <button type="button" class="text-btn" data-action="cancelSearch">Cancel</button>
    </form></header>
    <div class="scroll"><div id="suggest">${suggestHTML(p)}</div></div>`;
}
function suggestHTML(p) {
  const q = (p.q || '').trim();
  if (!q) {
    return `${S.recent.length ? `<div class="s-head"><h2>Recent searches</h2><button class="link" data-action="clearRecent">Clear</button></div>
      ${S.recent.map(r => `<button class="s-row" data-action="runSearch" data-q="${esc(r)}">${icon('clock')}<span class="s-text"><span class="s-main">${esc(r)}</span></span></button>`).join('')}` : ''}
      <div class="s-head"><h2>Suggested near you</h2></div>
      <button class="s-row" data-action="runSearch" data-q="accent chair" data-sub="furniture">${icon('search')}<span class="s-text"><span class="s-main">accent chair</span><span class="s-ctx">in For sale › Furniture</span></span></button>
      <button class="s-row" data-action="runSearch" data-q="road bike" data-sub="bicycles">${icon('search')}<span class="s-text"><span class="s-main">road bike</span><span class="s-ctx">in For sale › Bicycles</span></span></button>`;
  }
  const base = { ...defaults() };
  const cats = SUBS.slice(1).map(([k, n]) => ({ k, n, c: query({ q, sub: k }, base).length })).filter(x => x.c).sort((a, b) => b.c - a.c);
  const ql = q.toLowerCase();
  const titles = [...new Set(L.map(l => l.title.toLowerCase()).filter(t => t.includes(ql) && t !== ql))].slice(0, 3);
  const bold = t => { const i = t.indexOf(ql); return esc(t.slice(0, i + ql.length)) + '<b>' + esc(t.slice(i + ql.length)) + '</b>'; };
  return `<div class="s-head"><h2>Suggestions</h2></div>
    ${cats.map(c => `<button class="s-row" data-action="runSearch" data-q="${esc(q)}" data-sub="${c.k}">${icon('search')}<span class="s-text"><span class="s-main">${esc(q)}</span><span class="s-ctx">in ${c.n} · ${c.c} result${c.c === 1 ? '' : 's'}</span></span></button>`).join('')}
    ${titles.map(t => `<button class="s-row" data-action="runSearch" data-q="${esc(t)}">${icon('search')}<span class="s-text"><span class="s-main">${bold(t)}</span></span></button>`).join('')}
    <button class="s-row accent" data-action="runSearch" data-q="${esc(q)}" data-sub="all">${icon('search')}<span class="s-text"><span class="s-main">Search "${esc(q)}" in all of craigslist</span></span></button>`;
}
function mountSearch(s) {
  const inp = $('#q', s.el), clr = $('.clear-btn', s.el);
  inp.addEventListener('input', () => { s.params.q = inp.value; clr.hidden = !inp.value; $('#suggest', s.el).innerHTML = suggestHTML(s.params); });
}

function renderResults(p, s) {
  let items = query(p);
  const fresh = new Set(p.newIds || []);
  if (fresh.size) items = [...items.filter(l => fresh.has(l.id)), ...items.filter(l => !fresh.has(l.id))];
  s.list = items.map(l => l.id);
  const chips = activeChips(S.filters);
  const ph = p.sub !== 'all' ? `Search ${subName(p.sub).toLowerCase()}` : p.cat === 'forsale' ? 'Search for sale' : 'Search craigslist';
  const subs = SUBS.some(([k]) => k === p.sub) ? SUBS : [...SUBS, [p.sub, subName(p.sub)]];
  const savedSearch = S.searches.some(x => x.q === p.q && x.sub === p.sub && x.cat === p.cat);
  const n = items.length;
  let body;
  if (p.loading) body = skeleton();
  else if (!n) {
    body = empty('search', p.q ? `No results for "${esc(p.q)}"` : 'No results',
      chips.length ? 'Nothing matches these filters near Minneapolis. Try removing a filter or searching a wider area.' : 'Nothing matches near Minneapolis. Try a different word or another category.',
      chips.length ? `<button class="btn-secondary" data-action="clearFilters">Clear filters</button><button class="btn-primary small" data-action="filters">Edit filters</button>` : '');
  } else {
    markNew = fresh;
    body = `${fresh.size ? `<div class="since"><span class="new-pill">${fresh.size} new</span>Since your last visit, shown first</div>` : ''}<div class="${S.view === 'grid' ? 'grid' : 'list'}">${items.map(l => card(l)).join('')}</div>`;
    markNew = null;
  }
  return `<header class="nav-row"><button class="glass-btn" data-action="back" aria-label="Back">${icon('chevL')}</button>${ctxBar(p)}</header>
  <div class="scroll" data-keep="results">
    <div class="field"><button class="field-main" data-action="openSearch">${icon('search')}<span class="${p.q ? "" : "hint"}">${esc(p.q || ph)}</span></button>
      ${p.q ? `<button class="clear-btn" data-action="clearQuery" aria-label="Clear search">${icon('xFill')}</button>` : ''}</div>
    ${p.cat === 'forsale' ? `<div class="subrow"><div class="subtabs" role="tablist" aria-label="Subcategories" data-keep="subtabs">${subs.map(([k, nm]) => `<button role="tab" aria-selected="${p.sub === k}" data-action="sub" data-sub="${k}">${esc(nm)}</button>`).join('')}</div><span class="chip-sep" aria-hidden="true"></span><button class="sub-all" data-action="subSheet" aria-label="All subcategories">${icon('list')}</button></div>` : ''}
    <div class="chips" data-keep="chips">
      <button class="chip chip-filters${chips.length ? ' on' : ''}" data-action="filters" aria-label="Filters${chips.length ? ', ' + chips.length + ' applied' : ''}">${icon('sliders')}<span>Filters</span>${chips.length ? `<span class="badge">${chips.length}</span>` : ''}</button>
      <span class="chip-sep" aria-hidden="true"></span>
      ${chips.map(c => `<button class="chip active" data-action="rmChip" data-k="${c.k}" aria-label="Remove filter: ${esc(c.label)}">${esc(c.label)}${icon('xmark', 'sm')}</button>`).join('')}
      ${p.cat !== 'forsale' ? `<button class="chip" data-action="subSheet">${p.sub === 'all' ? 'Category' : esc(subName(p.sub))}${icon('chevD', 'sm')}</button>` : ''}
      ${chips.some(c => c.k === 'price') ? '' : `<button class="chip" data-action="filters" data-focus="f-price">Price${icon('chevD', 'sm')}</button>`}
      ${p.cat === 'forsale' && !chips.some(c => c.k === 'cond') ? `<button class="chip" data-action="filters" data-focus="f-cond">Condition${icon('chevD', 'sm')}</button>` : ''}
      <button class="chip" data-action="sort">${S.sort === 'newest' ? 'Sort' : SORTS[S.sort]}${icon('chevD', 'sm')}</button>
    </div>
    <div class="meta-row"><span class="count" role="status">${p.loading ? 'Searching…' : `${n.toLocaleString('en-US')} result${n === 1 ? '' : 's'}`}</span>
      <span class="meta-tools"><button class="save-search" data-action="saveSearch" aria-pressed="${savedSearch}">${icon('bookmark')}${savedSearch ? 'Saved' : 'Save search'}</button>
      <span class="view-toggle" role="group" aria-label="Layout"><button data-action="view" data-v="grid" aria-pressed="${S.view === 'grid'}" aria-label="Grid">${icon('grid')}</button><button data-action="view" data-v="list" aria-pressed="${S.view === 'list'}" aria-label="List">${icon('list')}</button></span></span></div>
    ${body}
  </div>`;
}

function renderListing(p, s) {
  const l = byId(p.id); const list = p.list || []; const i = list.indexOf(l.id);
  const n = l.photos.length;
  const reply = S.emailed.has(l.id)
    ? `<button class="btn-primary tonal" data-action="reply">${icon('check')}Emailed</button>`
    : `<button class="btn-primary" data-action="reply">Reply</button>`;
  return `<div class="scroll-edge" aria-hidden="true"></div>
  <div class="scroll listing-scroll" data-keep="listing">
    <div class="gallery">${n ? `<div class="gallery-track" data-gallery aria-label="Photos">${l.photos.map((ph, k) => `<button class="gallery-slide" data-action="viewer" data-i="${k}" aria-label="Photo ${k + 1} of ${n}. Open full screen"><img src="img/${ph}.jpg" alt="" ${k ? 'loading="lazy"' : ''}></button>`).join('')}</div>
      <span class="count-pill" aria-hidden="true">1 / ${n}</span>${n > 1 ? `<button class="gal-nav prev" data-action="photo" data-dir="-1" aria-label="Previous photo">${icon('chevL')}</button><button class="gal-nav next" data-action="photo" data-dir="1" aria-label="Next photo">${icon('chevR')}</button>` : ''}`
      : `<div class="gallery-empty">${icon('photo')}<span>No photos</span></div>`}</div>
    <div class="summary"><h1 tabindex="-1">${esc(l.title)}</h1><div class="price">${money(l.price)}</div>
      <div class="meta">${icon('pinCircle')}<span>${esc(l.place)} · ${ago(l.h)}</span></div>
      <div class="meta">${esc(subName(l.cat))} · by ${l.seller.toLowerCase()}</div></div>
    <section class="l-sec"><h2>Details</h2><dl class="group">
      <div class="drow"><dt>Condition</dt><dd>${l.cond}</dd></div>
      <div class="drow"><dt>Make / manufacturer</dt><dd>${esc(l.make)}</dd></div>
      <div class="drow"><dt>Category</dt><dd>${esc(subName(l.cat))}</dd></div>
      <div class="drow"><dt>Sold by</dt><dd>${l.seller}</dd></div></dl></section>
    <section class="l-sec"><h2>Description</h2><p>${esc(l.desc)}</p></section>
    <section class="l-sec"><h2>Location</h2>
      <div class="map"><img src="img/map.jpg" alt="Map of the approximate area in ${esc(l.place)}" loading="lazy"><span class="area" aria-hidden="true"></span><button class="glass-btn" data-action="toast" data-msg="Centered on the approximate area" aria-label="Recenter map">${icon('location')}</button></div>
      <div class="map-foot"><span>Approximate area · ${esc(l.place)}</span><button class="link" data-action="maps">Open in Maps</button></div></section>
    <p class="post-meta">Posted ${agoLong(l.h)} · Post ID 78123456${l.id.slice(1).padStart(2, '0')}</p>
  </div>
  <div class="listing-toolbar">
    <button class="glass-btn" data-action="back" aria-label="Back">${icon('chevL')}</button>
    ${list.length > 1 ? `<div class="glass-group mid"><button data-action="step" data-dir="-1" aria-label="Previous listing" ${i <= 0 ? 'disabled' : ''}>${icon('chevU')}</button><button data-action="step" data-dir="1" aria-label="Next listing" ${i < 0 || i >= list.length - 1 ? 'disabled' : ''}>${icon('chevD')}</button></div>` : ''}
    <div class="glass-group"><button data-action="share" aria-label="Share">${icon('share')}</button><button data-action="save" data-id="${l.id}" aria-pressed="${S.saved.has(l.id)}" aria-label="Save ${esc(l.title)}">${icon('bookmark')}</button><button data-action="more" aria-label="More" aria-haspopup="menu">${icon('ellipsis')}</button></div>
  </div>
  <footer class="reply-bar"><div class="rb-l"><div class="rb-price">${money(l.price)}</div><div class="rb-sub">${esc(l.title)}</div></div>${reply}</footer>`;
}
function mountListing(s) {
  const sc = $('.listing-scroll', s.el), tr = $('[data-gallery]', s.el), pill = $('.count-pill', s.el);
  if (tr) tr.addEventListener('scroll', () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); pill.textContent = `${k + 1} / ${tr.children.length}`; }, { passive: true });
  const edge = () => s.el.classList.toggle('scrolled', sc.scrollTop > 280);
  sc.addEventListener('scroll', edge, { passive: true }); edge();
}

function threadHTML(l) {
  const msgs = S.chats[l.id] || [];
  if (!msgs.length) return '';
  return `<div class="day">Today ${msgs[0].t}</div>${msgs.map(m => `<div class="bubble">${esc(m.text)}</div>`).join('')}
    <div class="delivered">Delivered</div><p class="chat-note">Replies from the seller appear here and in Messages.</p>`;
}
const QUICK = ['Can I pick it up today?', 'Is the price firm?'];
function renderChat(p) {
  const l = byId(p.id); const has = (S.chats[l.id] || []).length;
  return `<div class="chat-top"><header class="nav-row"><button class="glass-btn" data-action="back" aria-label="Back">${icon('chevL')}</button><h1 class="nav-title" tabindex="-1">Seller</h1><span style="width:44px"></span></header>
    <button class="listing-mini" data-action="openFromChat" data-id="${l.id}">${thumb(l)}<span><span class="t">${esc(l.title)}</span><br><span class="sub">${money(l.price)} · ${esc(l.place)} · by ${l.seller.toLowerCase()}</span></span>${icon('chevR', 'muted')}</button></div>
  <div class="scroll chat-scroll">
    <div class="thread" aria-live="polite">${threadHTML(l)}</div>
  </div>
  <div class="quick" ${has ? '' : 'hidden'}>${QUICK.map(q => `<button data-action="quick" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  <form class="composer" data-form="chat">
    <label class="msg-field"><span class="sr">Message</span><input name="m" value="${has ? '' : 'Hi, is this still available?'}" placeholder="Message" autocomplete="off" enterkeyhint="send">
      <button class="field-action" type="button"></button></label>
  </form>`;
}
function mountChat(s) {
  const inp = $('input[name=m]', s.el), btn = $('.field-action', s.el);
  s.sync = () => {
    const has = inp.value.trim().length > 0;
    btn.innerHTML = icon(has ? 'arrowUpFill' : 'mic', has ? 'send' : 'mic');
    btn.type = has ? 'submit' : 'button';
    btn.dataset.action = has ? '' : 'mic';
    btn.setAttribute('aria-label', has ? 'Send' : 'Dictate');
  };
  inp.addEventListener('input', s.sync); s.sync();
  const sc = $('.chat-scroll', s.el); sc.scrollTop = sc.scrollHeight;
}

function renderSaved(p, s) {
  const items = [...S.saved].map(byId).filter(l => l && !S.hidden.has(l.id)); s.list = items.map(l => l.id);
  const seg = S.savedSeg;
  const listings = items.length ? `<div class="grid">${items.map(card).join('')}</div>` : empty('bookmark', 'No saved listings yet', 'Tap the bookmark on any listing to keep it here. Saved listings stay on this device.');
  const searches = S.searches.length ? `<div class="group inset">${S.searches.map((x, k) => { const n = newOf(x).length; return `<button class="opt-row" data-action="openSaved" data-k="${k}" aria-label="${esc(ssName(x))}, ${esc(ssLabel(x))}, ${n ? n + ' new' : 'no new matches'}">${icon('search')}<span>${esc(ssName(x))}<br><span class="card-meta">${esc(ssLabel(x))}</span></span>${n ? `<span class="new-pill">${n} new</span>` : '<span class="card-meta none">No new</span>'}${icon('chevR', 'muted')}</button>`; }).join('')}</div>
    <p class="foot">New matches are counted since your last visit.</p>
    <div class="alert-card">${icon('envelope')}<div><h3>Get new matches by email</h3><p>Craigslist emails you when new posts match a saved search. Alerts need an account.</p><button class="link" data-action="alerts">Turn on alerts</button></div></div>`
    : empty('search', 'No saved searches yet', 'Run a search and tap Save search to come back to it.');
  return `<div class="scroll" data-keep="saved"><header class="large-head"><h1 tabindex="-1">Saved</h1></header>
    <div class="seg seg-wide" role="tablist" aria-label="Saved">${[['searches', 'Searches'], ['listings', 'Listings']].map(([k, nm]) => `<button role="tab" aria-selected="${seg === k}" data-action="savedSeg" data-seg="${k}">${nm}</button>`).join('')}</div>
    ${seg === 'listings' ? listings : searches}</div>`;
}
function renderMessages() {
  const ids = Object.keys(S.chats).filter(id => S.chats[id].length);
  return `<div class="scroll"><header class="large-head"><h1 tabindex="-1">Messages</h1></header>
    ${ids.length ? `<div>${ids.map(id => { const l = byId(id), m = S.chats[id]; return `<button class="msg-row" data-action="openChat" data-id="${id}">${thumb(l)}<span class="ml"><span class="t">${esc(l.title)}</span><br><span class="sub">You: ${esc(m[m.length - 1].text)}</span></span><span class="time">${m[m.length - 1].t}</span></button>`; }).join('')}</div>`
      : empty('message', 'No messages yet', 'Chat with a seller from any listing. Email replies open in your mail app.')}</div>`;
}
function renderAccount() {
  return `<div class="scroll acct"><header class="large-head"><h1 tabindex="-1">Account</h1></header>
    <h2>Appearance</h2>
    <div class="seg" role="radiogroup" aria-label="Appearance">${['system', 'light', 'dark'].map(t => `<button type="button" role="radio" aria-checked="${S.theme === t}" data-action="theme" data-theme="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <h2>About this prototype</h2>
    <p>Concept prototype of a Craigslist iOS redesign for a Livefront design challenge, built from the final Figma screens. Not affiliated with craigslist. Listings, counts and prices are illustrative; photos and the map are AI-generated (Figma AI). Email, chat, sign-in and flagging are simulated and nothing is sent. It starts as a first visit. Simulate a return visit to see saved searches with new matches, as if saved last week.</p>
    <button class="btn-secondary" data-action="simulateReturn">Simulate a return visit</button>
    <button class="btn-secondary" data-action="resetData">Reset prototype data</button></div>`;
}

/* ---------- Navigation stack (one per tab) ---------- */
const app = $('#app'), tabbar = $('#tabbar'), layer = $('#layer'), device = $('#device');
const TABS = ['home', 'saved', 'post', 'messages', 'account'];
const stacks = {}, tabEls = {};
let tab = 'home';
TABS.forEach(t => { const d = document.createElement('div'); d.className = 'tab'; d.dataset.tab = t; d.hidden = t !== tab; app.appendChild(d); tabEls[t] = d; stacks[t] = []; });

function draw(s) {
  const keep = $$('[data-keep]', s.el).map(n => [n.dataset.keep, n.scrollTop, n.scrollLeft]);
  s.el.innerHTML = Screens[s.type].render(s.params, s);
  keep.forEach(([k, t, x]) => { const n = $(`[data-keep="${k}"]`, s.el); if (n) { n.scrollTop = t; n.scrollLeft = x; } });
  Screens[s.type].mount?.(s);
}
function makeScreen(type, params) {
  const el = document.createElement('section'); el.className = `screen screen-${type}`;
  const s = { type, params, el }; draw(s); return s;
}
function ensureRoot(t) { if (!stacks[t].length) { const s = makeScreen(t, {}); tabEls[t].appendChild(s.el); stacks[t].push(s); } }
const topScreen = () => stacks[tab][stacks[tab].length - 1];
const screenOf = el => { for (const t of TABS) for (const s of stacks[t]) if (s.el.contains(el)) return s; return topScreen(); };

function anim(el, frames, { d = 440, e = EASE, delay = 0 } = {}) {
  if (RM.matches || !el.animate) return Promise.resolve(null);
  const a = el.animate(frames, { duration: d, easing: e, delay, fill: 'both' });
  // Fallback timer: a throttled or backgrounded page must never leave a screen half-transitioned.
  return Promise.race([a.finished, new Promise(r => setTimeout(r, d + delay + 150))]).then(() => { a.finish(); return a; }, () => a);
}
/* Rects in the device's own coordinates (the desktop frame is zoomed, so divide by the zoom). */
const zoomOf = () => +device.style.zoom || 1;
function rel(el) {
  const r = el.getBoundingClientRect(), d = device.getBoundingClientRect(), z = zoomOf();
  return { x: (r.left - d.left) / z, y: (r.top - d.top) / z, w: r.width / z, h: r.height / z };
}
const visibleIn = (el, h) => { const r = rel(el); return r.w > 0 && r.y + r.h > 60 && r.y < h - 40; };
/* Shared-element flight: a copy of the photo travels between two rects while the screens crossfade under it. */
function fly(src, from, to, { r0 = 14, r1 = 0, d = 480 } = {}) {
  const f = document.createElement('div'); f.className = 'hero-flight';
  f.innerHTML = '<img alt="">'; f.firstChild.src = src;
  Object.assign(f.style, { left: to.x + 'px', top: to.y + 'px', width: to.w + 'px', height: to.h + 'px', borderRadius: r1 + 'px' });
  device.appendChild(f);
  const sx = from.w / to.w, sy = from.h / to.h;
  return anim(f, [
    { transform: 'translate(' + (from.x - to.x) + 'px, ' + (from.y - to.y) + 'px) scale(' + sx + ', ' + sy + ')', borderRadius: (r0 / sx) + 'px / ' + (r0 / sy) + 'px' },
    { transform: 'none', borderRadius: r1 + 'px' }], { d }).then(() => f.remove());
}
/* Results that change in place (filters, chips, sort, subcategory, layout): cards that stay glide to their new slot,
   new cards rise in with a short stagger, so the eye can follow what changed. */
function reflow(fn) {
  const s = topScreen();
  if (RM.matches || !s || s.type !== 'results') return fn();
  const h = s.el.clientHeight;
  const cardsOf = () => $$('.card-link', s.el).map(a => a.closest('.card')).filter(c => c && $('.card-link', c));
  const before = new Map(cardsOf().filter(c => visibleIn(c, h)).map(c => [$('.card-link', c).dataset.id, rel(c)]));
  const chipsBefore = new Set($$('.chip.active', s.el).map(c => c.dataset.k));
  fn();
  let k = 0;
  cardsOf().forEach(c => {
    if (!visibleIn(c, h)) return;
    const b = before.get($('.card-link', c)?.dataset.id), a = rel(c);
    if (b && Math.abs(b.w - a.w) < 2) { if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 1) anim(c, [{ transform: 'translate(' + (b.x - a.x) + 'px, ' + (b.y - a.y) + 'px)' }, { transform: 'none' }], { d: 420 }).then(x => x?.cancel()); }
    else anim(c, [{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { d: 380, delay: 35 * Math.min(k++, 8) }).then(x => x?.cancel());
  });
  $$('.chip.active', s.el).forEach(c => { if (!chipsBefore.has(c.dataset.k)) anim(c, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { d: 460, e: POP }).then(x => x?.cancel()); });
  const n = $('.meta-row .count', s.el); if (n) anim(n, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { d: 260, e: 'ease-out' }).then(x => x?.cancel());
}
function bounce(el, peak = 1.28) {
  if (el) anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(' + peak + ')', offset: .3 }, { transform: 'scale(1)' }], { d: 520, e: 'ease-out' }).then(x => x?.cancel());
}

function afterNav(s) {
  tabbar.classList.toggle('hide', !!Screens[s.type].hideTabs);
  const f = $('[data-autofocus]', s.el) || $('h1[tabindex]', s.el);
  if (f) f.focus({ preventScroll: true });
}
function push(type, params = {}, opt = {}) {
  closeLayers();
  const st = stacks[tab], prev = st[st.length - 1], s = makeScreen(type, params);
  tabEls[tab].appendChild(s.el);
  if (opt.replace) st[st.length - 1] = s; else { st.push(s); history.pushState({ cl: st.length }, ''); }
  afterNav(s);
  const kind = opt.anim || 'slide';
  const done = () => { if (opt.replace) prev.el.remove(); else prev.el.classList.add('behind'); };
  if (kind === 'slide') {
    anim(s.el, [{ transform: 'translateX(100%)' }, { transform: 'none' }]).then(a => a?.cancel());
    anim(prev.el, [{ transform: 'none' }, { transform: 'translateX(-28%)', filter: 'brightness(.92)' }]).then(a => { done(); a?.cancel(); });
  } else if (kind === 'hero' && opt.from && !RM.matches) {
    // The card photo grows into the listing gallery; the listing fades in under it.
    const img = $('.gallery-slide img', s.el), to = rel($('.gallery', s.el)), from = rel(opt.from);
    s.hero = true; img.style.visibility = 'hidden'; opt.from.style.visibility = 'hidden';
    anim(s.el, [{ opacity: 0 }, { opacity: 1 }], { d: 260, e: 'ease-out' }).then(a => a?.cancel());
    anim($('.summary', s.el), [{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { d: 520, delay: 60 }).then(a => a?.cancel());
    fly(opt.from.src, from, to).then(() => { img.style.visibility = ''; opt.from.style.visibility = ''; done(); });
  } else if (kind === 'fade' || kind === 'hero') {
    anim(s.el, [{ opacity: 0 }, { opacity: 1 }], { d: 220, e: 'ease-out' }).then(a => { done(); a?.cancel(); });
  } else if (kind === 'up' || kind === 'down') {
    const y = kind === 'up' ? '-100%' : '100%';
    anim(s.el, [{ transform: `translateY(${y})` }, { transform: 'none' }], { d: 420 }).then(a => a?.cancel());
    anim(prev.el, [{ transform: 'none' }, { transform: `translateY(${kind === 'up' ? '30%' : '-30%'})`, opacity: .4 }], { d: 420 }).then(() => done());
  } else done();
  return s;
}
function pop(opt = {}) {
  const st = stacks[tab]; if (st.length < 2) return;
  closeLayers();
  const s = st.pop(), prev = st[st.length - 1];
  prev.el.classList.remove('behind');
  if (Screens[prev.type].refreshOnReturn) draw(prev);
  afterNav(prev);
  let kind = opt.anim || 'slide';
  if (kind === 'slide' && s.hero && !RM.matches) {
    // Return the photo to its card when both ends are on screen; otherwise fall back to the slide.
    const card = $('.card-link[data-id="' + s.params.id + '"] .card-media img', prev.el);
    const shown = $$('.gallery-slide img', s.el).find(i => Math.abs(rel(i).x) < 4);
    if (card && shown && visibleIn(card, prev.el.clientHeight) && rel(shown).y > -260) {
      kind = 'hero';
      const from = rel(shown);
      card.style.visibility = 'hidden'; shown.style.visibility = 'hidden';
      fly(shown.src, from, rel(card), { r0: 0, r1: 14, d: 440 }).then(() => { card.style.visibility = ''; });
      anim(s.el, [{ opacity: 1 }, { opacity: 0 }], { d: 220, e: 'ease-in' }).then(() => s.el.remove());
    }
  }
  if (kind === 'hero') { /* handled above */ }
  else if (kind === 'slide') {
    anim(prev.el, [{ transform: 'translateX(-28%)', filter: 'brightness(.92)' }, { transform: 'none' }]).then(a => a?.cancel());
    anim(s.el, [{ transform: 'none' }, { transform: 'translateX(100%)' }]).then(() => s.el.remove());
  } else if (kind === 'fade') anim(s.el, [{ opacity: 1 }, { opacity: 0 }], { d: 200, e: 'ease-in' }).then(() => s.el.remove());
  else s.el.remove();
}
/* In-app Back keeps the browser history in step, so Safari's swipe back and the Back button both work. */
let skipPop = 0;
function back(opt) { if (stacks[tab].length < 2) return; pop(opt); skipPop++; history.back(); }
addEventListener('popstate', () => {
  if (skipPop > 0) { skipPop--; return; }
  if (layer.children.length) { closeLayers(); history.pushState({ cl: 1 }, ''); return; }
  if (stacks[tab].length > 1) pop({ anim: 'none' });
});
function switchTab(t) {
  closeLayers();
  if (t === tab) { // tapping the current tab returns to its root, as on iOS
    const st = stacks[tab], depth = st.length - 1;
    if (depth > 0) {
      while (st.length > 2) st.splice(1, 1)[0].el.remove();
      pop(); skipPop++; history.go(-depth);
    } else $('.scroll', st[0].el)?.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' });
    return;
  }
  bounce($('[data-tab="' + t + '"] .i', tabbar), 1.18);
  tab = t; ensureRoot(t);
  TABS.forEach(x => { tabEls[x].hidden = x !== t; });
  $$('button', tabbar).forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const s = topScreen(); if (!Screens[s.type].noRedraw) draw(s);
  afterNav(s);
}
function refresh(...types) {
  TABS.forEach(t => stacks[t].forEach(s => { if ((!types.length || types.includes(s.type)) && !Screens[s.type].noRedraw) draw(s); }));
}

/* ---------- Layers: sheets, menus, viewer, toast ---------- */
let opener = null;
function setInert(on) { app.inert = on; tabbar.inert = on; }
function openSheet(html, { size = '', label = '', mount } = {}) {
  closeLayers();
  opener = document.activeElement;
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim" data-close></div><div class="sheet ${size}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1"><div class="grabber" data-drag aria-hidden="true"></div>${html}</div>`;
  layer.appendChild(wrap); setInert(true);
  const sheet = $('.sheet', wrap);
  if (size.includes('large')) { tabbar.style.transformOrigin = '50% ' + (-tabbar.offsetTop) + 'px'; device.classList.add('recede'); }
  anim(sheet, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { d: 480 }).then(a => a?.cancel());
  anim($('.scrim', wrap), [{ opacity: 0 }, { opacity: 1 }], { d: 300, e: 'ease-out' }).then(a => a?.cancel());
  enableDrag(wrap, sheet);
  mount?.(sheet, wrap);
  ($('[data-autofocus]', sheet) || sheet).focus({ preventScroll: true });
  return wrap;
}
function closeSheet(wrap, from = 0) {
  if (!wrap || wrap.closing) return Promise.resolve(); wrap.closing = true;
  if (!$$('.sheet.large', layer).some(x => !x.closest('.sheet-wrap').closing)) device.classList.remove('recede');
  const sheet = $('.sheet', wrap) || $('.menu', wrap) || wrap;
  const p = Promise.all([
    anim(sheet, wrap.classList.contains('sheet-wrap') ? [{ transform: `translateY(${from}px)` }, { transform: 'translateY(100%)' }] : [{ opacity: 1 }, { opacity: 0, transform: 'scale(.92)' }], { d: 320, e: 'cubic-bezier(.4,0,1,1)' }),
    $('.scrim', wrap) ? anim($('.scrim', wrap), [{ opacity: 1 }, { opacity: 0 }], { d: 300 }) : null,
  ]).then(() => { wrap.remove(); if (!layer.children.length) { setInert(false); if (opener?.isConnected) opener.focus({ preventScroll: true }); } });
  return p;
}
function closeLayers() { $$(':scope > *', layer).forEach(w => w.remove()); setInert(false); device.classList.remove('recede'); }
function enableDrag(wrap, sheet) {
  let y0 = null, dy = 0, t0 = 0;
  const handles = $$('[data-drag], .sheet-header', sheet);
  handles.forEach(h => {
    h.addEventListener('pointerdown', e => { if (e.target.closest('button, input, select, a, textarea')) return; y0 = e.clientY; dy = 0; t0 = e.timeStamp; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; });
    const end = e => {
      if (y0 === null) return; y0 = null;
      const v = dy / Math.max(1, e.timeStamp - t0);
      if (dy > 110 || (v > .6 && dy > 20)) { sheet.style.transform = ''; closeSheet(wrap, dy); }
      else { anim(sheet, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { d: 300 }).then(a => { sheet.style.transform = ''; a?.cancel(); }); sheet.style.transform = ''; }
    };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  });
}
const sheetHeader = (title, trailing = '<span></span>') => `<div class="sheet-header"><button class="glass-btn" data-close aria-label="Close">${icon('xmark')}</button><h2>${title}</h2>${trailing}</div>`;

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* Filters sheet: a draft that applies on "Show results" and is discarded on close */
function openFilters(s, focus) {
  const p = s.params; const D = JSON.parse(JSON.stringify(S.filters)); D.sub = p.sub;
  const opts = [...SUBS, ...(SUBS.some(([k]) => k === p.sub) ? [] : [[p.sub, subName(p.sub)]])].map(([k, nm]) => `<option value="${k}">${k === 'all' ? (p.cat === 'forsale' ? 'All for sale' : 'All categories') : esc(nm)}</option>`).join('');
  const html = `${sheetHeader('Filters', '<button class="text-btn pill" data-f="reset">Reset</button>')}
  <div class="sheet-body">
    <section class="f-sec"><h3>Category</h3><label class="row-select"><span data-o="sub"></span>${icon('chevR')}<select data-in="sub" aria-label="Category">${opts}</select></label></section>
    <section class="f-sec" id="f-price"><div class="f-head"><h3>Price</h3><span class="f-val" data-o="price"></span></div>
      <div class="hist" aria-hidden="true">${HIST.map(h => `<i style="height:${h * 2}%"></i>`).join('')}</div>
      <input class="range" type="range" min="0" max="1000" step="10" data-in="max" aria-label="Maximum price">
      <div class="axis" aria-hidden="true"><span>$0</span><span>$1,000+</span></div>
      <div class="minmax"><label class="mm"><span>Min</span><input data-in="min" inputmode="numeric" placeholder="No min" aria-label="Minimum price"></label><label class="mm"><span>Max</span><input data-in="maxText" inputmode="numeric" placeholder="No max" aria-label="Maximum price in dollars"></label></div></section>
    <section class="f-sec"><div class="f-head"><h3>Distance</h3><span class="f-val" data-o="dist"></span></div>
      <input class="range" type="range" min="0" max="4" step="1" data-in="dist" aria-label="Distance from Minneapolis">
      <div class="ticks" aria-hidden="true">${'<i></i>'.repeat(5)}</div><p class="f-note">From Minneapolis, MN</p></section>
    <section class="f-sec" id="f-cond"><div class="f-head col"><h3>Condition</h3><span class="f-note">Select all that apply</span></div>
      <div class="cond">${CONDS.map(c => `<button type="button" class="cchip" data-cond="${c}" aria-pressed="false">${c}</button>`).join('')}</div></section>
    <section class="f-sec"><h3>Seller type</h3><div class="seg seg-accent" role="radiogroup" aria-label="Seller type">${['All', 'Owner', 'Dealer'].map(v => `<button type="button" role="radio" data-seller="${v}">${v}</button>`).join('')}</div></section>
    <section class="f-sec"><h3>Show only</h3><div class="group">
      <label class="toggle-row"><span>Has image</span><input type="checkbox" role="switch" class="switch" data-in="hasImage"></label>
      <label class="toggle-row"><span>Posted today</span><input type="checkbox" role="switch" class="switch" data-in="today"></label></div></section>
  </div>
  <div class="sheet-footer"><button class="btn-primary wide" data-f="apply"></button></div>`;
  openSheet(html, {
    size: 'large', label: 'Filters', mount(sh, wrap) {
      const el = k => $(`[data-in="${k}"]`, sh);
      const out = () => {
        el('sub').value = D.sub; $('[data-o="sub"]', sh).textContent = el('sub').selectedOptions[0]?.textContent || '';
        $('[data-o="price"]', sh).textContent = priceLabel(D) || 'Any price';
        const mx = el('max'); mx.value = D.max; mx.style.setProperty('--f', D.max / 1000);
        mx.setAttribute('aria-valuetext', D.max >= 1000 ? 'No maximum' : money(D.max));
        $$('.hist i', sh).forEach((b, k) => { const c = (k + .5) * 1000 / 30; b.classList.toggle('out', c < D.min || (D.max < 1000 && c > D.max)); });
        if (document.activeElement !== el('min')) el('min').value = D.min ? money(D.min) : '';
        if (document.activeElement !== el('maxText')) el('maxText').value = D.max < 1000 ? money(D.max) : '';
        const di = STOPS.indexOf(D.distance); el('dist').value = di; el('dist').style.setProperty('--f', di / 4);
        el('dist').setAttribute('aria-valuetext', `${D.distance} miles`);
        $('[data-o="dist"]', sh).textContent = `${D.distance} mi`;
        $$('[data-cond]', sh).forEach(b => b.setAttribute('aria-pressed', D.cond.includes(b.dataset.cond)));
        $$('[data-seller]', sh).forEach(b => b.setAttribute('aria-checked', D.seller === b.dataset.seller));
        el('hasImage').checked = D.hasImage; el('today').checked = D.today;
        const n = query({ ...p, sub: D.sub }, D).length;
        $('[data-f="apply"]', sh).textContent = `Show ${n} result${n === 1 ? '' : 's'}`;
      };
      const num = v => parseInt(String(v).replace(/[^0-9]/g, ''), 10) || 0;
      sh.addEventListener('input', e => {
        const k = e.target.dataset.in; if (!k) return;
        const v = e.target.value;
        if (k === 'max') { D.max = +v; if (D.max < 1000 && D.min > D.max) D.min = 0; }
        if (k === 'min') D.min = Math.min(num(v), 5000);
        if (k === 'maxText') D.max = v.trim() ? Math.min(num(v), 1000) : 1000;
        if (k === 'dist') D.distance = STOPS[+v];
        if (k === 'hasImage' || k === 'today') D[k] = e.target.checked;
        if (k === 'sub') D.sub = v;
        out();
      });
      sh.addEventListener('focusout', e => { if (e.target.dataset.in === 'min' || e.target.dataset.in === 'maxText') out(); });
      sh.addEventListener('click', e => {
        const c = e.target.closest('[data-cond]'), se = e.target.closest('[data-seller]'), f = e.target.closest('[data-f]');
        if (c) { const v = c.dataset.cond; D.cond = D.cond.includes(v) ? D.cond.filter(x => x !== v) : [...D.cond, v]; out(); }
        if (se) { D.seller = se.dataset.seller; out(); }
        if (f?.dataset.f === 'reset') { Object.assign(D, defaults(), { sub: p.cat === 'forsale' ? p.sub : 'all' }); out(); toast('Filters reset'); }
        if (f?.dataset.f === 'apply') {
          const { sub, ...rest } = D; S.filters = rest; p.sub = sub;
          closeSheet(wrap); const sc = $('.scroll', s.el); if (sc) sc.scrollTop = 0; reflow(() => refresh('results'));
        }
      });
      out();
      if (focus) $(`#${focus}`, sh)?.scrollIntoView({ block: 'start' });
    },
  });
}
function openSort() {
  openSheet(`${sheetHeader('Sort by')}<div class="sheet-body"><div class="group" role="radiogroup" aria-label="Sort by">${Object.entries(SORTS).map(([k, nm]) => `<button class="sort-row" role="radio" aria-checked="${S.sort === k}" data-action="setSort" data-k="${k}"><span>${nm}</span>${S.sort === k ? icon('check') : ''}</button>`).join('')}</div></div>`, { label: 'Sort by' });
}
function openSubSheet(s) {
  const p = s.params;
  const row = (k, nm) => `<button class="sub-row" data-action="setSub" data-k="${k}" data-name="${esc(nm.toLowerCase() + (k === "bicycles" ? " bikes" : k === "cars" ? " autos" : ""))}" aria-current="${p.sub === k}"><span>${esc(nm)}</span>${p.sub === k ? icon('check') : ''}</button>`;
  openSheet(`${sheetHeader('For sale')}<div class="sheet-body">
    <label class="field">${icon('search')}<input type="search" placeholder="Search subcategories" aria-label="Search subcategories" data-subfilter autocomplete="off"></label>
    <div class="sub-group"><div class="group">${row('all', 'All for sale')}</div></div>
    ${SUB_GROUPS.map(([g, items]) => `<div class="sub-group"><h3>${g}</h3><div class="group">${items.map(nm => row(slug(nm), nm)).join('')}</div></div>`).join('')}
  </div>`, {
    size: 'large', label: 'Choose a subcategory', mount(sh) {
      $('[data-subfilter]', sh).addEventListener('input', e => {
        const q = e.target.value.toLowerCase().trim();
        $$('.sub-row', sh).forEach(r => { r.hidden = q && !r.dataset.name.includes(q); });
        $$('.sub-group', sh).forEach(g => { g.hidden = !$$('.sub-row', g).some(r => !r.hidden); });
      });
    },
  });
  layer.lastChild.target = s;
}
function openContact(l) {
  openSheet(`${sheetHeader('Contact seller')}<div class="sheet-body">
    <div class="ctx-row">${thumb(l)}<div><div class="t">${esc(l.title)}</div><div class="sub">${money(l.price)} · ${esc(l.place)} · ${ago(l.h)}</div></div></div>
    <div class="group">
      <button class="opt-row" data-action="chat" data-id="${l.id}">${icon('bubble')}<span>Chat with seller</span>${icon('chevR', 'muted')}</button>
      <button class="opt-row" data-action="email" data-id="${l.id}">${icon('envelope')}<span>Email seller</span>${icon('chevR', 'muted')}</button>
      <button class="opt-row" data-action="info" data-id="${l.id}">${icon('card')}<span>View or copy contact info</span>${icon('chevR', 'muted')}</button>
    </div>
    <p class="safety">${icon('shield')}<span>Meet in a public place and inspect the item before paying. <button class="link inline" data-action="safety">Safety tips</button></span></p>
  </div>`, { label: 'Contact seller' });
}
function openEmail(l) {
  openSheet(`<div class="sheet-header"><button class="text-btn" data-close>Cancel</button><h2>New message</h2><button class="send-circle" data-action="sendEmail" data-id="${l.id}" aria-label="Send">${icon('arrowUpFill')}</button></div>
  <div class="sheet-body">
    <div class="mail-row"><span>To:</span><span class="token">${relay(l)}</span></div>
    <div class="mail-row"><span>Subject:</span><input value="${esc(l.title)} - ${money(l.price)} (${esc(l.place)})" aria-label="Subject"></div>
    <textarea class="mail-body" aria-label="Message" data-autofocus>Hi, is this still available?

${postUrl(l)}</textarea>
    <p class="footnote">The listing link is added automatically. Your email goes to the seller's anonymous Craigslist relay address.</p>
  </div>`, { size: 'large', label: 'New email message' });
}
function openInfo(l) {
  openSheet(`${sheetHeader('Contact info')}<div class="sheet-body">
    <div class="ctx-row">${thumb(l)}<div><div class="t">${esc(l.title)}</div><div class="sub">${money(l.price)} · ${esc(l.place)} · ${ago(l.h)}</div></div></div>
    <div class="group">
      <div class="info-row"><span class="il"><span class="cap">Email - anonymous relay</span><span class="v">${relay(l)}</span></span><button class="text-btn" data-action="copy" data-v="${relay(l)}" aria-label="Copy email address">Copy</button></div>
      ${l.phone ? `<div class="info-row"><span class="il"><span class="cap">Phone - shared by the seller</span><span class="v">${l.phone}</span></span><button class="text-btn" data-action="copy" data-v="${l.phone}" aria-label="Copy phone number">Copy</button></div>`
      : `<div class="info-row"><span class="il"><span class="cap">Phone</span><span class="v">The seller did not share a phone number.</span></span></div>`}
    </div>
    <p class="safety">${icon('shield')}<span>Meet in a public place and inspect the item before paying. <button class="link inline" data-action="safety">Safety tips</button></span></p>
  </div>`, { label: 'Contact info' });
}
function openSignin(l) {
  openSheet(`${sheetHeader('Sign in to chat')}<div class="sheet-body signin">
    <h3>Chat with the seller</h3><p>Log in or sign up with your email. Browsing, saving and email replies never need an account.</p>
    <form data-form="signin" data-id="${l.id}" novalidate>
      <label for="si-email">Email</label><input id="si-email" type="email" placeholder="name@example.com" autocomplete="off" inputmode="email" autocapitalize="none" data-autofocus>
      <div class="err" aria-live="polite"></div>
      <button class="btn-primary wide" type="submit">Continue</button>
    </form>
    <p class="footnote">Your conversations live in the Messages tab. Prototype only: nothing is stored or sent.</p>
  </div>`, { label: 'Sign in to chat' });
}
function openMore(l) {
  closeLayers(); opener = document.activeElement;
  const wrap = document.createElement('div'); wrap.className = 'menu-wrap';
  const item = (act, label, ic, cls = '') => `<button role="menuitem" class="${cls}" data-action="${act}" data-id="${l.id}"><span>${label}</span>${icon(ic)}</button>`;
  wrap.innerHTML = `<div class="menu-scrim" data-close></div><div class="menu" role="menu" aria-label="More">
    <div class="menu-title">${esc(l.title)}</div>
    ${item('hide', 'Hide listing', 'eyeSlash')}${item('copyLink', 'Copy link', 'link')}${item('web', 'View on web', 'safari')}${item('vote', 'Vote for best-of', 'star')}<hr>${item('flag', 'Flag as prohibited', 'flag', 'destructive')}</div>`;
  layer.appendChild(wrap); setInert(true);
  anim($('.menu', wrap), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { d: 360 }).then(a => a?.cancel());
  $('.menu button', wrap).focus();
}
function openMaps(l) {
  const q = encodeURIComponent(`${l.place}, MN`);
  openSheet(`${sheetHeader('Open in')}<div class="sheet-body"><div class="group">
    <a class="opt-row" href="https://maps.apple.com/?q=${q}" target="_blank" rel="noopener">${icon('map')}<span>Apple Maps</span>${icon('chevR', 'muted')}</a>
    <a class="opt-row" href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">${icon('map')}<span>Google Maps</span>${icon('chevR', 'muted')}</a></div>
    <p class="footnote" style="margin-top:12px">Opens the approximate area, never the seller's exact address.</p></div>`, { label: 'Open in Maps' });
}
function openViewer(l, i) {
  closeLayers(); opener = document.activeElement;
  const v = document.createElement('div'); v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Photos');
  v.innerHTML = `<div class="gallery-track">${l.photos.map((ph, k) => `<div class="gallery-slide"><img src="img/${ph}.jpg" alt="Photo ${k + 1} of ${l.photos.length}"></div>`).join('')}</div>
    <button class="glass-btn" data-close aria-label="Close photos">${icon('xmark')}</button><span class="count-pill">${i + 1} / ${l.photos.length}</span>`;
  layer.appendChild(v); setInert(true);
  const tr = $('.gallery-track', v); tr.scrollLeft = i * tr.clientWidth;
  tr.addEventListener('scroll', () => { $('.count-pill', v).textContent = `${Math.round(tr.scrollLeft / tr.clientWidth) + 1} / ${l.photos.length}`; }, { passive: true });
  anim(v, [{ opacity: 0 }, { opacity: 1 }], { d: 240 }).then(a => a?.cancel());
  $('.glass-btn', v).focus();
}

/* ---------- Actions ---------- */
function toggleSave(id) {
  const on = !S.saved.has(id); on ? S.saved.add(id) : S.saved.delete(id); store('saved', [...S.saved]);
  $$('[data-action="save"][data-id="' + id + '"]').forEach(b => { b.setAttribute('aria-pressed', on); if (b.offsetParent) bounce($('.i', b), on ? 1.35 : .8); });
  if (on && !tabbar.classList.contains('hide')) setTimeout(() => bounce($('[data-tab="saved"] .i', tabbar), 1.25), 160);
  refresh('saved'); toast(on ? 'Saved' : 'Removed from Saved');
}
function runSearch(q, sub) {
  q = q.trim(); if (!q) return;
  S.recent = [q, ...S.recent.filter(r => r !== q)].slice(0, 5); store('recent', S.recent);
  const p = topScreen().params;
  if (p.target) {
    Object.assign(p.target.params, { q, sub: sub || p.target.params.sub }); draw(p.target);
    back({ anim: 'fade' });
  } else {
    S.filters = defaults(); S.sort = 'newest';
    const r = push('results', { q, sub: sub || 'all', cat: p.cat || null, loading: true }, { replace: true, anim: 'fade' });
    setTimeout(() => { r.params.loading = false; reflow(() => draw(r)); }, RM.matches ? 0 : 450);
  }
}
const ACTIONS = {
  back: () => back(),
  tab: a => switchTab(a.dataset.tab),
  openSearch: a => { const s = screenOf(a); const p = s.type === 'results' ? { q: s.params.q, sub: s.params.sub, cat: s.params.cat, target: s } : { q: '', sub: 'all', cat: null }; const n = push('search', p, { anim: 'fade' }); $('#q', n.el).focus(); },
  cancelSearch: () => back({ anim: 'fade' }),
  clearInput: a => { const i = $('#q', screenOf(a).el); i.value = ''; i.dispatchEvent(new Event('input')); i.focus(); },
  runSearch: a => runSearch(a.dataset.q, a.dataset.sub),
  clearRecent: a => { S.recent = []; store('recent', []); $('#suggest', screenOf(a).el).innerHTML = suggestHTML(screenOf(a).params); },
  clearQuery: a => { const s = screenOf(a); s.params.q = ''; draw(s); },
  location: () => toast('Location is set to Minneapolis, MN for this prototype'),
  category: a => a.dataset.cat === 'forsale' ? push('results', { q: '', sub: 'all', cat: 'forsale' }) : toast('This prototype covers For sale; other categories follow the same pattern'),
  seeAll: () => push('results', { q: '', sub: 'all', cat: 'forsale' }),
  open: a => { const s = screenOf(a), img = $('.card-media img', a); push('listing', { id: a.dataset.id, list: s.list || [] }, img?.complete && img.naturalWidth ? { anim: 'hero', from: img } : {}); },
  openFromChat: a => { const id = a.dataset.id; const prev = stacks[tab][stacks[tab].length - 2]; if (prev?.type === 'listing' && prev.params.id === id) back(); else push('listing', { id, list: [id] }); },
  save: a => toggleSave(a.dataset.id),
  sub: a => { const s = screenOf(a); s.params.sub = a.dataset.sub; reflow(() => draw(s)); },
  subSheet: a => openSubSheet(screenOf(a)),
  setSub: a => { const s = layer.lastChild.target; s.params.sub = a.dataset.k; closeSheet(layer.lastChild); reflow(() => draw(s)); },
  filters: a => openFilters(screenOf(a), a.dataset.focus),
  rmChip: a => {
    const k = a.dataset.k, f = S.filters, d = defaults();
    if (k === 'price') { f.min = d.min; f.max = d.max; } else if (k === 'distance') f.distance = d.distance; else if (k === 'cond') f.cond = []; else if (k === 'seller') f.seller = 'All'; else f[k] = false;
    // The chip shrinks away first, then the results reflow.
    anim(a, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { d: 160, e: 'ease-in' }).then(() => reflow(() => refresh('results')));
  },
  clearFilters: () => { S.filters = defaults(); reflow(() => refresh('results')); },
  sort: () => openSort(),
  setSort: a => { S.sort = a.dataset.k; closeSheet(layer.lastChild); reflow(() => refresh('results')); },
  view: a => { S.view = a.dataset.v; reflow(() => refresh('results')); },
  saveSearch: a => {
    const p = screenOf(a).params; const i = S.searches.findIndex(x => x.q === p.q && x.sub === p.sub && x.cat === p.cat);
    if (i >= 0) S.searches.splice(i, 1); else S.searches.unshift({ q: p.q, sub: p.sub, cat: p.cat, f: JSON.parse(JSON.stringify(S.filters)), seen: query(p).map(l => l.id) });
    store('searches2', S.searches); refresh('results', 'saved'); toast(i >= 0 ? 'Search removed' : 'Search saved. Find it in Saved.');
  },
  savedSeg: a => { S.savedSeg = a.dataset.seg; refresh('saved'); },
  openSaved: a => {
    const x = S.searches[+a.dataset.k], fresh = newOf(x).map(l => l.id);
    S.filters = JSON.parse(JSON.stringify(x.f));
    push('results', { q: x.q, sub: x.sub, cat: x.cat, newIds: fresh });
    x.seen = [...new Set([...x.seen, ...fresh])]; store('searches2', S.searches);
    refresh('home', 'saved');
  },
  alerts: () => toast('Email alerts need an account. Simulated in this prototype.'),
  photo: a => { const tr = $('[data-gallery]', screenOf(a).el); tr.scrollBy({ left: +a.dataset.dir * tr.clientWidth, behavior: RM.matches ? 'auto' : 'smooth' }); },
  viewer: a => { const s = screenOf(a); openViewer(byId(s.params.id), +a.dataset.i); },
  step: a => {
    const s = screenOf(a), list = s.params.list, i = list.indexOf(s.params.id) + +a.dataset.dir;
    if (i < 0 || i >= list.length) return;
    push('listing', { id: list[i], list }, { replace: true, anim: +a.dataset.dir > 0 ? 'down' : 'up' });
  },
  share: async a => {
    const l = byId(screenOf(a).params.id);
    if (navigator.share) { try { await navigator.share({ title: l.title, text: `${l.title} - ${money(l.price)}`, url: location.href }); } catch (e) { /* cancelled */ } }
    else { await copy(postUrl(l)); toast('Link copied'); }
  },
  more: a => openMore(byId(screenOf(a).params.id)),
  maps: a => openMaps(byId(screenOf(a).params.id)),
  reply: a => openContact(byId(screenOf(a).params.id)),
  chat: a => { const l = byId(a.dataset.id); if (S.signedIn) push('chat', { id: l.id }); else openSignin(l); },
  openChat: a => push('chat', { id: a.dataset.id }),
  email: a => openEmail(byId(a.dataset.id)),
  info: a => openInfo(byId(a.dataset.id)),
  copy: async a => { await copy(a.dataset.v); toast('Copied'); },
  sendEmail: a => { S.emailed.add(a.dataset.id); closeSheet(layer.lastChild); refresh('listing'); bounce($('.reply-bar .tonal .i', topScreen().el), 1.4); toast('Email sent to the seller (simulated)'); },
  safety: () => toast('Safety tips open on craigslist.org (not in this prototype)'),
  quick: a => { const s = screenOf(a), i = $('input[name=m]', s.el); i.value = a.dataset.text; s.sync(); i.focus(); },
  mic: a => { const i = $('input[name=m]', screenOf(a).el); i.focus(); toast('Dictation uses the microphone on the iOS keyboard'); },
  hide: a => { S.hidden.add(a.dataset.id); closeLayers(); back(); refresh(); toast('Listing hidden'); },
  copyLink: async a => { await copy(postUrl(byId(a.dataset.id))); closeLayers(); toast('Link copied'); },
  web: () => { closeLayers(); toast('Opens the listing on craigslist.org (not in this prototype)'); },
  vote: () => { closeLayers(); toast('Voted for best-of (simulated)'); },
  flag: () => { closeLayers(); toast('Flagged for review (simulated)'); },
  toast: a => toast(a.dataset.msg),
  theme: a => setTheme(a.dataset.theme),
  resetData: () => { try { Object.keys(localStorage).filter(k => k.startsWith('cl.') && k !== 'cl.theme' && k !== 'cl.intro').forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ } location.reload(); },
  simulateReturn: () => { S.searches = seedSearches(); store('searches2', S.searches); location.reload(); },
};
async function copy(text) { try { await navigator.clipboard.writeText(text); } catch (e) { /* clipboard blocked: the toast still confirms the intent */ } }

document.addEventListener('click', e => {
  const close = e.target.closest('[data-close]');
  if (close) { const w = close.closest('#layer > *'); if (w?.classList.contains('sheet-wrap')) closeSheet(w); else if (w) { w.remove(); if (!layer.children.length) { setInert(false); opener?.focus?.({ preventScroll: true }); } } return; }
  const a = e.target.closest('[data-action]');
  if (!a || !a.dataset.action || !ACTIONS[a.dataset.action]) return;
  if (a.tagName === 'A' && a.getAttribute('href') === '#') e.preventDefault();
  ACTIONS[a.dataset.action](a, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && layer.lastChild) { const w = layer.lastChild; if (w.classList.contains('sheet-wrap')) closeSheet(w); else { w.remove(); if (!layer.children.length) setInert(false); } }
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.form === 'search') { runSearch($('#q', f).value, topScreen().params.sub); return; }
  if (f.dataset.form === 'signin') {
    const v = $('input', f).value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { $('.err', f).textContent = 'Enter an email address, for example name@example.com.'; return; }
    S.signedIn = true; const id = f.dataset.id; closeLayers(); push('chat', { id }); return;
  }
  if (f.dataset.form === 'chat') {
    const s = screenOf(f), l = byId(s.params.id), i = $('input[name=m]', f), text = i.value.trim();
    if (!text) return;
    (S.chats[l.id] ||= []).push({ text, t: nowTime() });
    i.value = ''; s.sync();
    const firstQuick = $('.quick', s.el).hidden;
    $('.thread', s.el).innerHTML = threadHTML(l); $('.quick', s.el).hidden = false;
    const b = $$('.bubble', s.el).at(-1), dl = $('.delivered', s.el);
    if (b) anim(b, [{ transform: 'translateY(56px) scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { d: 480, e: POP }).then(x => x?.cancel());
    if (dl) anim(dl, [{ opacity: 0 }, { opacity: 1 }], { d: 200, delay: 320, e: 'ease-out' }).then(x => x?.cancel());
    if (firstQuick) $$('.quick button', s.el).forEach((q, k) => anim(q, [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { d: 380, delay: 200 + 60 * k, e: POP }).then(x => x?.cancel()));
    const sc = $('.chat-scroll', s.el); sc.scrollTo({ top: sc.scrollHeight, behavior: RM.matches ? 'auto' : 'smooth' });
    refresh('messages');
  }
});

/* ---------- Appearance and fit ---------- */
function setTheme(t) {
  S.theme = t; store('theme', t);
  if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  $$('[data-action="theme"]').forEach(b => b.setAttribute('aria-checked', b.dataset.theme === t));
}
function fit() {
  const framed = matchMedia('(min-width: 760px) and (min-height: 600px)').matches;
  device.style.zoom = framed ? Math.min(1, (innerHeight - 48) / 892).toFixed(3) : '';
}
addEventListener('resize', fit);

/* iOS keyboard: Safari pans the page to reveal a focused field, which pushes fixed headers off screen.
   Pin the app to the visual viewport instead, so the chat header and listing stay on top and only the thread shrinks. */
if (window.visualViewport) {
  const vv = visualViewport;
  const pin = () => {
    if (matchMedia('(min-width: 760px) and (min-height: 600px)').matches) { device.style.height = ''; device.style.top = ''; return; }
    device.style.height = vv.height + 'px';
    device.style.top = vv.offsetTop + 'px';
    device.classList.toggle('kb', innerHeight - vv.height > 120);
  };
  vv.addEventListener('resize', pin); vv.addEventListener('scroll', pin); pin();
  document.addEventListener('focusin', e => { if (e.target.matches('input, textarea')) setTimeout(() => { window.scrollTo(0, 0); pin(); }, 60); });
}

setTheme(S.theme); fit();
ensureRoot('home'); afterNav(topScreen());
history.replaceState({ cl: 1 }, '');

/* On phones there is no side panel, so the first visit opens a short notice about what this is. */
if (!matchMedia('(min-width: 760px) and (min-height: 600px)').matches && !load('intro', false)) {
  openSheet(`<div class="sheet-body signin intro">
    <h3>Concept prototype</h3>
    <p>A redesign of the Craigslist iOS app, made for a Livefront design challenge. Not affiliated with craigslist.</p>
    <p>Try searching "chair", refining with Filters, opening a listing and contacting the seller. Listings are illustrative and nothing you type is sent.</p>
    <button class="btn-primary wide" data-close>Start</button>
    <p class="footnote">Tip: Share › Add to Home Screen runs it full screen.</p>
  </div>`, { label: 'About this prototype' });
  store('intro', true);
}

/* Warm the photo cache after the first screen, so cards and gallery slides never show a blank frame. */
window.addEventListener('load', () => setTimeout(() => {
  const keep = window.__photos = [];
  [...new Set(['map', ...L.flatMap(l => l.photos)])].forEach(ph => { const im = new Image(); im.decoding = 'async'; im.src = `img/${ph}.jpg`; keep.push(im); });
}, 800));
