/* 出版流通ゲームの計算部分。画面とは分けてある。node からも読める。 */
const GEN = ['文芸', '暮らし', 'ビジネス', '絵本'];
const STORES = [
  { name: 'まちの本屋', kind: '駅前の小さな店', size: 26, pref: [1.25, 1.15, .6, 1.1], at: [5, 11.2], j: [2] },
  { name: '大型店', kind: 'ターミナル駅の5階建て', size: 58, pref: [1, 1, 1.2, .8], at: [11.5, 7], j: [1, 3] },
  { name: '郊外店', kind: '駐車場のある家族向け', size: 34, pref: [.7, 1.2, .8, 1.5], at: [11.5, 2], j: [1] },
  { name: '大学前店', kind: '学生と先生の店', size: 28, pref: [1.3, .6, 1.4, .3], at: [9.5, 4.5], j: [0, 1] }];
const HUB = { at: [8.2, 9.5], j: [2, 3] }, CROSS = [[5, 4.5], [11.5, 4.5], [5, 9.5], [11.5, 9.5]];
// 町の道路に沿った最短の道。交差点を通る点の列を返す
const hop = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), roads = {};
function road(a, b) { const id = a.at + '|' + b.at; if (roads[id]) return roads[id]; let best = null;
  for (const i of a.j) for (const j of b.j) { const k = hop(a.at, CROSS[i]) + hop(CROSS[i], CROSS[j]) + hop(CROSS[j], b.at); if (!best || k < best.k) best = { k, p: [a.at, CROSS[i], ...(CROSS[i][0] != CROSS[j][0] && CROSS[i][1] != CROSS[j][1] ? [[CROSS[i][0], CROSS[j][1]]] : []), ...(i == j ? [] : [CROSS[j]]), b.at] } } return roads[id] = best }
// 部数は1,000部単位。金額も実際の桁に近づけてある
const K = { year: 12, gen: 34, unit: 1000, price: [1400, 1800, 2200], priceF: [1.14, 1, .84], plan: 300000, setup: 350000, reset: 450000, unitPrint: 220, seisho: .68, tori: .09, shop: .23, adMax: 1500000,
  delay: 2, toriFix: 300000, shopFix: 220000, wage: 100000, pay: 100000, per: 3, longKm: 26, cap: 4000, trucks: 3, km: 7000, truckBase: 50000, refurb: 60, pulp: 5, keep: 3,
  cash: { pub: 15000000, tori: 2000000, shop: 1600000 }, time: 12, days: 30, avgRet: .332 };
const TITLES = [
  ['海鳴りの郵便局', '夜を編むひと', '七月の標本箱', '名前のない喫茶店', '雨の日だけの約束', '遠い灯台の話'],
  ['ひとり鍋の記録', '縁側の片づけ帖', '台所で朝を待つ', '小さな庭の一年', '繕いものの時間', '味噌と暮らす'],
  ['会議を半分にする', '値段のつけかた', '続ける会社の習慣', '聞く力の設計図', '小商いのはじめ方', '数字が苦手な経営者へ'],
  ['くまのひっこし', 'おつきさまのパン', 'ねむれないきしゃ', 'かさをさすねこ', 'どんぐりゆうびん', 'そらいろのながぐつ']];
const AUTH = ['水野ゆう', '北原たまき', '森下一平', '青井ちか', '芹沢けん', '小川みお', '藤代はる', '真鍋そら'];
const MOOD = ['泣ける', '笑える', '静かな', '役に立つ'];
const EVENTS = [ // 1か月目は10月
  { t: '開店', d: '新しい町の1か月目。まずは流れをつかみましょう。' },
  { t: '読書週間', d: '本屋に来る人が増え、全体の需要が2割上がります。', k: 'week' },
  { t: '贈りものの季節', d: '絵本の需要が1.8倍になります。', k: 'gift' },
  { t: '運賃が上がった', d: '燃料代と人手不足で、輸送費が今月から大きく上がります。', k: 'fuel' },
  { t: '著者がテレビに出た', d: '3か月以上前の1冊に、とつぜん注文が集まります。', k: 'tv' },
  { t: '新聞の書評に載った', d: '先月出た本のうち1冊が書評に。今月の需要が2倍になります。', k: 'review' },
  { t: '新生活', d: 'ビジネスと暮らしの本の需要が3割上がります。', k: 'new' },
  { t: '静かな月', d: '大きな出来事はありません。棚と在庫を整える好機です。' },
  { t: '新聞の書評に載った', d: '先月出た本のうち1冊が書評に。今月の需要が2倍になります。', k: 'review' },
  { t: '昔の本が話題に', d: '3か月以上前の1冊がSNSで広まり、注文が集まります。', k: 'tv' },
  { t: '夏休み', d: '文芸と絵本の需要が3割上がります。', k: 'summer' },
  { t: '読書の秋', d: '本屋に来る人が増え、全体の需要が2割上がります。', k: 'week' }];
const FREE = [0, 3, 4, 5, 7, 8, 9], evt = m => { if (m < 12 || !FREE.includes(m % 12)) return EVENTS[m % 12]; return [{ t: '静かな月', d: '大きな出来事はありません。棚と在庫を整える好機です。' }, EVENTS[4], EVENTS[5], EVENTS[9]][(m * 7 + Math.floor(m / 12) * 5) % 4] };
const cal = m => (m + 9) % 12 + 1, season = m => [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][cal(m) - 1]; // 0春 1夏 2秋 3冬
/* 1年の出版計画。選んだ分野を中心に、発売する月の出来事に合う企画を選ぶ */
function yearPlan(G, g) { const o = {}; let n = G.works.map(w => w.due); const BON = { gift: [1, 1, 1, 1.6], new: [1, 1.3, 1.3, 1], summer: [1.3, 1, 1, 1.3], week: [1.2, 1.2, 1.2, 1.2] };
  for (let m = G.m; m < Math.min(G.m + 12, G.pitches.length); m++) { const busy = n.filter(d => d > m).length; if (busy >= G.ed * K.per) { o[m] = -1; continue } const P = G.pitches[m], sc = P.map(p => (p.lo + p.hi) / 2 * (g < 0 ? 1 : p.g == g ? 2.2 : 1) * (BON[evt(m + p.lead).k]?.[p.g] || 1)); o[m] = sc.indexOf(Math.max(...sc)); n.push(m + P[o[m]].lead) } return o }
