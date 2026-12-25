// Compiles content/ into mobile/src/assets/content.json and validates it. Exits 1 on any error.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SOURCES, UDDA, BHUTA, JAIN, JAIN_SA, HISTORIC } from '../content/yakshinis.mjs';
import { TREE, KAMARATNA, COMPILED } from '../content/books.mjs';
import { sectionsFor, fruitOf, meaningOf, GROUPS, COMMON_ARTICLES } from '../content/guide.mjs';
import { ARTICLES, SHLOKAS, MISSING_TEXTS, DICTIONARY } from '../content/library.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VERSION = 6; // bump after changing content so installed apps re-seed
const REVIEWED = '2026-12-18';
const TARGET = 3000;

// The 50 profile sections requested for every yakshini.
const SECTIONS = ['యక్షిణి పరిచయం','సంస్కృత నామం','తెలుగు నామం','నామార్థం','ఇతర నామాలు','చారిత్రక నేపథ్యం','పురాణ సంబంధాలు','తాంత్రిక సంప్రదాయ నేపథ్యం','మూలగ్రంథాల పరిచయం','గ్రంథాలలోని ప్రస్తావనలు','సంబంధిత దేవతా సంప్రదాయాలు','యక్షగణ సంబంధాలు','యక్షరాజు సంబంధిత సంప్రదాయాలు','శక్తి తత్త్వ వివరణ','స్వరూప లక్షణాలు','ప్రతిమా లక్షణాలు','వస్త్రాలు మరియు ఆభరణాలు','ఆయుధాలు మరియు ప్రతీకలు','వాహనం','ధ్యాన శ్లోకాలు','మూలమంత్రాలు','బీజాక్షరాలు','మంత్ర పదార్థాలు','మంత్ర జప సంప్రదాయం','స్తోత్రాలు','కవచాలు','హృదయ మంత్రాలు','నామావళులు','యంత్ర సంప్రదాయం','యంత్ర నిర్మాణ వివరణ','పూజా విధానాలు','సంప్రదాయ సాధనా విధానాలు','జప విధానం','ధ్యాన విధానం','సంకల్ప సంప్రదాయం','ఆవాహన సంప్రదాయం','సంప్రదాయ నైవేద్యాలు','సాధనా నియమాలు','గురు-శిష్య పరంపర','దీక్షా సంప్రదాయం','సాధనా అర్హతలు','ఆచార వ్యవస్థ','ప్రాంతీయ భేదాలు','ఇతర యక్షిణులతో పోలిక','ఆధ్యాత్మిక ప్రతీకాత్మకత','తాత్విక విశ్లేషణ','పరిశోధనాత్మక విశ్లేషణ','ప్రాచీన మరియు ఆధునిక వివరణల మధ్య తేడాలు','అపోహలు మరియు వాస్తవాలు','మూలగ్రంథాల గ్రంథసూచి'];
const UGRA = new Set([2, 4, 10, 14, 23, 32]);
const BIJA = { Om: 'ఓం', Hrim: 'హ్రీం', Shrim: 'శ్రీం', Klim: 'క్లీం', Aim: 'ఐం', Drim: 'ద్రీం', Dram: 'ద్రాం', Hum: 'హుం', Phat: 'ఫట్' };

const words = (s) => s.split(/\s+/).filter((w) => /[\u0C00-\u0C7F]/.test(w)).length;

function entry(base, pairs) {
  const sections = pairs.filter(([, body]) => body);
  for (const [t] of sections) if (!SECTIONS.includes(t)) throw new Error(`unknown section ${t}`);
  const have = new Set(sections.map(([t]) => t));
  sections.sort((a, b) => SECTIONS.indexOf(a[0]) - SECTIONS.indexOf(b[0]));
  const wordCount = sections.reduce((n, [, b]) => n + words(b), 0);
  return { ...base, sections, missing: SECTIONS.filter((t) => !have.has(t)), wordCount, complete: wordCount >= TARGET && have.size === SECTIONS.length };
}
const bib = (ids) => ids.map((id) => `• ${SOURCES[id].title}${SOURCES[id].url ? `\n  ${SOURCES[id].url}` : ''}\n  (${SOURCES[id].kind}; పరిశీలన తేదీ ${REVIEWED})`).join('\n');

const entries = [];

UDDA.forEach(([te, sa, iast, meaning, mantra, mte, msa, rite, boon], i) => {
  const n = i + 1;
  const sources = ['hinduonline', 'manidvipa', 'wikipedia'];
  const bijas = mantra ? [...new Set(mantra.split(/[ .]+/).filter((w) => BIJA[w]).map((w) => BIJA[w]))] : [];
  entries.push(entry({
    id: `u${n}`, n, te, sa, iast, meaning, tradition: 'uddamara', level: UGRA.has(n) ? 5 : 4, sources,
    status: mantra ? 'secondary' : 'name-only', region: '', imageId: '',
    mantra: mantra ? { kind: 'udda', printed: mantra, te: mte, sa: msa } : null,
  }, [
    ['యక్షిణి పరిచయం', `${te} యక్షిణి ఉడ్డామరేశ్వర తంత్రానికి ఆపాదించబడే 36 యక్షిణుల జాబితాలో ${n}వది.`],
    ['సంస్కృత నామం', `${sa} (${iast})`], ['తెలుగు నామం', `${te} యక్షిణి`], ['నామార్థం', `${meaning}. (నామం ఆధారంగా సంపాదక వివరణ)`],
    ['మూలగ్రంథాల పరిచయం', 'ఉడ్డామరేశ్వర తంత్రం. ముద్రిత సంస్కృత ప్రతి ఈ విడతలో పరిశీలించబడలేదు; వివరాలు వెబ్ సారాంశాల నుంచి.'],
    ['మూలమంత్రాలు', mantra ? `${msa}\n${mte}\n\nముద్రిత పాఠం: ${mantra}` : ''],
    ['బీజాక్షరాలు', bijas.join(', ')],
    ['సంప్రదాయ సాధనా విధానాలు', `గ్రంథ సారాంశ వర్ణన (ఆచరణ సూచన కాదు): ${rite}`],
    ['గ్రంథాలలోని ప్రస్తావనలు', `ఫలశ్రుతి: ${boon}`],
    ['దీక్షా సంప్రదాయం', UGRA.has(n) ? 'స్థాయి 5: ఉగ్ర విధి. అనుభవజ్ఞ గురుపరంపర లేకుండా ఆచరించరాదు.' : 'స్థాయి 4: గురుదీక్ష తప్పనిసరి.'],
    ['ప్రాంతీయ భేదాలు', n === 27 ? 'ఈ స్థానంలో ఒక జాబితా "అప్సర", మరొకటి "ధనయక్షిణి" అని ఇస్తుంది.' : ''],
    ['పరిశోధనాత్మక విశ్లేషణ', mantra ? 'మంత్ర పాఠం ఒకే ఒక వెబ్ ఆధారం నుంచి. తెలుగు, దేవనాగరి రూపాలు మా లిప్యంతరీకరణ; సంస్కృత ప్రతితో సరిచూడవలసి ఉంది.' : 'నామం జాబితాలలో కనిపిస్తుంది; స్వతంత్ర మంత్రం లభించిన ఆధారంలో లేదు.'],
    ['మూలగ్రంథాల గ్రంథసూచి', bib(sources)],
  ]));
});