const EV = G => G.quiet ? {} : evt(G.m);

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const R5 = n => Math.round(n / 500) * 500, RK = n => Math.round(n / 1000) * 1000, sum = a => a.reduce((x, y) => x + y, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const BK = (G, i) => G.books.find(b => b.id == i);
/* 題名は組み合わせで作り、町が続くかぎり新しい本が出る */
const WD = [[['坂の上', '硝子窓', '十一月', '最終列車', '川向こう', '眠れない町', '白い犬', '屋根裏', '北の港', '午前二時', '失くした靴', '月曜日', '古い鍵'], ['写真館', '図書室', '手紙', '合言葉', '観覧車', '地図', '伝言板', '音楽室', '日記', '切符', '庭師']],
  [['週末', '朝いちばん', '小さな台所', '祖母', 'ひとり分', '雨の日', '針と糸', '野菜', '道具', '窓辺', '旅先', '十分間', '器'], ['ごはん', '手しごと', '覚え書き', '整え方', '楽しみ', 'おやつ', '暦', 'しまい方', '育て方', '選び方', '話']],
  [['新人', '現場', '小さな店', '断る', '伝わる', '任せる', '数字', '採用', '値上げ', '段取り', 'メール', '習慣', '交渉'], ['の教科書', 'の技術', 'の順番', 'の考え方', 'のしくみ', 'のコツ', 'の失敗学', 'の設計', 'の見直し', 'の言葉', 'の時間割']],
  [['うさぎ', 'たぬき', 'ゆきだるま', 'ちいさなおに', 'かえる', 'もぐら', 'ペンギン', 'こぐま', 'ねずみ', 'きつね', 'あひる', 'はりねずみ', 'おばけ'], ['のおつかい', 'のパンやさん', 'のでんわ', 'のおふろ', 'のたからばこ', 'のゆうえんち', 'のおひるね', 'のてがみ', 'のかくれんぼ', 'のおべんとう', 'のうみ']]];
const nameOf = (g, n) => { if (g == 3 && typeof ehNm == 'function') return ehNm(n); const [A, B] = WD[g], t = A.length * B.length, i = n * 47 % t, k = Math.floor(n / t); return A[i % 13] + (g < 2 ? 'の' : '') + B[i % 11] + (k ? ` ${k + 1}` : '') };
/* 先の月の企画、流行、お客さん、経済を、必要な分だけ足す */
function extend(G) { G.used = G.used || [0, 0, 0, 0]; while (G.due.length < G.m + 24) { G.due.push(0); G.shopDue.push(0) }
  while (G.pitches.length < G.m + 16) { const m = G.pitches.length, r = rng(G.seed ^ Math.imul(m + 7, 2654435761)), pick = a => a[Math.floor(r() * a.length)], mk = g => { const life = 1700 + Math.pow(r(), 1.4) * 5600, w = .22 + r() * .2, bias = 1 + (r() - .5) * .35; return { title: nameOf(g, G.used[g]++), g, author: pick(AUTH), life, lo: R5(life * bias * (1 - w)), hi: R5(life * bias * (1 + w)), lead: 6 + Math.floor(r() * 4), ad: pick([.65, 1, 1.4]), mood: g == 2 ? 3 : g == 1 ? pick([2, 3]) : pick([0, 1, 2]), short: r() < .5, hue: Math.floor(r() * 4), m } }, gs = [0, 1, 2, 3].sort(() => r() - .5);
    G.pitches.push(gs.slice(0, 3).map(mk)); G.others.push([mk(gs[3]), mk(Math.floor(r() * 4))]); G.trend.push(G.trend[m - 1].map(t => clamp(t + (1 - t) * .08 + (r() - .5) * .5, .65, 1.4)));
    G.customers.push([...Array(5)].map(() => { const g = Math.floor(r() * 4), q = r(); return { g, r: q, short: r() < .5, face: Math.floor(r() * 6), miss: r(), mood: g == 2 ? 3 : g == 1 ? (q < .5 ? 2 : 3) : Math.floor(q * 3) } }));
    const e = G.eco[m - 1], f = (v, c, w, a, b) => clamp(v + (c - v) * .12 + (r() - .5) * w, a, b); G.eco.push({ fuel: G.sy ? f(e.fuel, 1.5, .2, 1.1, 1.95) : f(e.fuel, 1.35, .2, 1.05, 1.75), buy: f(e.buy, 1, .24, .78, 1.22), paper: G.sy ? f(e.paper, 1.3, .18, 1, 1.6) : f(e.paper, 1.12, .18, .9, 1.4) }) }
  for (let i = G.m - 2; i >= 0 && G.pitches[i]; i--) G.pitches[i] = G.others[i] = G.customers[i] = null; return G }
/* 町の大きさ。読者に届いた冊数で上がり、上限はない */
const LVN = n => Math.round(5000 * Math.pow(n, 1.5) / 100) * 100, lvOf = v => { let n = 0; while (v >= LVN(n + 1)) n++; return n };
/* 設備。お金がたまると上げられる */
const EQ = { pub: { n: '印刷機', c: 1500000, d: '印刷代が3％下がる' }, tori: { n: '仕分け機', c: 500000, d: '運賃が5％下がり、荷台に8％多く積める' }, shop: { n: '売り場', c: 450000, d: '店の売れ行きが4％上がる' }, clerk: { n: '接客の研修', c: 300000, d: '店の売れ行きが2％上がる' } };
const eqC = (G, k) => Math.round(EQ[k].c * Math.pow(1.3, G.eq?.[k] || 0) / 1e4) * 1e4, purse = k => k == 'clerk' ? 'shop' : k, eqOk = (G, k, spare = 0) => G.cash[purse(k)] - eqC(G, k) >= spare;
const SPARE = { pub: 8000000, tori: 1500000, shop: 1800000, clerk: 1800000 };
const lvG = G => lvOf(G.tot.sold * (G.sy ? 6 : 1));
const shopUp = G => 1 + .04 * (G.eq?.shop || 0) + .02 * (G.eq?.clerk || 0);
/* 前の版の保存データにも、足りない項目を足す */
function ready4ever(G) { G.over = false; G.dead = null; G.end = 1e9; G.eq = G.eq || { pub: 0, tori: 0, shop: 0, clerk: 0 }; G.loan = G.loan || { pub: 0, tori: 0, shop: 0 }; G.bn = G.bn ?? G.books.length; G.lv = lvG(G); siteInit(G); popOf(G); prOf(G); if (!G.cum) { G.cum = { printed: 0, to: 0, back: 0, sold: 0, yen: 0, rY: 0, fare: 0, titles: 0 }; for (const r of G.hist) addCum(G.cum, r) } K.cap = capOf(G); return extend(G) }
const capOf = G => Math.round(4000 * (1 + .08 * (G.eq?.tori || 0)) / 100) * 100;
const cumOf = (r, n = 30) => { const d = r.day.slice(0, n), t = k => sum(d.map(x => k(x) || 0)), to = t(x => sum(x.to)), all = sum(r.day.map(x => sum(x.to))); return { printed: r.printed, to, back: t(x => sum(x.back)), sold: t(x => sum(x.sold)), yen: t(x => x.yen), rY: t(x => x.rY), fare: all ? (r.fare || 0) * to / all : (r.fare || 0) * n / 30, titles: r.titles || 0 } };
const addCum = (c, r) => { const v = cumOf(r); for (const k in v) c[k] = (c[k] || 0) + v[k] };
/* 発売から18か月たって残った本は断裁し、帳簿から外す */
function retire(G) { if (typeof rlTop == 'function') rlTop(G); G.books = G.books.filter(b => { if (age(G, b) < 18) return true; const n = b.wh + b.pile + (b.late || 0) + sum(b.st.map(q => q.n + q.back)); G.tot.pulp += n; G.rep.pulp += n; if (b.mine) G.cash.pub -= n * K.pulp; return false }) }
/* 赤字になっても終わらない。銀行が貸し、余裕ができたら自動で返す */
function bank(G) { for (const k of ['pub', 'tori', 'shop']) { const c = G.cash[k]; if (c < 0) { const n = Math.ceil((500000 - c) / 1e5) * 1e5; G.cash[k] += n; G.loan[k] += n } else if (G.loan[k] && c > (G.sy ? 700000 : 1500000)) { const n = Math.min(G.loan[k], Math.floor((c - (G.sy ? 700000 : 1500000)) / 1e4) * 1e4); G.cash[k] -= n; G.loan[k] -= n } } }
/* 見ていない間の1か月。4つの仕事をすべておまかせで進める */
function autoMonth(G, nl) { if (pro(G)) return null; snOwe(G); G.role = 'all'; siteInit(G); setStores(G); aiMk(G); open(G); doPub(G, aiPub(G)); doShop(G, aiShop(G)); doTori(G, aiTori(G)); aiClerk(G); sell(G); const r = settle(G); if (G.sy) { snMonth(G, 10); for (let i = 0; i < 30 && !nl; i++) lvDay(G, (r.sold[0] || 0) * 1.6 / 30) } chChk(G); siteAuto(G); K.cap = capOf(G); return r }

function newGame(seed, role) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], pool = TITLES.map(l => l.slice().sort(() => r() - .5)), used = [0, 0, 0, 0];
  const mk = (g, m) => {
    const life = 1700 + Math.pow(r(), 1.4) * 5600, w = .22 + r() * .2, bias = 1 + (r() - .5) * .35;
    const n = used[g]++; const title = n < 6 ? pool[g][n] : nameOf(g, n - 6);
    return { title, g, author: pick(AUTH), life, lo: R5(life * bias * (1 - w)), hi: R5(life * bias * (1 + w)), lead: 6 + Math.floor(r() * 4), ad: [.65, 1, 1.4][Math.floor(r() * 3)], mood: g == 2 ? 3 : g == 1 ? pick([2, 3]) : pick([0, 1, 2]), short: r() < .5, hue: Math.floor(r() * 4), m };
  };
  const pitches = [], others = [], trend = [], customers = [];
  for (let m = 0; m < K.gen; m++) {
    const gs = [0, 1, 2, 3].sort(() => r() - .5);
    pitches.push(gs.slice(0, 3).map(g => mk(g, m)));
    others.push([mk(gs[3], m), mk(Math.floor(r() * 4), m)]);
    trend.push([0, 1, 2, 3].map(g => m ? clamp(trend[m - 1][g] + (r() - .5) * .5, .65, 1.4) : .85 + r() * .3));
    customers.push([...Array(5)].map(() => ({ g: Math.floor(r() * 4), r: r(), short: r() < .5, face: Math.floor(r() * 6), miss: r() })));
  }
  // 全員に共通する経済の動き。100% を基準にした倍率
  const q = rng(seed ^ 0x5bd1e995), eco = []; let e = { fuel: 1, buy: 1, paper: 1 };
  for (let m = 0; m < K.gen; m++) { if (m) e = { fuel: clamp(e.fuel + (q() - .45) * .16, .9, 1.25), buy: clamp(e.buy + (q() - .5) * .26, .78, 1.22), paper: clamp(e.paper + (q() - .42) * .2, .9, 1.4) }; eco.push({ ...e, fuel: e.fuel * (m >= 3 ? 1.4 : 1) }) }
  for (const c of customers.flat()) c.mood = c.g == 2 ? 3 : c.g == 1 ? (c.r < .5 ? 2 : 3) : Math.floor(c.r * 3);
  const old = GEN.map((_, g) => mk(g, -1)); // はじめから店にある定番
  const works = [...Array(6)].map((_, i) => ({ ...mk((i + 1) % 4, i), start: i - 6, due: i, wid: i })); // 前の年から進んでいる企画
  const G = { seed, role, m: 0, end: K.year, works, wn: 6, eco, ed: 3, part: 1, books: [], pitches, others, trend, customers, over: false, dead: null,
    cash: { ...K.cash }, due: Array(K.gen + 6).fill(0), shopDue: Array(K.gen + 6).fill(0),
    fans: 0, hp: 100, tot: { printed: 0, sold: 0, ret: 0, ship: 0, pulp: 0, meet: 0, km: 0, load: 0, runs: 0, shopSold: 0, shopRet: 0, shopIn: 0, mine: 0 }, hist: [], log: {}, clerkBack: {} };
  for (const p of old) { const b = addBook(G, p, { price: 1800, print: 2000 }); [180, 440, 240, 180].forEach((n, i) => { b.st[i].n = n; b.wh -= n }) }
  G.used = used.map(n => Math.max(0, n - 6)); return role == 'all' ? ready4ever(G) : G;
}
function addBook(G, p, o) {
  const b = { ...p, id: (G.bn = (G.bn ?? G.books.length) + 1) - 1, mine: !!o.mine, price: o.price, pf: p.fx ? p.fx.pf : K.priceF[K.price.indexOf(o.price)], promo: o.promo || 1, print: o.print, wh: o.print, pile: 0, pulp: 0, soldAll: 0, lastSold: 0, ev: 1,
    st: STORES.map(() => ({ n: 0, back: 0, sold: 0, last: 0, in: 0 })), place: 2, pop: 1, shipT: 0, retT: 0, req: 0 };
  G.books.push(b); G.tot.printed += o.print; if (G.rep) { plus(G.rep.led.pr, b.id, o.print); G.rep.led.t[b.id] = [b.title, b.g, b.mine ? 1 : 0] } return b;
}
const age = (G, b) => b.rl ? Math.min(1, G.m - b.m) : G.m - b.m; // 実際の本は、いつまでも店に置ける
/* 出版社の販促・プロモーション部。発売したあとの本を、もう一度売り伸ばす。書店の並びは STORES と同じ */
const PR = [{ n: '書店用のPOP', s: 'POP', c: 70000, m: 1, up: [.18, .16, .16, .16], gw: [1, 1, 1, 1], d: '4つの店の売り場で目立たせる' },
  { n: 'SNSと動画', s: 'SNS', c: 170000, m: 2, up: [.22, .22, .22, .32], gw: [1.3, 1.1, .8, .8], d: '2か月続く。文芸と大学前店に強い' },
  { n: '著者のサイン会', s: 'サイン会', c: 170000, m: 1, up: [.6, .4, 0, 0], gw: [1.3, .8, 1, 1.3], d: '〔店〕と大型店だけ。文芸と絵本に強い' },
  { n: '新聞広告', s: '新聞広告', c: 800000, m: 2, up: [.5, .5, .6, .3], gw: [1, 1.2, 1.3, .8], d: '2か月続く。費用が高く、よく売れる本に向く' }];
const PRN = 2, prC = (G, t) => Math.round(PR[t].c * (G.pop || 1) * (G.sy ? clamp(small(G), .25, 1) : 1) / 1e4) * 1e4, prOf = G => G.pr = G.pr || { n: 1, runs: [], log: [] };
// 同じ本に同じ販促をくり返すと、効き目は6割ずつに落ちる
const prUp = (G, b, t) => { const p = prOf(G), k = [...p.runs, ...p.log].filter(r => r.id == b.id && r.t == t).length; return PR[t].up.map(u => u * PR[t].gw[b.g] * b.ad * Math.pow(.6, k)) };
const pmUp = (G, b, s) => { let u = 1; if (b.mine && G.pr) for (const r of G.pr.runs) if (r.id == b.id && r.m <= G.m && G.m <= r.end) u += r.up[s]; return Math.min(2.2, u) };
// 見込み。在庫にある分までしか増えない
function prTry(G, b, t) { const u = prUp(G, b, t); let base = 0, ex = 0; for (let i = 0; i < PR[t].m; i++) STORES.forEach((_, s) => { const q = est(G, b, s) * Math.pow(.72, i); base += q; ex += q * u[s] }); const have = b.wh + (b.late || 0) + sum(b.st.map(q => q.n)), n = Math.round(Math.max(0, Math.min(ex, have - base)) * .7); return { n, short: ex > have - base + 20, gain: Math.round(n * b.price * K.seisho) - prC(G, t), c: prC(G, t) } }
const prBusy = (G, id) => prOf(G).runs.some(r => r.id == id && r.end >= G.m), prFree = (G, n) => Math.max(0, n * PRN - prOf(G).runs.filter(r => r.end >= G.m).length);
function aiPm(G, n, has = {}) { const o = {}, l = []; if (G.sy ? G.ch.i < 3 || G.cash.pub < 1.2e6 : G.cash.pub < 3e6) return o; for (const b of G.books) if (b.mine && has[b.id] == null && !prBusy(G, b.id)) { const c = PR.map((_, t) => ({ t, id: b.id, ...prTry(G, b, t) })).sort((x, y) => y.gain - x.gain)[0]; if (c.gain > c.c * .3) l.push(c) } l.sort((x, y) => y.gain - x.gain).slice(0, Math.max(0, prFree(G, n) - Object.keys(has).length)).forEach(c => o[c.id] = c.t); return o }
const co = (G, k, v) => { const c = G.rep.co = G.rep.co || {}; c[k] = (c[k] || 0) + v; return v };
function doPm(G, d) { const p = prOf(G); const fin = p.runs.filter(r => r.end < G.m); p.n3 = (p.n3 || p.log.length) + fin.length; p.log = [...p.log, ...fin].slice(-40); p.runs = p.runs.filter(r => r.end >= G.m); p.n = d.pn ?? p.n; G.cash.pub -= co(G, 'ad', (p.n - 1) * K.pay); const o = [];
  for (const id in d.pm || {}) { const b = BK(G, id), t = d.pm[id]; if (!b || t == null || prBusy(G, id) || !prFree(G, p.n)) continue; const c = prC(G, t); G.cash.pub -= co(G, 'ad', c); p.runs.push({ id: b.id, t, n: b.title, m: G.m, end: G.m + PR[t].m - 1, up: prUp(G, b, t), c, ex: 0, y: 0 }); o.push(`『${b.title}』の${PR[t].n}を始めた`) } return o }
const est = (G, b, s) => (s || !G.sy ? 1 : G.sy.cf || 1) * (b.lo + b.hi) / 2 * .25 * Math.pow(dk(G, b), age(G, b)) * STORES[s].size / 146 * STORES[s].pref[b.g] * G.trend[G.m][b.g] * b.pf * b.promo * pmUp(G, b, s) * G.eco[G.m].buy * (G.pop || 1) * facUp(G, b, s);
const PLACE = [1.5, 1, .65, .1], PCAP = [3, 4, 6, 99], PNAME = ['平台', '面出し', '棚差し', '在庫'];