BHUTA.forEach(([te, sa, iast, mantraEn, rite, boon, meaning], i) => {
  entries.push(entry({
    id: `b${i + 1}`, n: i + 1, te, sa, iast, meaning, tradition: 'bhutadamara', level: 4, sources: ['e84000'],
    status: 'translation', region: '', imageId: '', mantra: { kind: 'bhuta', printed: mantraEn, te: '', sa: '' },
  }, [
    ['యక్షిణి పరిచయం', `${te} భూతడామర తంత్రం (బౌద్ధ పాఠం) అధ్యాయం 17లో వజ్రధరునికి హృదయమంత్రం సమర్పించే ఎనిమిది యక్షిణులలో ${i + 1}వది.`],
    ['సంస్కృత నామం', `${sa} (${iast})`], ['తెలుగు నామం', `${te} యక్షిణి`], ['నామార్థం', `${meaning}. (సంపాదక వివరణ)`],
    ['మూలగ్రంథాల పరిచయం', 'The Bhūtaḍāmara Tantra, Toh 747 (84000 అనువాదం).'],
    ['గ్రంథాలలోని ప్రస్తావనలు', `ఫలశ్రుతి: ${boon}`],
    ['మూలమంత్రాలు', `హృదయమంత్రం యొక్క 84000 ఆంగ్ల అనువాదం:\n${mantraEn}\n(సంస్కృత మూలరూపం ఈ విడతలో సరిచూడలేదు.)`],
    ['సంప్రదాయ సాధనా విధానాలు', `17.${i + 2} వర్ణన (ఆచరణ సూచన కాదు): ${rite}`],
    ['దీక్షా సంప్రదాయం', 'స్థాయి 4: వజ్రయాన దీక్షా పరంపరకు చెందిన విధానం.'],
    ['ఇతర యక్షిణులతో పోలిక', `ఉడ్డామర 36 జాబితాలో సమాన నామాలుండవచ్చు; మంత్రం, విధానం వేరు. రెంటినీ కలపలేదు.`],
    ['మూలగ్రంథాల గ్రంథసూచి', bib(['e84000'])],
  ]));
});

JAIN.forEach(([tirth, yaksha, dig, shv, iastDig, iastShv, vahana], i) => {
  const same = dig === shv;
  entries.push(entry({
    id: `j${i + 1}`, n: i + 1, te: dig, sa: JAIN_SA[i], iast: iastDig, meaning: `${tirth} తీర్థంకరుని శాసన యక్షిణి`, tradition: 'jain',
    level: 2, sources: ['jainpedia'], status: 'scholarly', region: '', imageId: i === 21 ? 'ambika' : '', mantra: null,
  }, [
    ['యక్షిణి పరిచయం', `${i + 1}వ తీర్థంకరుడు ${tirth} శాసన యక్షిణి ${dig} (దిగంబర సంప్రదాయం).`],
    ['సంస్కృత నామం', `${JAIN_SA[i]} (${iastDig})`], ['తెలుగు నామం', dig],
    ['ఇతర నామాలు', same ? '' : `శ్వేతాంబర సంప్రదాయంలో: ${shv} (${iastShv})`],
    ['సంబంధిత దేవతా సంప్రదాయాలు', `సహచర యక్షుడు: ${yaksha}. తీర్థంకరుడు: ${tirth}.`],
    ['వాహనం', vahana],
    ['ప్రతిమా లక్షణాలు', i === 0 ? 'జైన శిల్పాలలో చక్రాలు ధరించి, గరుడారూఢగా చూపబడుతుంది.' : i === 21 ? 'సింహవాహనం, మామిడి గుచ్ఛం, పిల్లలు అంబిక యొక్క ప్రసిద్ధ లక్షణాలు (సాధారణ ప్రతిమాశాస్త్ర సమాచారం).' : i === 22 ? 'శిరస్సుపై సర్పఫణాలు పద్మావతి యొక్క ప్రసిద్ధ లక్షణం (సాధారణ ప్రతిమాశాస్త్ర సమాచారం).' : ''],
    ['ప్రాంతీయ భేదాలు', 'దిగంబర, శ్వేతాంబర గ్రంథాల మధ్య నామ, వాహన, భుజ సంఖ్యలలో భేదాలు సాధారణం.'],
    ['మూలగ్రంథాల గ్రంథసూచి', bib(['jainpedia'])],
  ]));
});

HISTORIC.forEach(([id, te, sa, iast, tradition, meaning, about, region, imageId], i) => {
  entries.push(entry({
    id, n: i + 1, te, sa, iast, meaning, tradition, level: 1, sources: ['general'], status: 'unchecked', region, imageId, mantra: null,
  }, [
    ['యక్షిణి పరిచయం', about], ['సంస్కృత నామం', sa ? `${sa} (${iast})` : ''], ['తెలుగు నామం', te], ['నామార్థం', meaning],
    ['ప్రాంతీయ భేదాలు', region], ['మూలగ్రంథాల గ్రంథసూచి', bib(['general'])],
  ]));
});