/* 1 出版社。企画を始めてから発売まで6〜9か月かかる */
const adMul = (b, yen) => 1 + .55 * b.ad * (1 - Math.exp(-yen / 700000));
const paper = G => K.unitPrint * G.eco[G.m].paper;
const printCost = (G, n, price, first = true) => (G.sy ? first ? 80000 : 50000 : first ? K.setup : K.reset) + n * paper(G) * (G.sy ? 1.3 : 1) + n * price * .1;
const ready = G => G.works.filter(w => w.due <= G.m);
// 編集者1人で同時に3点まで。超えた分は、新しい企画から順に発売が1か月遅れる
const edWork = (G, d) => G.works.length + (d.plan >= 0 ? 1 : 0) + Object.values(d.re).filter(Boolean).length * .5 + Object.keys(d.pile).filter(i => d.pile[i] != 'keep').length * .5;
function aiPub(G) {
  const P = G.pitches[G.m], sc = P.map(p => (p.lo + p.hi) / 2 * G.trend[G.m][p.g]), i = sc.indexOf(Math.max(...sc)), rel = {};
  const sh = small(G); for (const w of ready(G)) rel[w.wid] = w.fx ? { price: w.fx.price, print: w.fx.print, ad: 0, hand: 1 } : { price: 1800, print: clamp(RU(G, (w.lo + w.hi) / 2 * G.trend[G.m][w.g] * .72 * (G.pop || 1) * sh), RU(G, 1000 * sh), RU(G, 6000 * (G.pop || 1) * sh)), ad: w.ad >= 1 && G.cash.pub > 5e6 ? 300000 : 0 };
  const pile = {}; G.books.filter(b => b.mine && b.pile).forEach(b => pile[b.id] = age(G, b) <= 2 ? 'refurb' : 'pulp');
  const re = {}; G.books.filter(b => b.mine && b.wh < 200 * sh && b.lastSold > (G.sy ? 90 : 700) && age(G, b) < 3).forEach(b => re[b.id] = RU(G, 1000 * (G.pop || 1) * sh));
  return { plan: G.sy && G.ch.i < 3 ? -1 : G.works.length < G.ed * K.per ? i : -1, rel, pile, re, pm: aiPm(G, prOf(G).n) };
}
const STAR = { meet: [0, .03, .06, .1], press: [0, .03, .06, .1], drive: [0, .04, .08, .12], tower: [0, .05, .1, .15] }, star = (d, k) => STAR[k][d.mg?.[k] || 0]; // ミニゲームの効き目
function doPub(G, d) {
  const cut = (1 - star(d, 'press')) * Math.pow(.97, G.eq?.pub || 0), L = [], w = edWork(G, d); G.ed = d.ed ?? G.ed; const lim = G.ed * K.per; G.rep.pubW = w / lim; G.rep.re = Object.values(d.re).filter(Boolean).length; G.rep.mineP = sum(Object.values(d.re));
  for (const b of G.books.filter(b => b.pile)) {
    const a = b.mine ? d.pile[b.id] || 'keep' : age(G, b) <= 2 ? 'refurb' : 'pulp', n = b.pile, pay = b.mine ? 1 : 0;
    if (a == 'refurb') { plus(G.rep.led.rf, b.id, n); G.cash.pub -= pay * n * K.refurb; b.wh += n; b.pile = 0; if (pay) L.push(`『${b.title}』の返本${n}冊を改装した`) }
    if (a == 'pulp') { plus(G.rep.led.pu, b.id, n); G.cash.pub -= pay * n * K.pulp; b.pulp += n; G.tot.pulp += n; G.rep.pulp += n; b.pile = 0; if (pay) L.push(`『${b.title}』${n}冊を断裁した`) }
  }
  for (const id in d.re) if (d.re[id] && BK(G, id)) { const b = BK(G, id); if (G.sy && wNow(G) + d.re[id] > WCAP(G)) { L.push(`倉庫がいっぱいで、『${b.title}』を増刷できなかった`); if (d.out) delete d.out['b' + id]; continue } G.cash.pub -= co(G, 'pr', printCost(G, d.re[id], b.price, false) * cut); if (d.out) b.late = (b.late || 0) + d.re[id]; else b.wh += d.re[id]; b.print += d.re[id]; plus(G.rep.led.pr, b.id, d.re[id]); G.tot.printed += d.re[id]; G.rep.printed += d.re[id]; L.push(`『${b.title}』を${d.re[id]}部重版した`) }
  if (d.out) for (const k in d.out) if (k[0] == 'b') { const b = BK(G, k.slice(1)); if (!b) continue; const q = Math.min(d.out[k], b.late || 0); b.late -= q; b.wh += q } // 発送が済んだ分だけ出荷できる
  G.cash.pub -= ((d.car || 1) - 1) * 50000;
  for (const x of ready(G)) { const o = d.rel[x.wid]; if (!o || o.hold) { x.due = G.m + 1; L.push(`『${x.title}』の発売を延ばした`); continue }
    G.cash.pub -= co(G, 'pr', printCost(G, o.print, o.price) * cut + (x.fx ? x.fx.set + x.fx.add * o.print : 0)) + co(G, 'ad', o.ad); const b = addBook(G, { ...x, m: G.m }, { mine: 1, price: o.price, print: o.print, promo: adMul(x, o.ad) }); b.adYen = o.ad; if (d.out) { b.wh = Math.min(o.print, d.out['w' + x.wid] || 0); b.late = o.print - b.wh; if (b.late) L.push(`『${x.title}』の${b.late}部は、発送が発売に間に合わなかった`) } G.rep.printed += o.print; G.rep.mineP += o.print; G.works = G.works.filter(q => q != x); L.push(`『${x.title}』を${o.print}部で発売した`) }
  if (d.plan >= 0) { const q = G.pitches[G.m][d.plan], s = d.met?.[d.plan] || 0, up = 1 + STAR.meet[s], p = { ...q, life: q.life * up, lo: Math.round(q.lo * up / 100) * 100, hi: Math.round(q.hi * up / 100) * 100, lead: Math.max(6, q.lead - (s == 3 ? 1 : 0)) }; G.cash.pub -= K.plan; if (s) L.push(`企画会議で、売れる力が${Math.round(STAR.meet[s] * 100)}％上がった`); G.works.push({ ...p, start: G.m, due: G.m + p.lead, wid: G.wn++ }); L.push(`『${p.title}』の企画を始めた。発売は${p.lead}か月後`) }
  L.push(...doPm(G, d));
  const over = Math.ceil(w - lim); if (over > 0) { const late = G.works.filter(x => x.due > G.m).slice(-over); late.forEach(x => x.due++); if (late.length) L.push(`編集者が足りず、${late.length}点の発売が1か月遅れる`) }
  for (const p of G.others[G.m]) { const n = G.sy ? Math.max(40, Math.round((p.lo + p.hi) / 2 * .8 * (G.pop || 1) * small(G) / 10) * 10) : clamp(RK((p.lo + p.hi) / 2 * .8 * (G.pop || 1)), 1000, RK(4000 * (G.pop || 1))); addBook(G, p, { price: 1800, print: n }); G.rep.printed += n }
  if (star(d, 'press')) L.push(`手ぎわよく印刷し、印刷代が${Math.round(star(d, 'press') * 100)}％下がった`);
  G.cash.pub -= sum(G.books.filter(b => b.mine).map(b => b.wh + b.pile)) * K.keep; G.log.pub = L;
}
/* 2 書店（店長）。ほかの3店はいつも自動 */
const FAIRS = [{ n: '何もしない', c: 0, g: -1, d: '費用なし' }, { n: '作家のトーク会', c: 180000, g: 0, d: '文芸の売れ行き1.8倍' }, { n: '台所の道具と本の棚', c: 120000, g: 1, d: '暮らしの売れ行き1.6倍' }, { n: '朝の読書会', c: 90000, g: 2, d: 'ビジネスの売れ行き1.7倍' }, { n: '絵本の読み聞かせ', c: 90000, g: 3, d: '絵本の売れ行き1.7倍' }];
const FAIRX = [1, 1.8, 1.6, 1.7, 1.7];
const supply = b => b.wh;
function autoPlace(G, s = 0) { if (!s && G.sy?.lay) return Dsp.place(G); const l = G.books.filter(b => b.st[s].n > 0 || age(G, b) == 0).sort((a, b) => est(G, b, s) * b.pop - est(G, a, s) * a.pop); const o = {}; l.forEach((b, i) => o[b.id] = i < PCAP[0] ? 0 : i < PCAP[0] + PCAP[1] ? 1 : i < PCAP[0] + PCAP[1] + PCAP[2] ? 2 : 3); return o }
function aiShop(G) {
  /* 自動で補充する店は、減った本を早めに、次の月に売れる分まで頼む。発注の担当がいると、売れ残りをふやさずに、少し多く入れられる */
  const ra = typeof rsOn == 'function' && rsOn(G), ro = ra && rsW(G), rq = ro ? 1 + .05 * ro.q : 1;
  const order = {}, back = {}, pl = G.sy?.pol, pm = b => rq * pm0(b), pm0 = b => !pl ? 1 : [.6, 1, 1.5][pl.n] * (pl.g < 0 ? 1 : pl.g == b.g ? 1.4 : .8), kx = G.sy?.lay ? Dsp.mult(G) : {};
  for (const b of G.books) { const s = b.st[0], e = est(G, b, 0) * (kx[b.id] || 1) * (ra && age(G, b) == 1 ? 1.7 : 1), a = age(G, b);
    if (b.rl) { const w = Math.max(12, Math.round(e * 1.8 * pm(b))); if (s.n < w) order[b.id] = w - s.n; continue }
    if (a == 0) order[b.id] = Math.round(e * 2.3 * pm(b)); else if (a < 3 && s.n < e * (ra ? 1 : .8) * pm(b)) order[b.id] = Math.round(e * 1.1 * pm(b) - s.n);
    if (a >= 3 || a == 2 && s.last < 70) { if (s.n) back[b.id] = s.n } else if (a && s.n > e * 1.6) back[b.id] = Math.round(s.n - e * 1.6) }
  // ストーリーでは、手持ちと来月までの売上で払える分に収める
  if (G.sy) { const c = sum(Object.entries(order).map(([i, q]) => q * BK(G, i).price * (1 - K.shop))), l = G.hist[G.hist.length - 1], mx = Math.max(500000, G.cash.shop - (G.shopDue[G.m] || 0) + (l?.fin ? l.fin.shop[0] * 1.6 : 4e5) + sum(Object.entries(back).map(([i, q]) => q * BK(G, i).price * (1 - K.shop)))); if (c > mx) for (const i in order) order[i] = Math.floor(order[i] * mx / c) }
  // 棚に置ける冊数の3倍まで。1か月に何度か補充する分を見込む
  if (G.sy?.lay) { const mx = Lay.books(G.sy.lay) * 3, st = sum(G.books.map(b => b.st[0].n - (back[b.id] || 0))), c = sum(Object.values(order)), q = Math.max(0, mx - st); if (c > q) for (const i in order) order[i] = Math.floor(order[i] * q / c) }
  const gs = GEN.map((_, g) => sum(G.books.filter(b => b.g == g).map(b => est(G, b, 0))));
  return { order, back, place: autoPlace(G), fair: G.cash.shop > 1100000 && G.m ? gs.indexOf(Math.max(...gs)) + 1 : 0 };
}
function doShop(G, d) {
  const L = []; G.part = d.part ?? G.part; G.rate = d.rate ?? G.rate; G.hrs = d.hrs ?? G.hrs; G.orders = STORES.map(() => ({})); G.fair = d.fair; G.flat = 1 + star(d, 'tower'); G.zb = d.zb || null; G.shf = d.shf || 1; G.cash.shop -= FAIRS[d.fair].c;
  let n = 0, k = 0;
  for (const id in d.order) if (d.order[id] > 0) { G.orders[0][id] = d.order[id]; n += d.order[id] }
  const bk = G.role == 'clerk' ? G.clerkBack : d.back;
  for (const id in bk) if (BK(G, id)) { const s = BK(G, id).st[0], q = Math.min(bk[id], s.n); s.n -= q; s.back += q; k += q }
  G.rep.ord = n; G.rep.sret = k; G.clerkBack = {}; { const pl = G.sy?.lay ? Dsp.place(G) : d.place; for (const b of G.books) b.place = pl[b.id] ?? 3; G.kx = G.sy?.lay ? Dsp.mult(G) : 0 }
  L.push(`${n}冊を注文し、${k}冊を返品に出した`); if (G.flat > 1) L.push(`平台に高く積み、平台の売れ行きが${Math.round(G.flat * 100 - 100)}％上がった`); if (d.fair) L.push(`企画「${FAIRS[d.fair].n}」を開いた`);
  for (let s = 1; s < 4; s++) for (const b of G.books) { const q = b.st[s], e = est(G, b, s), a = age(G, b);
    if (a == 0) G.orders[s][b.id] = Math.round(e * 4); else if (a < 3 && q.n < e * .7) G.orders[s][b.id] = Math.round(e - q.n);
    if (a >= 3 || a == 2 && q.last < 160) { q.back += q.n; q.n = 0 } else if (a && q.n > e * 1.4) { const x = Math.round(q.n - e * 1.4); q.back += x; q.n -= x } }
  G.log.shop = L;
}
/* 3 取次 */
const need = G => STORES.map((_, s) => sum(Object.values(G.orders[s])));
const backs = G => STORES.map((_, s) => sum(G.books.map(b => b.st[s].back)));
function allot(G, mode) { // mode 0 希望どおり 1 実績で調整 2 均等
  const A = STORES.map(() => ({}));
  for (const b of G.books) { let w = STORES.map((_, s) => mode == 2 ? (G.orders.some(o => o[b.id]) ? sum(G.orders.map(o => o[b.id] || 0)) / 4 : 0) : (G.orders[s][b.id] || 0) * (mode == 1 ? .82 : 1)); const t = sum(w); if (!t) continue; const f = Math.min(1, supply(b) / t); w.forEach((x, s) => { const q = Math.floor(x * f); if (q) A[s][b.id] = q }) }
  return A;
}
const legsOf = r => r.length ? [HUB, ...r.map(s => STORES[s]), HUB] : [];
const routePts = r => { const l = legsOf(r), o = []; for (let i = 1; i < l.length; i++) o.push(...road(l[i - 1], l[i]).p.slice(i > 1 ? 1 : 0)); return o };
const routeKm = r => { const l = legsOf(r); let k = 0; for (let i = 1; i < l.length; i++) k += road(l[i - 1], l[i]).k; return k };
const fuel = G => G.eco[G.m].fuel;
const routeCost = (G, r) => r.length ? Math.round((K.truckBase + routeKm(r) * K.km) * fuel(G) * (routeKm(r) > K.longKm ? 1.2 : 1)) : 0;
function walk(G, r, A) { // 便を1本走らせたときの積み荷。帰りの空きに返本を積む
  const out = sum(r.map(s => sum(Object.values(A[s])))), B = backs(G); let load = out, got = {}, legs = [load];
  for (const s of r) { load -= sum(Object.values(A[s])); const t = Math.min(B[s], K.cap - load); got[s] = t; load += t; legs.push(load) }
  return { out, got, legs, over: out > K.cap };
}
function aiTori(G) {
  const A = allot(G, G.m > 1 ? 1 : 0), n = A.map(a => sum(Object.values(a)));
  const opts = [[[1, 2, 3, 0]], [[1, 2, 3], [0]], [[1], [2, 3, 0]], [[1, 2], [3, 0]], [[1, 3], [2], [0]], [[2, 3], [1, 0]], [[2, 3], [1], [0]], [[1, 2], [3], [0]], [[1], [3, 0], [2]]];
  let best = null; for (const o of opts) { if (o.some(r => sum(r.map(s => n[s])) > K.cap)) continue; const c = sum(o.map(r => routeCost(G, r))); if (!best || c < best.c) best = { c, o } }
  if (!best) { for (const a of A) for (const i in a) a[i] = Math.floor(a[i] * .7); best = { o: [[2, 3], [1], [0]] };
    for (const r of best.o) { const t = sum(r.map(s => sum(Object.values(A[s])))); if (t > K.cap) for (const s of r) for (const i in A[s]) A[s][i] = Math.floor(A[s][i] * K.cap / t) } }
  return { A, routes: best.o };
}
function doTori(G, d) {
  for (const b of G.books) for (const q of b.st) q.in = 0;
  let cost = 0, km = 0, ship = 0, ret = 0, load = 0, runs = 0; const seen = new Set();
  for (const r of d.routes) { if (!r.length) continue; const w = walk(G, r, d.A); if (w.over) continue; runs++; cost += routeCost(G, r); km += routeKm(r); load += sum(w.legs) / w.legs.length / K.cap; const day = runs, T = { r: r.slice(), to: r.map(() => ({})), bk: r.map(() => ({})) }; G.rep.led.tr.push(T);
    for (const [j, s] of r.entries()) { seen.add(s);
      for (const id in d.A[s]) { const b = BK(G, id), q = Math.min(d.A[s][id], b.wh); if (!q) continue; b.wh -= q; b.st[s].n += q; b.st[s].in += q; plus(T.to[j], b.id, q); b.shipT += q; ship += q; G.rep.arr[s] = day; G.rep.day[day - 1].to[s] += q; G.rep.to[s] += q;
        if (b.mine) G.due[G.m + K.delay] += q * b.price * K.seisho; G.cash.tori += q * b.price * K.tori; G.rep.inc += q * b.price * K.tori; if (b.mine) { G.rep.rev += q * b.price * K.seisho; G.rep.mineShip += q } if (s == 0) { G.shopDue[G.m + 1] += q * b.price * (1 - K.shop); G.tot.shopIn += q; G.boxes += q } }
      let t = w.got[s]; for (const b of G.books) { const q = Math.min(t, b.st[s].back); if (!q) continue; t -= q; b.st[s].back -= q; b.pile += q; plus(T.bk[j], b.id, q); b.retT += q; ret += q; G.rep.day[day - 1].back[s] += q; G.rep.day[day - 1].rY += q * b.price; if (b.mine) { G.rep.mineR += q; if (!s) G.rep.mb0 = (G.rep.mb0 || 0) + q * b.price } G.rep.back[s] += q;
        if (b.mine) G.due[G.m + 1] -= q * b.price * K.seisho; G.cash.tori -= q * b.price * K.tori; G.rep.inc -= q * b.price * K.tori; if (b.mine) G.rep.rev -= q * b.price * K.seisho; if (s == 0) { G.shopDue[G.m + 1] -= q * b.price * (1 - K.shop); G.tot.shopRet += q } } } }
  const sv = star(d, 'drive'); cost = Math.round(cost * (1 - sv) * Math.pow(.95, G.eq?.tori || 0) * (G.fac?.hub ? .88 : 1) * syFare(G) * syScale(G)); G.cash.tori -= cost; G.tot.km += km; G.tot.ship += ship; G.tot.ret += ret; G.tot.load += load; G.tot.runs += runs; G.rep.ship = ship; G.rep.ret = ret; G.rep.fare = cost; G.rep.kms = d.routes.filter(r => r.length).map(routeKm); G.rep.fill = runs ? load / runs : 0; G.rep.seen = seen.size; G.rep.left = STORES.map((_, s) => Math.max(0, sum(Object.values(G.orders[s])) - G.rep.to[s])); for (const b of G.books) b.req = Math.max(0, sum(G.orders.map(o => o[b.id] || 0)) - sum(b.st.map(q => q.in))); G.rep.routes = d.routes.filter(r => r.length);
  G.log.tori = [`トラック${runs}便で${ship}冊を届け、返本${ret}冊を持ち帰った`, `運賃は${(cost / 1e4).toFixed(1)}万円${sv ? `。配達が早く終わり、${Math.round(sv * 100)}％下がった` : ''}`]; if (seen.size < 4) G.log.tori.push(`${STORES.filter((_, s) => !seen.has(s)).map(s => s.name).join('、')}には行けなかった`);
}
/* 4 書店員 */
const unpack = G => Math.min(6, Math.ceil(G.boxes / 300) + Math.ceil(sum(Object.values(G.clerkBack)) / 400));
const fit = (c, b) => (c.g == b.g ? 1 : 0) + (c.mood == b.mood ? 1 : 0) + (c.short == b.short ? 1 : 0);
// 薦めた本は口コミで10冊まで売れる
const sale = (G, id, s, k, n) => { if (!n) return; const L = G.rep.led.sl; (L[id] = L[id] || [{}, {}, {}, {}])[s][k] = (L[id][s][k] || 0) + n };
function serve(G, c, b) { const f = c.g == b.g ? fit(c, b) : 0; if (b.st[0].n < 1) return 0; if (f >= 2) { const n = Math.min(G.sy ? 3 : 10, b.st[0].n), dd = G.sy ? (b.id * 7 + G.tot.meet * 11) % 24 + 3 : 9; b.st[0].n -= n; b.st[0].sold += n; sale(G, b.id, 0, dd, n); b.soldAll += n; G.xs[b.id] = (G.xs[b.id] || 0) + n; G.cash.shop += n * b.price; G.rep.sold[0] += n; G.rep.day[dd].sold[0] += n; G.rep.day[dd].yen += n * b.price; G.rep.day[dd].y0 += n * b.price; if (b.mine) G.rep.day[dd].mine += n; G.tot.sold += n; G.tot.shopSold += n; if (b.mine) G.tot.mine += n; G.tot.meet++; if (f == 3) G.fans++ } return f }
function aiClerk(G) { let k = 0; for (const c of G.customers[G.m]) { const l = G.books.filter(b => b.st[0].n > 0).sort((a, b) => fit(c, b) - fit(c, a)); if (c.miss < .35 + .2 * G.part && l[0] && serve(G, c, l[0]) >= 2) k++ }
  const p = G.books.filter(b => b.st[0].n > 50 && b.pop == 1).sort((a, b) => b.life - a.life)[0]; if (p) p.pop = 1.4; G.log.clerk = [`お客さん${k}人に本を薦められた`, p ? `『${p.title}』にPOPを書いた` : '荷ほどきに追われた'] }
/* 5 販売と精算 */
const dow = (m, k) => (m * 2 + k + 1) % 7; // 0が月曜、5と6が週末
/* ストーリーの書店。1か月に売れる冊数は、店の広さで決まる上限に近づくほど、伸びにくくなる */
const DAYY = 100000, dayTop = (G, t) => { const c = Math.min(780, 380 + 80 * (G.eq?.shop || 0)), a = c * .5; return t <= a ? t : a + (c - a) * (1 - Math.exp(-(t - a) / (c - a))) };
/* 日ごとの波。週末は多く、雨の日や、なぜか人の来ない日がある */
const dayR = (m, k, i) => { const x = Math.sin(m * 127.1 + k * 311.7 + i * 74.7) * 43758.5453; return x - Math.floor(x) }, dayW = (m, k) => { const u = dayR(m, k, 1), v = dayR(m, k, 2); return (dow(m, k) > 4 ? 1.75 : 1) * (u < .17 ? .12 + v * .2 : u > .93 ? 1.6 + v * .3 : .65 + v * .7) };
/* 1日の売上が10万円を超えたぶんは、すいている日へ移す。帳簿の数も一緒に動かす */
function dayCap(G) { const D = G.rep.day, L = G.rep.led.sl, mv = (a, z) => { for (const b of G.books) { const l = L[b.id]?.[0]; if (!l?.[a]) continue; if (D[z].y0 + b.price > DAYY) continue; l[a]--; if (!l[a]) delete l[a]; l[z] = (l[z] || 0) + 1; for (const [q, n] of [[a, -1], [z, 1]]) { D[q].sold[0] += n; D[q].yen += n * b.price; D[q].y0 += n * b.price; if (b.mine) D[q].mine += n; const k = D[q].bk = D[q].bk || {}; k[b.id] = (k[b.id] || 0) + n; if (k[b.id] <= 0) delete k[b.id] } return 1 } return 0 };
  for (let a = 0; a < D.length; a++) for (let g = 0; D[a].y0 > DAYY && g < 400; g++) { const f = i => D.map((d, z) => [d.y0 / dayW(G.m, z + 1), z]).filter(([, z]) => i ? z > a : z != a).sort((p, q) => p[0] - q[0]).map(x => x[1]); if (!f(1).slice(0, 4).some(z => mv(a, z)) && !f(0).slice(0, 6).some(z => mv(a, z))) break }
  const T = sum(D.map(d => d.sold[0])); if (T > 60) for (let z = 0; z < D.length; z++) if (z + 1 >= (G.rep.arr[0] || 0)) while (D[z].sold[0] < 2) { const a = D.map((d, i) => [d.sold[0], i]).filter(x => x[1] < z || x[1] > z).sort((p, q) => q[0] - p[0])[0][1]; if (!mv(a, z)) break } }