// ---- printed compilations ----
// Telugu (U+0C00) and Devanagari (U+0900) are parallel Unicode blocks.
const toDeva = (s) => s.replace(/ఓం/g, 'ॐ').replace(/[\u0C00-\u0C7F]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x300));
const toTelugu = (s) => s.replace(/ॐ/g, 'ఓం').replace(/[\u0900-\u0963]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x300));
const VOW = { अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū', ऋ: 'ṛ', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' };
const SIGN = { 'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', '्': '' };
const CONS = Object.fromEntries('क:k ख:kh ग:g घ:gh ङ:ṅ च:c छ:ch ज:j झ:jh ञ:ñ ट:ṭ ठ:ṭh ड:ḍ ढ:ḍh ण:ṇ त:t थ:th द:d ध:dh न:n प:p फ:ph ब:b भ:bh म:m य:y र:r ल:l व:v श:ś ष:ṣ स:s ह:h'.split(' ').map((p) => p.split(':')));
const toIast = (s) => {
  let out = '';
  const chars = [...s];
  chars.forEach((c, i) => {
    if (CONS[c]) out += CONS[c] + (chars[i + 1] in SIGN ? '' : 'a');
    else out += VOW[c] ?? SIGN[c] ?? (c === 'ं' ? 'ṃ' : c === 'ः' ? 'ḥ' : c === ' ' ? ' ' : '');
  });
  return out.charAt(0).toUpperCase() + out.slice(1);
};
const pair = (te) => ({ te, sa: toDeva(te) });
const UGRA_NOTE = 'స్థాయి 5: ఉగ్ర విధి. అనుభవజ్ఞ గురుపరంపర లేకుండా ఆచరించరాదు.';
const LEVEL4 = 'స్థాయి 4: గురుదీక్ష తప్పనిసరి.';

function bookEntry({ id, n, te, sa, tradition, mantras, variants = [], fruit, rite, ugra, cite, sources, extra = [] }) {
  const all = [...mantras, ...variants];
  const bijas = [...new Set(all.flatMap((m) => m.te.split(' ')).filter((w) => Object.values(BIJA).includes(w)))];
  const show = (l) => l.map((m) => `${m.te}\n${m.sa}`).join('\n\n');
  entries.push(entry({
    id, n, te, sa, iast: toIast(sa), meaning: `ఫలశ్రుతి: ${fruit}`, tradition, level: ugra ? 5 : 4, sources,
    status: 'book', region: '', imageId: '',
    mantra: mantras.length ? { kind: 'book', te: mantras[0].te, sa: mantras[0].sa, printed: '', list: mantras, variants, cite } : null,
  }, [
    ['యక్షిణి పరిచయం', `${te} యక్షిణి సాధన ${cite} లో నమోదై ఉంది.`],
    ['సంస్కృత నామం', `${sa} (${toIast(sa)})`], ['తెలుగు నామం', `${te} యక్షిణి`],
    ['మూలగ్రంథాల పరిచయం', 'ముద్రిత ఆధునిక సంకలన గ్రంథం. అది ప్రాచీన తంత్రాలను ఉటంకిస్తుంది; ఆ మూల తంత్ర ప్రతులు ఇక్కడ విడిగా పరిశీలించబడలేదు.'],
    ['గ్రంథాలలోని ప్రస్తావనలు', `ఫలశ్రుతి: ${fruit}. (గ్రంథ కథనం; హామీ కాదు)`],
    ['మూలమంత్రాలు', mantras.length ? show(mantras) + (variants.length ? `\n\nపాఠభేదం:\n${show(variants)}` : '') : ''],
    ['బీజాక్షరాలు', bijas.join(', ')],
    ['సంప్రదాయ సాధనా విధానాలు', `గ్రంథ సారాంశ వర్ణన (ఆచరణ సూచన కాదు): ${rite}`],
    ['దీక్షా సంప్రదాయం', ugra ? UGRA_NOTE : LEVEL4],
    ...extra,
    ['పరిశోధనాత్మక విశ్లేషణ', 'పాఠం ముద్రిత పుట చిత్రం నుంచి AI చదివి టైపు చేసింది; రెండవ లిపి యాంత్రిక లిప్యంతరీకరణ. గ్రంథంతో సరిచూడవలసి ఉంది.'],
    ['మూలగ్రంథాల గ్రంథసూచి', `${bib(sources)}\n\nపుటలు: ${cite}`],
  ]));
}

TREE.forEach(([te, sa, tree, main, alt, pd, pm, fruit, rite, verse], i) => {
  const cite = [pm ? `మేడవరపు, పు. ${pm}` : '', `దీక్షిత్, పు. ${pd}`].filter(Boolean).join('; ');
  bookEntry({
    id: `t${i + 1}`, n: i + 1, te, sa, tradition: 'tree', mantras: main.map(pair), variants: alt.map(pair), fruit, rite: `${rite} (వృక్షం: ${tree})`, cite,
    sources: pm ? ['medavarapu', 'dixit'] : ['dixit'],
    extra: [['ధ్యాన శ్లోకాలు', verse ? `దత్తాత్రేయ తంత్ర శ్లోకం (మేడవరపు ఉటంకించినది):\n${verse}` : '']],
  });
});
KAMARATNA.forEach(([te, sa, page, mantra, fruit, rite, ugra], i) => {
  bookEntry({ id: `k${i + 1}`, n: i + 1, te, sa, tradition: 'kamaratna', mantras: mantra ? [{ sa: mantra, te: toTelugu(mantra) }] : [], fruit, rite, ugra, cite: `దీక్షిత్, పు. ${page} (కామరత్న విధి)`, sources: ['dixit'] });
});
COMPILED.forEach(([te, sa, book, page, mantras, fruit, rite, ugra], i) => {
  bookEntry({
    id: `c${i + 1}`, n: i + 1, te, sa, tradition: 'compiled', fruit, rite, ugra,
    mantras: mantras.map((m) => (book === 'm' ? pair(m) : { sa: m, te: toTelugu(m) })),
    cite: `${book === 'm' ? 'మేడవరపు' : 'దీక్షిత్'}, పు. ${page}`, sources: [book === 'm' ? 'medavarapu' : 'dixit'],
  });
});

// Every profile gets Rishipeetam's full text; no source citations reach the app.
const fruits = Object.fromEntries(entries.map((e) => [e.id, fruitOf(e)]));
for (const e of entries) {
  e.sections = sectionsFor(e, fruits);
  e.meaning = meaningOf(e);
  e.wordCount = e.sections.reduce((n, [, body]) => n + words(body), 0);
  delete e.missing; delete e.complete; delete e.status;
  e.sources = [];
  if (e.mantra) delete e.mantra.cite;
}
// Only public-domain (CC0) photographs are bundled, so no credit line is required.
const meta = JSON.parse(fs.readFileSync(path.join(root, 'assets/images/photos/meta.json'), 'utf8'));
const images = Object.fromEntries(Object.entries(meta).filter(([, m]) => /CC0/i.test(m.license)));
for (const e of entries) if (!images[e.imageId]) e.imageId = '';
const captions = {
  didarganj: ['దీదర్‌గంజ్ యక్షి', 'మెరుగుపెట్టిన ఇసుకరాయి; కుడిచేతిలో చామరం; బరువైన ఆభరణాలు.', 'museum'],
  sanchi: ['సాంచీ యక్షి (శాలభంజిక)', 'చెట్టుకొమ్మ పట్టుకున్న వంపు భంగిమ; సాంచీ స్తూప తోరణ శిల్పం.', 'museum'],
  ambika: ['కూష్మాండిని (అంబిక), కర్ణాటక, సుమారు 900', 'నేమినాథుని శాసన యక్షిణి దిగంబర శిల్పరూపం.', 'museum'],
  hariti: ['హారీతి, 2–3 శతాబ్దాలు', 'పిల్లలతో సంబంధమున్న బౌద్ధ మాతృదేవత.', 'museum'],
};
const gallery = Object.entries(images).map(([id, m]) => ({ id, te: captions[id][0], note: captions[id][1] }));