function sell(G) {
  for (const b of G.books) for (const q of b.st) q.outD = null;
  const e = EV(G).k; let hit = null;
  for (const b of G.books) b.ev = 1;
  if (e == 'review') hit = G.books.filter(b => age(G, b) == 1)[0];
  if (e == 'tv') hit = G.books.filter(b => age(G, b) >= 3 && (G.m < 12 || age(G, b) < 9)).sort((a, b) => a.id - b.id)[0];
  if (hit) { hit.ev = e == 'tv' ? 4 : 2; G.rep.hit = hit.title }
  G.rep.pl = Object.fromEntries(G.books.map(b => [b.id, b.place])); const onS = G.books.filter(b => b.st[0].n > 0), sh = z => sum(onS.filter(b => z(b.place)).map(b => b.st[0].n)); G.rep.slots = [0, 1, 2].map(z => onS.filter(b => b.place == z).length); G.rep.shelf = onS.length ? sh(z => z < 3) / sh(() => 1) : 0; G.rep.pops = onS.filter(b => b.pop > 1.2).length;
  const DM = {}; for (const b of G.books) DM[b.id] = STORES.map((S, s) => { const q = b.st[s]; let d = b.life * .25 * Math.pow(dk(G, b), age(G, b)) * S.size / 146 * S.pref[b.g] * G.trend[G.m][b.g] * b.pf * b.promo * pmUp(G, b, s) * b.ev * G.eco[G.m].buy * (1 + (G.grow || 0)) * (G.pop || 1) * facUp(G, b, s);
      if (e == 'week') d *= 1.2; if (e == 'gift' && b.g == 3) d *= 1.8; if (e == 'new' && (b.g == 1 || b.g == 2) || e == 'summer' && (b.g == 0 || b.g == 3)) d *= 1.3;
      if (s == 0) { d *= (G.shf || 1) * (G.sy && typeof stUp == 'function' ? stUp(G) : 1) * (1 + .02 * ((G.hrs || 10) - 10)); d *= PLACE[b.place] * (b.place ? 1 : G.flat || 1) * (G.zb ? 1 + .06 * (G.zb[b.place] || 0) : 1) * b.pop * (G.kx?.[b.id] || 1) * (1 + Math.min(20, G.fans) * .02); if (G.fair && FAIRS[G.fair].g == b.g) { G.rep.fairUp += Math.min(q.n, Math.round(d * FAIRX[G.fair])) - Math.min(q.n, Math.round(d)); d *= FAIRX[G.fair] } }
      return d });
  if (G.sy) { const t = sum(Object.values(DM).map(l => l[0])), c = t ? dayTop(G, t) / t : 1; for (const k in DM) DM[k][0] *= c; G.sy.cf = c; G.sy.dt = t * c; G.rep.fairUp *= c }
  for (const b of G.books) { b.lastSold = G.xs[b.id] || 0; b.miss = 0;
    STORES.forEach((S, s) => { const q = b.st[s], d = DM[b.id][s];
      const n = Math.min(q.n, Math.round(d)), want = Math.round(d); if (b.mine && G.pr) { const u = pmUp(G, b, s); if (u > 1) { const R = G.pr.runs.filter(r => r.id == b.id && r.end >= G.m), x = n - Math.min(q.n, Math.round(d / u)); R.forEach(r => { r.ex += x / R.length; r.y += x / R.length * b.price * K.seisho }); G.rep.pmx = (G.rep.pmx || 0) + x } }
      // 1か月を30日に分ける。週末は多く、新刊は出だしが多い。棚が空いた日が品切れの日
      if (want) { const W = [], a0 = q.n && G.rep.arr[s] && q.in >= q.n ? G.rep.arr[s] : 1; let t = 0; for (let k = 1; k <= K.days; k++) { t += k < a0 ? 0 : (G.sy && !s ? dayW(G.m, k) : dow(G.m, k) > 4 ? 1.7 : 1) * (age(G, b) ? 1 : .6 + Math.exp(-k / 8)); W.push(t) } let was = 0; const ar = q.in ? G.rep.arr[s] : 0, op = q.n - q.in; for (let k = 0; k < K.days; k++) { const c = Math.min(n, Math.round(want * W[k] / t), ar && k + 1 < ar ? Math.max(0, op) : 1e9); sale(G, b.id, s, k, c - was); // 届く前は、月初にあった分だけ売れる
         G.rep.day[k].sold[s] += c - was; G.rep.day[k].yen += (c - was) * b.price; if (!s) G.rep.day[k].y0 += (c - was) * b.price; if (!s && c > was) (G.rep.day[k].bk = G.rep.day[k].bk || {})[b.id] = c - was; if (b.mine) G.rep.day[k].mine += c - was; was = c; if (q.outD == null && Math.round(want * W[k] / t) > n) { q.outD = k + 1; if (!s && want >= 20) (G.rep.outs = G.rep.outs || []).push([b.id, k + 1]); if (want >= 40) G.rep.day[k].out[s].push(b.title) } } }
      b.miss += Math.max(0, Math.round(d) - q.n); q.n -= n; if (!s) (G.rep.end = G.rep.end || {})[b.id] = q.n; q.sold += n; q.last = n + (s == 0 ? G.xs[b.id] || 0 : 0); b.lastSold += n; b.soldAll += n; G.rep.sold[s] += n; G.tot.sold += n; if (b.mine) G.tot.mine += n; if (s == 0) { G.cash.shop += n * b.price; G.tot.shopSold += n } });
    if (b.mine) { G.rep.gen[b.g] += b.lastSold; G.rep.mineS += b.lastSold } G.rep.gross += (b.st[0].last) * b.price * K.shop; G.rep.miss += b.miss; b.pop = 1 + (b.pop - 1) * .5 }
}
function settle(G) { if (G.sy && !G.quiet) dayCap(G);
  const eb = G.fac?.ebook || G.fac?.digi ? Math.round(sum(G.books.filter(b => b.mine).map(b => b.lastSold * b.price)) * .1 * .45) : 0; G.cash.pub += eb; G.rep.eb = eb;
  G.cash.pub += G.due[G.m] - (G.ed - (G.sy ? 1 : 0)) * K.pay; G.cash.tori -= Math.round(K.toriFix * syScale(G)); G.cash.shop -= G.shopDue[G.m] + Math.round(K.shopFix * (G.sy ? rentK(G) : 1)) + wages(G);
  const sx = syCash(G); if (G.sy) for (const b of fxB(G)) G.sy.top = Math.max(G.sy.top || 0, fxGot(b) / b.fx.cost * 100);
  G.rep.cash = { ...G.cash }; G.rep.d = { pub: G.cash.pub - G.c0.pub, tori: G.cash.tori - G.c0.tori, shop: G.cash.shop - G.c0.shop };
  /* その月の売上とコスト。本が動いた月で数える。入金と支払いは後から来るので、現金の増減とはずれる */
  { const R = G.rep, c = R.co || {}, y = sum(R.day.map(d => d.y0)), all = G.due[G.m] + eb + sx.pub - R.d.pub, w = wages(G), bk = y * (1 - K.shop), pr = c.pr || 0, ad = c.ad || 0; R.fin = { pub: [R.rev + eb + sx.pub, [['印刷と印税', pr], ['宣伝と販促', ad], ['編集・企画・保管など', all - pr - ad]]], tori: [R.inc + sx.tori, [['運賃', R.fare || 0], ['倉庫と人件費', R.inc + sx.tori - R.d.tori - (R.fare || 0)]]], shop: [y + sx.shop, [['本の仕入れ', bk], ['アルバイト代', w], ['家賃など', y + sx.shop - R.d.shop - G.shopDue[G.m] - w]], sx.shop] } }
  G.rep.rent = Math.round(K.shopFix * (G.sy ? rentK(G) : 1)); G.rep.paid = G.shopDue[G.m];
  const R = G.rep, M = G.books.filter(b => b.mine), T = K.time + (G.part - 1) * 3;
  const RR = (a, b) => b ? a / b : 0;
  R.k = { pub: { rr: RR(R.mineR, R.mineShip), works: G.works.length, lim: G.ed * K.per, ed: G.ed, load: R.pubW, made: R.mineP, re: R.re, sold: R.mineS, gen: R.gen, rev: R.rev, stock: sum(M.map(b => b.wh + (b.late || 0))), pile: sum(M.map(b => b.pile)), out: sum(M.map(b => sum(b.st.map(q => q.n + q.back)))), got: G.tot.mine },
    tori: { kms: R.kms || [], seen: R.seen || 0, fill: R.fill || 0, rr: R.ship ? R.ret / R.ship : 0, inc: R.inc, fare: R.fare || 0 },
    shop: { rr: RR(R.back[0], R.to[0]), part: G.part, load: unpack(G) * 2 / T, ord: R.ord, sold: R.sold[0], ret: R.sret, up: R.fairUp, fair: G.fair, gross: R.gross, wage: wages(G), rate: G.rate || 1150, hrs: G.hrs || 10 },
    clerk: { rr: RR(R.back[0], R.to[0]), meet: G.tot.meet - G.c0.meet, fans: G.fans, slots: R.slots, shelf: R.shelf, pops: R.pops, eff: R.sold[0] / T } };
  R.log = { ...G.log }; G.rep.m = G.m; R.titles = G.books.filter(b => age(G, b) == 0).length; G.hist.push(G.rep);
  if (G.role == 'all') { R.led.s1 = snap(G); G.hist = G.hist.slice(-14); G.hist.slice(0, -2).forEach(h => delete h.led); addCum(G.cum, R); { const q = G.cash.shop; bank(G); R.bank = G.cash.shop - q } R.cash = { ...G.cash }; G.hp = clamp(G.hp + 5, 30, 100); G.m++; const b4 = new Set(G.books.map(b => b.id)); retire(G); if (typeof ekMon == 'function') ekMon(G); const af = new Set(G.books.map(b => b.id)); R.led.rt = [...b4].filter(i => !af.has(i)); const lv = lvG(G); R.lvUp = lv > G.lv ? lv : 0; G.lv = lv; if (G.bl) { R.built = siteTick(G); G.bn2 = (G.bn2 || 0) + G.books.filter(b => b.mine && b.m == R.m).length; popOf(G) } extend(G); return R }
  if (G.role == 'auto') { G.m++; return G.rep }
  const own = { pub: 'pub', tori: 'tori', shop: 'shop', clerk: 'shop' }[G.role]; for (const k of G.role == 'all' ? ['pub', 'tori', 'shop'] : [own]) if (G.cash[k] < 0) { G.dead = k; G.over = true } if ((G.role == 'clerk' || G.role == 'all') && G.hp <= 0) { G.dead = 'hp'; G.over = true }
  if (G.m + 1 >= G.end) G.over = true; const rep = G.rep; if (!G.over) G.m++; return rep;
}
// 来客数。買った人のほかに、見るだけの人と、品切れで買えなかった人がいる
// アルバイト1人は月90時間（1日10時間営業のとき）。営業時間が延びると、その分だけ長く働く
const wages = G => Math.round(G.part * (G.rate || 1150) * 90 * (G.hrs || 10) / 10);
const visitors = (d, m, k) => Math.round(d.sold[0] * 1.6 + d.out[0].length * 9 + (dow(m, k) > 4 ? 26 : 14));
/* 本ごとの置き場所：[出版社の倉庫, 戻った返本, 4つの店] */
const snap = G => Object.fromEntries(G.books.map(b => [b.id, [b.wh + (b.late || 0), b.pile, ...b.st.map(q => q.n + q.back)]])), plus = (o, i, n) => { if (n) o[i] = (o[i] || 0) + n };
const open = G => {
  G.rep = { printed: 0, ship: 0, ret: 0, pulp: 0, miss: 0, sold: [0, 0, 0, 0], to: [0, 0, 0, 0], back: [0, 0, 0, 0], gen: [0, 0, 0, 0], mineS: 0, rev: 0, inc: 0, gross: 0, fairUp: 0, ord: 0, sret: 0, mineR: 0, mineShip: 0, arr: [0, 0, 0, 0], left: [0, 0, 0, 0], day: [...Array(K.days)].map(() => ({ sold: [0, 0, 0, 0], to: [0, 0, 0, 0], back: [0, 0, 0, 0], out: [[], [], [], []], mine: 0, yen: 0, rY: 0, y0: 0 })) }; G.rep.led = { t: {}, s0: snap(G), pr: {}, rf: {}, pu: {}, tr: [], sl: {} }; for (const b of G.books) G.rep.led.t[b.id] = [b.title, b.g, b.mine ? 1 : 0]; G.c0 = { ...G.cash, meet: G.tot.meet }; G.log = {}; G.xs = {}; G.boxes = 0;
};
function begin(G) { // 自分の番の直前まで進める
  open(G);
  if (G.role == 'pub') return; doPub(G, aiPub(G)); if (G.role == 'shop') return; doShop(G, aiShop(G)); if (G.role == 'tori') return; doTori(G, aiTori(G));
}
function finish(G, d) {
  if (G.role == 'pub') { doPub(G, d); doShop(G, aiShop(G)); doTori(G, aiTori(G)); aiClerk(G) }
  if (G.role == 'shop') { doShop(G, d); doTori(G, aiTori(G)); aiClerk(G) }
  if (G.role == 'tori') { doTori(G, d); aiClerk(G) }
  if (G.role == 'clerk') { G.log.clerk = d.log }
  sell(G); return settle(G);
}
/* 発売前の試算。町を複製し、流行と景気がいまのまま続くとして、6か月先まで実際に動かす */
function trial(G, w, o, life) {
  const T = JSON.parse(JSON.stringify({ ...G, hist: [], rep: null, log: {}, orders: [] })); T.role = 'auto'; T.quiet = 1; T.works = [{ ...w, life, due: T.m }]; T.cash.pub = 1e8; T.trend = T.trend.map((t, i) => i > G.m ? G.trend[G.m] : t); T.eco = T.eco.map((t, i) => i > G.m ? G.eco[G.m] : t);
  let id; for (let i = 0; i < 6; i++) { open(T); if (!i) id = T.bn ?? T.books.length; doPub(T, { plan: -1, rel: i ? {} : { [w.wid]: o }, pile: i ? Object.fromEntries(T.books.filter(b => b.mine && b.pile).map(b => [b.id, age(T, b) <= 2 ? 'refurb' : 'keep'])) : {}, re: {} }); doShop(T, aiShop(T)); doTori(T, aiTori(T)); aiClerk(T); sell(T); settle(T) }
  const b = BK(T, id); return { sold: b.soldAll, ship: b.shipT, ret: b.retT, rr: b.shipT ? b.retT / b.shipT : 0, left: o.print - b.soldAll, gain: (b.shipT - b.retT) * o.price * K.seisho - printCost(G, o.print, o.price) - o.ad - K.plan };
}
const trial3 = (G, w, o) => [w.lo, (w.lo + w.hi) / 2, w.hi].map(l => trial(G, w, o, l));
/* 立場ごとの知らせ。lv 2:すぐ対応 1:注意 0:お知らせ。go は押したときの行き先 */
function alerts(G) {
  const A = { pub: [], tori: [], shop: [], clerk: [], s: [[], [], [], []] }, l = G.hist[G.hist.length - 1], add = (k, lv, t, go) => A[k].push({ lv, t, go }), n0 = n => Math.round(n).toLocaleString();
  for (const w of ready(G)) add('pub', 1, `『${w.title}』が完成。部数を決める`, 'rel:' + w.wid);
  for (const b of G.books.filter(b => b.mine)) { const q = (b.req || 0) + (b.miss || 0); if (l && q > 150 && b.wh < q && age(G, b) < 6) add('pub', 2, `取次から依頼：『${b.title}』があと${n0(q)}冊ほしい`, 'sel:' + b.id); if (b.pile > 50) add('pub', 1, `『${b.title}』の返本が${n0(b.pile)}冊届いた`, 'sel:' + b.id) }
  if (G.works.length > G.ed * K.per) add('pub', 2, '編集者が足りず、発売が遅れそう', 'sel:');
  if (G.due[G.m] < 0) add('pub', 2, `来月は取次への返金が${n0(-G.due[G.m] / 1e4)}万円`, 'sel:');
  const N = G.orders?.length ? need(G) : [0, 0, 0, 0], B = backs(G);
  STORES.forEach((s, i) => { if (G.role == 'tori' && !(G.rep && G.rep.ship)) { if (N[i] > 300) add('tori', N[i] > 1200 ? 2 : 1, `${s.name}の注文が${n0(N[i])}冊たまっている`, 'peek:' + i) } else if (l && l.left[i] > 200) add('tori', 2, `${s.name}へ${n0(l.left[i])}冊届けきれていない`, 'peek:' + i); if (B[i] > 150) add('tori', B[i] > 500 ? 2 : 1, `${s.name}で返本${n0(B[i])}冊が回収待ち`, 'peek:' + i);
    const o = G.books.filter(b => b.st[i].n < 1 && b.st[i].last > 20 && age(G, b) < 6 && age(G, b) > 0); if (o.length) { const t = `品切れ ${o.length}点`; A.s[i].push({ lv: 2, t }); if (!i) o.slice(0, 3).forEach(b => { add('shop', 2, `『${b.title}』が品切れ`, 'sel:' + b.id); add('clerk', 2, `『${b.title}』が品切れ`, '') }) } if (B[i] > 150) A.s[i].push({ lv: 1, t: `返本待ち ${n0(B[i])}` }) });
  if (G.shopDue[G.m] > G.cash.shop) add('shop', 2, '今月の支払いに現金が足りない', 'sel:'); const nw = G.books.filter(b => age(G, b) == 0); if (nw.length && G.role == 'shop') add('shop', 0, `新刊が${nw.length}点出荷される。注文を確認`, 'sel:' + nw[0].id);
  if (G.boxes) add('clerk', G.boxes > 1200 ? 1 : 0, `${n0(G.boxes)}冊が入荷`, ''); const st = G.books.filter(b => b.place == 3 && b.st[0].n > 100); if (st.length) add('clerk', 1, `来月、棚に出せる本が${st.length}点`, 'sel:stock');
  for (const k in A) if (k != 's') A[k].sort((a, b) => b.lv - a.lv); return A;
}
function where(G) { const o = { wh: 0, pile: 0, pulp: G.tot.pulp, st: [0, 0, 0, 0], back: [0, 0, 0, 0], sold: G.tot.sold }; for (const b of G.books) { o.wh += b.wh + (b.late || 0); o.pile += b.pile; b.st.forEach((q, s) => { o.st[s] += q.n; o.back[s] += q.back }) } return o }
function score(G) {
  const T = G.tot, y = G.end / K.year, rr = T.ship ? T.ret / T.ship : 0, own = G.cash, mp = sum(G.books.filter(b => b.mine).map(b => b.print)), ms = sum(G.books.filter(b => b.mine).map(b => b.shipT)), mr = sum(G.books.filter(b => b.mine).map(b => b.retT)), n = v => v.toLocaleString();
  const S = {
    pub: [['手元と入金予定の合計が1,800万円を超えた', own.pub + sum(G.due.slice(G.m + 1)) > 1.8e7], [`自社の本を読者に${n(26000 * y)}冊届けた`, T.mine >= 26000 * y], ['返品率を18%より低くした', ms && mr / ms < .18]],
    tori: [[`現金を${n(300 * y)}万円より多く残した`, own.tori > 3e6 * y], ['返品率を18%より低くした', rr < .18], ['トラックの積載率が平均40%を超えた', T.runs && T.load / T.runs > .4]],
    shop: [[`現金を${n(350 * y)}万円より多く残した`, own.shop > 3.5e6 * y], [`店の本を${n(12000 * y)}冊売った`, T.shopSold >= 12000 * y], ['店の返品率を15%より低くした', T.shopIn && T.shopRet / T.shopIn < .15]],
    clerk: [[`お客さん${45 * y}人に、合う本を渡せた`, T.meet >= 45 * y], [`常連さんが${25 * y}人できた`, G.fans >= 25 * y], ['体力を50以上残した', G.hp >= 50]] }[G.role];
  return S.map(([t, ok]) => ({ t, ok: !!ok && !G.dead }));
}
if (typeof module != 'undefined') module.exports = { autoMonth, cumOf, lvOf, LVN, nameOf, newGame, begin, finish, aiPub, aiShop, aiTori, score, where, K, GEN, STORES, serve, fit, need, backs, unpack, sum, trial, trial3, alerts, ready };