const out = {
  version: VERSION, reviewed: REVIEWED, groups: GROUPS, entries, gallery,
  articles: [...ARTICLES, ...COMMON_ARTICLES].map(([id, section, title, level, body]) => ({ id, section, title, level, body })),
  shlokas: SHLOKAS.map(([id, te, ref, sa, teLines, meaning, status]) => ({ id, te, sa, teLines, meaning })),
  dictionary: DICTIONARY.map(([te, sa, meaning], i) => ({ id: `d${i}`, te, sa, meaning })),
};

// ---- validation ----
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const count = (t) => entries.filter((e) => e.tradition === t).length;
check(count('uddamara') === 36, 'Uddamara list must have 36');
check(count('bhutadamara') === 8, 'Bhutadamara list must have 8');
check(count('jain') === 24 && JAIN_SA.length === 24, 'Jain list must have 24');
check(count('tree') === 12, 'Tree list must have 12');
check(count('kamaratna') === 23, 'Kamaratna list must have 23');
check(count('compiled') === COMPILED.length, 'Compiled list');
for (const e of entries.filter((x) => x.mantra?.kind === 'book')) {
  for (const m of [...e.mantra.list, ...e.mantra.variants]) {
    check(/^[\u0C00-\u0C7F ]+$/.test(m.te), `${e.id}: Telugu mantra has stray characters: ${m.te}`);
    check(/^[\u0900-\u097F ]+$/.test(m.sa), `${e.id}: Devanagari mantra has stray characters: ${m.sa}`);
  }
}
check(new Set(entries.map((e) => e.id)).size === entries.length, 'duplicate id');
for (const t of ['uddamara', 'bhutadamara', 'tree', 'kamaratna', 'compiled']) {
  const names = entries.filter((e) => e.tradition === t).map((e) => e.te);
  check(new Set(names).size === names.length, `duplicate name in ${t}`);
}
for (const e of entries) {
  check(/[\u0C00-\u0C7F]/.test(e.te), `${e.id}: Telugu name`);
  check(!e.sa || /[\u0900-\u097F]/.test(e.sa), `${e.id}: Sanskrit name`);
  check(!e.imageId || images[e.imageId], `${e.id}: missing image`);
  if (e.mantra?.kind === 'udda') {
    check(/^[\u0C00-\u0C7F ]+$/.test(e.mantra.te), `${e.id}: Telugu mantra has stray characters`);
    check(/^[\u0900-\u097F ]+$/.test(e.mantra.sa), `${e.id}: Devanagari mantra has stray characters`);
    check(e.mantra.te.split(' ').length === e.mantra.sa.split(' ').length, `${e.id}: mantra word count differs between scripts`);
  }
}
for (const id of Object.keys(images)) check(fs.existsSync(path.join(root, 'mobile/src/assets/photos', `${id}.jpg`)), `photo ${id}`);
for (const a of out.articles) check(a.body, `article ${a.id}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

fs.writeFileSync(path.join(root, 'mobile/src/assets/content.json'), JSON.stringify(out));
const total = entries.reduce((n, e) => n + e.wordCount, 0);
const counts = entries.map((e) => e.wordCount);
console.log(`entries ${entries.length} | mantras ${entries.filter((e) => e.mantra).length} | articles ${out.articles.length} | photos ${gallery.length}`);
console.log(`profile Telugu words: total ${total}, min ${Math.min(...counts)}, max ${Math.max(...counts)}; average ${Math.round(total / entries.length)}`);
console.log(`article Telugu words: ${out.articles.reduce((n, a) => n + words(a.body), 0)}`);

// Deliverable: master catalogue as a spreadsheet-friendly file.
const csv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
fs.mkdirSync(path.join(root, 'database'), { recursive: true });
fs.writeFileSync(path.join(root, 'database/master-catalogue.csv'), '﻿' + [
  ['id', 'telugu', 'sanskrit', 'iast', 'tradition', 'telugu_words'],
  ...entries.map((e) => [e.id, e.te, e.sa, e.iast, e.tradition, e.wordCount]),
].map((r) => r.map(csv).join(',')).join('\r\n'));
