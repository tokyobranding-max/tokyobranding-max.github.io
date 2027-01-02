/* 店と町のレベル。店は「売る・来てもらう・続けてもらう・つくる」で上がり、できることが増える。y.lx に記録する */
const XPO = [0, 70, 230, 520, 950, 1600, 2600, 4000, 6000, 9000], XP2 = [0, 70, 230, 900, 4000, 10500, 30000, 63000, 112000, 215000], XPL = [0, 70, 230, 900, 4000, 9000, 18500, 36000, 61000, 93000];
const lvC = (A, st) => ({ of: x => { let n = 1; while (n < A.length && x >= A[n]) n++; return n >= A.length ? n + Math.floor((x - A[n - 1]) / st) : n }, to: n => n <= A.length ? A[n - 1] : A[A.length - 1] + st * (n - A.length) });
const lcS = lvC(XPL, 30000), lc2 = lvC(XP2, 60000), lt2 = lvC([0, 2200, 10000, 40000, 120000, 270000, 450000, 650000], 250000), lcO = lvC(XPO, 5000), TPL = [0, 2200, 9000, 28000, 85000, 200000, 320000, 460000], lcT = lvC(TPL, 180000), lvS1 = lcS.of, xpTo = lcS.to;
/* 前の版の記録は、レベルを下げずに、新しい目盛りへ移す */
const lvTo = (A, B, x) => { const a = A.of(x), f = (x - A.to(a)) / (A.to(a + 1) - A.to(a)); return Math.round(B.to(a) + f * (B.to(a + 1) - B.to(a))) };
const lvMove = (G, q) => { if (q.v == 3) return q; if (q.v == 2) { q.v = 3; q.ox = lvTo(lc2, lcS, q.x + q.ox) - q.x; q.ot = lvTo(lt2, lcT, G.tot.sold + q.ot) - G.tot.sold; return q } q.v = 3; q.ox = q.ot = 0; if (q.x > 0) { const a = lcO.of(q.x), f = (q.x - lcO.to(a)) / (lcO.to(a + 1) - lcO.to(a)); q.ox = Math.max(0, Math.round(lcS.to(a) + f * (lcS.to(a + 1) - lcS.to(a)) - q.x)); q.ot = Math.max(0, lcT.to(Math.max(q.tn || 1, lvG(G) + 1)) - G.tot.sold) } for (const k in q.t) q.t[k] = Math.min(3, q.t[k]); return q };
const lxOf = G => { const y = G.sy; if (!y) return null; if (!y.lx) y.lx = { x: 0, e: 0, n: 0, z: [], zw: null, zc: 0, ev: null, en: 0, log: [], last: {}, day: 0, s: 77, t: {}, new: 0, v: 3, ox: 0, ot: 0 }; return lvMove(G, y.lx) };
const lxR = q => { q.s = (q.s * 16807 + 11) % 2147483647; return (q.s % 10000) / 10000 };
/* 経験値。売れた本1冊で1、常連さん1人で12、発信1回で2、増築1回で60。ZINEと出店は、そのつど足す。下がらない */
/* 駅から本屋への導線。st に入れたものだけ、立ち寄る人がふえる */
const STL = [{ k: 'sg', n: '駅前に案内板', c: 30000, u: .03, i: 'sign', d: '改札を出た人が、本屋の場所に気づく' }, { k: 'lt', n: '小道に灯り', c: 120000, u: .04, i: 'moon', d: '日が暮れても、店まで歩きやすい' }, { k: 'ad', n: '電車に広告', c: 200000, u: .05, i: 'rtrain', d: 'となり町の人にも、店を知ってもらえる' }];
/* 町を広げる。町Lv.2、4、6、8で1か所ずつ、行き先を選べる */
const MPL = [{ k: 'n', n: '北の丘', i: 'rsch', d: '小学校と家', m: '灯台、公園、観覧車' }, { k: 'w', n: '西の町', i: 'rlib', d: '図書館と広場', m: '団地、新しい家' }, { k: 'e', n: '東の島', i: 'rsea', d: '橋、海の宿、船', m: '水族館' }, { k: 's', n: '南の里', i: 'rpark', d: '田んぼ、直売所', m: '温泉' }], MPC = [50000, 150000, 300000, 500000];
const mpOn = (G, k) => !!G.sy?.map?.[k], mpN = G => MPL.filter(x => mpOn(G, x.k)).length, mpMx = G => G.sy ? Math.min(4, Math.floor(tlv(G) / 2)) : 0, mpLeft = G => Math.max(0, mpMx(G) - mpN(G)), mpC = G => MPC[Math.min(3, mpN(G))];
/* 前の版で、もう広がっていた町は、そのまま引きつぐ */
const mpFix = G => { if (G?.sy && !G.sy.map) { const t = tlv(G); G.sy.map = {}; if (t >= 2) G.sy.map.n = 1; if (t >= 4) G.sy.map.w = 1 } };
const stUp = G => G.sy ? 1 + sum(STL.map(x => G.sy.st?.[x.k] ? x.u : 0)) + .02 * mpN(G) + (typeof tfV == 'function' ? tfV(G) : 0) + (typeof shUp == 'function' ? shUp(G) - 1 : 0) : 1;
/* 1日に降りる人と、そのうち本屋に寄る人 */
const stDn = G => [90, 140, 210, 300, 400, 520, 750, 980, 1200][Math.min(9, tlv(G)) - 1], stIn = G => { if (!G.fac.op) return 0; const s = G.sy.sn, h = (s.hist || []).slice(-7), v = pro(G) || s.mv == null && !G.hist.length ? h.length ? sum(h.map(x => x.v || 0)) / h.length : 0 : snMv(G) / 30; return Math.round(v * (.2 + .1 * STL.filter(x => G.sy.st?.[x.k]).length)) };
/* 読者。この1か月に、町の店で本を買って読んでいる人。1人が1.4冊ほど読む */
const rdPpl = G => { const s = G.sy?.sn, l = G.hist[G.hist.length - 1], n = G.sy && (G.sy.pro || !l) ? sum((s.hist || []).slice(-30).map(h => h.b || 0)) + (s.b || 0) : l ? G.sy ? l.sold[0] : sum(l.sold) : 0; return Math.ceil(n / 1.4) };
const xpOf = G => { const q = lxOf(G), s = G.sy.sn; const v = G.tot.shopSold + (s?.rp || 0) * 12 + Math.min(s?.pt || 0, 300) * 2 + (G.eq?.shop || 0) * 60 + q.e; return (q.x = Math.max(q.x, Math.round(v))) + q.ox }, slv = G => G.sy ? lvS1(xpOf(G)) : 1, tnOf = G => G.tot.sold + lxOf(G).ot, tlv = G => G.sy ? lcT.of(tnOf(G)) : 1;
/* レベルごとに、できるようになること */
const SLV = [
  [1, '発信', '1日2回まで、SNSに投稿できる'], [1, '企画の札 3種類', '「棚」に企画の札を置くと、合う本がよく売れる'],
  [2, '企画の札 5種類', '選べる企画が増える'], [2, '読書会', '夜の店に8人を招く。常連さんが増えやすい'], [2, 'ワークショップ', 'ワークショップ台を置くと、10人でつくる会を開ける'],
  [3, 'ZINEづくり', '店の小冊子を、30部までつくって売る'],
  [4, '発信が1日3回', '投稿できる回数が増える'], [4, '企画の札 8種類', 'すべての企画を選べる'],
  [5, 'イベント出店', '一箱古本市に、本とZINEを持って出かける'],
  [6, '糸とじのZINE、100部', '色紙と糸とじ。高くても手に取ってもらえる'], [6, 'トークイベント', '作り手を招いて、25人の話の会を開く'],
  [7, '大きな出店', '本を60冊まで持っていける。店番も2人になる'],
  [8, '店のブックカバー', '毎月の売れ行きが、5％上がる'],
  [9, '活版のZINE、200部', '表紙を活版で刷る。値段の高いZINEもつくれる'],
  [10, '店のブックフェア', '年に1度、〔店〕が主催する本の祭り']];
const TLV = [[1, '商店街の一箱古本市', '店Lv.5から'], [2, '町を広げる', '北、西、南、東から、行き先を1つ選べる'], [2, '海辺のマルシェ', '家族づれが多い。暮らしと絵本が人気'], [3, '灯台と公園', '北の丘に灯台が立ち、家が増える'], [3, 'となり町の本の市', '本が目当ての人が、300人来る'], [4, '町を、もう1か所広げる', '広げる場所を、もう1つ選べる'], [4, '小冊子の即売会', 'ZINEを探す人が集まる'], [5, '団地', '西の町に、住む人が増える'], [6, '町を、もう1か所広げる', '広げる場所を、もう1つ選べる'], [6, '栞ヶ浜駅の新しい駅舎', '駅が大きくなり、電車が3両になる'], [6, '温泉と水族館', '南の里に温泉、東の島に水族館ができる'], [6, '〔店〕のブックフェア', '店Lv.10から'], [7, '大学', '北と西の両方を広げた町にできる'], [8, '町を、もう1か所広げる', '4つの方角が、すべてそろう'], [8, '海辺の観覧車', '北の丘の、新しい目印']];
const KKN = G => slv(G) >= 4 ? 8 : slv(G) >= 2 ? 5 : 3, SNX = G => slv(G) >= 4 ? 3 : 2, lvUp = G => G.sy ? (1 + .01 * (tlv(G) - 1)) * (slv(G) >= 8 ? 1.05 : 1) : 1;
/* ---- ZINE ---- */
const ZT = [{ n: '町の散歩地図', d: '海沿いの道と、寄り道の店', g: [0, 1], a: '栞と陽菜' }, { n: '栞の偏愛10冊', d: '好きな本だけを、長く語る', g: [2], a: '栞' }, { n: '海辺の台所', d: '町の人に聞いた、いつもの献立', g: [1], a: '町の人' }, { n: '常連さんの寄せ書き', d: '1ページずつ、好きな1冊のこと', g: [0, 2], a: '常連さん', w: G => G.sy.sn.rp >= 3, y: '常連さんが3人になると選べる' }, { n: '詩と小さな写真', d: '夜に1編ずつ読むための冊子', g: [3], a: '栞' }, { n: '陽菜の放課後日記', d: '高校生が見た、本屋の1か月', g: [3, 2], a: '陽菜' }];
/* つくる本の目的と、売れたときに広がる影響。値は0から3
   kk 地域貢献（関係人口と町の文化）、aw 知名度、rp 常連さん、fw SNS、bk その分野の本の売れ行き */
const ZGO = [{ n: '地域に役立つ', c: '#2f8f5b', f: { kk: 3, aw: 2, bk: 1 }, t: '持って歩いた人が、町の店にも立ち寄る' }, { n: '本の魅力を伝える', c: '#4d7fc4', f: { bk: 3, rp: 2, aw: 1 }, t: '紹介した分野の本が、店でよく売れる' }, { n: '町の暮らしを残す', c: '#c9853f', f: { kk: 2, rp: 2, bk: 2 }, t: '載った人が、友だちを連れてくる' }, { n: '読む人をつなぐ', c: '#d9583b', f: { rp: 3, kk: 1, bk: 1 }, t: '書いた人も読んだ人も、また店に来る' }, { n: '作品を届ける', c: '#7a5aa8', f: { fw: 3, aw: 2, rp: 1 }, t: '写真に撮られて、遠くの人にも届く' }, { n: '若い人に届ける', c: '#d1658b', f: { aw: 3, fw: 2, kk: 1 }, t: '学校で回し読みされて、店が知られる' }];
const ZEF = [['kk', '地域貢献', 'kan', '売れるたびに、関係人口と町の文化がふえる'], ['aw', '知名度', 'know', '売れるたびに、店を知っている人がふえる'], ['rp', '常連さん', 'fan', '売れるたびに、常連さんがふえる'], ['fw', 'SNS', 'post', '売れるたびに、フォロワーがふえる'], ['bk', '本の売れ行き', 'books', '紹介した分野の本が、しばらく売れやすくなる']], ZEU = { kk: .07, aw: .55, rp: .035, fw: .35, bk: .0022 };
/* m 部が売れたときの影響。とじ方がよいほど、大きい */
const zEst = (t, b, m) => Object.fromEntries(ZEF.map(([k]) => [k, (ZGO[t].f[k] || 0) * ZEU[k] * ZB[b].q * m])), zBk = (G, g) => lxOf(G)?.gb?.[g] || 0;
function zFx(G, z, m) { const q = lxOf(G), s = G.sy.sn, e = zEst(z.t, z.b, m), T = q.zi ||= {}, Z = z.fx ||= {}; if (e.kk) { kkAdd(G, 'zine', e.kk); yk(G, e.kk * .15) } if (e.aw) { e.aw = snAw(s, e.aw); s.aw += e.aw } if (e.rp) { const r0 = s.rp; s.rp = Math.max(r0, Math.min(200, r0 + e.rp)); e.rp = s.rp - r0 } if (e.fw) s.fw += e.fw; if (e.bk) for (const g of ZT[z.t].g) (q.gb ||= {})[g] = Math.min(.3, zBk(G, g) + e.bk); for (const k in e) { T[k] = (T[k] || 0) + e[k]; Z[k] = (Z[k] || 0) + e[k] } }
const ZRE = 90, ZB = [{ n: 'コピー紙とホチキス', a: 40, q: 1, lv: 3, d: 3 }, { n: '色紙と糸とじ', a: 95, q: 1.35, lv: 6, d: 5 }, { n: '活版の表紙', a: 230, q: 1.8, lv: 9, d: 8 }], ZNM = [30, 50, 100, 200], ZLV = [3, 6, 6, 9], ZPR = [300, 500, 800, 1200], zNew = () => ({ t: 0, b: 0, n: 0, p: 1 });
const zCalc = (G, o) => { const b = ZB[o.b], n = ZNM[o.n], q = lxOf(G), un = Math.round(b.a * (G.fac?.zine ? .7 : 1)), c = 1500 + un * n, rep = q.t[o.t] || 0, pf = clamp(1.45 - ZPR[o.p] / (780 * b.q), .15, 1.15), w = pf * b.q * Math.pow(.8, rep); return { un, n, c, w, pf, rep, d: Math.max(2, b.d - (G.fac?.zine ? 2 : 0) - (wsN(G) ? 1 : 0)), be: Math.ceil(c / ZPR[o.p]) } };
const zWhy = (G, o) => { const l = slv(G), c = zCalc(G, o), q = lxOf(G); return l < 3 ? '店Lv.3で、つくれるようになる' : q.zw ? 'いま、1つつくっています' : ZT[o.t].w && !ZT[o.t].w(G) ? ZT[o.t].y : l < ZB[o.b].lv ? `店Lv.${ZB[o.b].lv}で選べる` : l < ZLV[o.n] ? `店Lv.${ZLV[o.n]}で選べる` : G.cash.shop < c.c ? 'お金が足りません' : tmNo(G, 'zine', 3) };
function zMake(G, o) { if (zWhy(G, o)) return null; const q = lxOf(G), c = zCalc(G, o); lvPay(G, -c.c); q.zw = { ...o, w: c.w, c: c.c, d: c.d, D: c.d }; return q.zw }
/* 店のお金の出し入れ。月の途中なら、その月の記録にも足す */
const lvPay = (G, v) => { G.cash.shop += v; const r = !pro(G) && G.hist[G.hist.length - 1]; if (r?.cash) r.cash.shop += v };
const zStock = G => sum(lxOf(G).z.map(z => z.n)), zUn = (z, G) => `「${ZT[z.t].n}」`;
/* ---- 出店 ---- */
const EVT = [
  { k: 'doku', n: '店で読書会', d: '夜の店に8人。1冊の話を、ゆっくりする', lv: 2, tl: 1, fee: 2000, ld: 2, vis: 8, bk: 8, home: 1, rp: 2.2, aw: 6, like: [2, 4], x: 14 },
  { k: 'ws', n: '店でワークショップ', d: '台を囲んで、10人でつくる。豆本、しおり、ZINE', lv: 2, tl: 1, fee: 4000, ld: 3, vis: 10, bk: 10, home: 1, rp: 3, aw: 18, inc: 1500, like: [3, 5], x: 26, nd: 'ws' },
  { k: 'hako', n: '商店街の一箱古本市', d: '軒先に、箱を1つずつ並べる市', lv: 5, tl: 1, fee: 3000, ld: 3, vis: 70, bk: 30, rp: 1.4, aw: 45, like: [1, 3], x: 40 },
  { k: 'talk', n: '店でトークイベント', d: '紡が、本づくりの話をする。25人まで', lv: 6, tl: 1, fee: 15000, ld: 4, vis: 25, bk: 20, home: 1, rp: 5, aw: 40, inc: 1000, like: [1, 4], x: 45 },
  { k: 'mar', n: '海辺のマルシェ', d: '家族づれが多い。暮らしと絵本が人気', lv: 5, tl: 2, fee: 8000, ld: 4, vis: 160, bk: 40, rp: 2.2, aw: 90, like: [0, 2], g: [1, 3], x: 70 },
  { k: 'ichi', n: 'となり町の本の市', d: '本が目当ての人が、300人来る', lv: 7, tl: 3, fee: 15000, ld: 5, vis: 300, bk: 60, rp: 3, aw: 170, like: [1, 3], x: 110 },
  { k: 'soku', n: '小冊子の即売会', d: 'ZINEを探す人が集まる。本はあまり売れない', lv: 7, tl: 4, fee: 12000, ld: 5, vis: 260, bk: 20, rp: 2.4, aw: 200, like: [4, 5], zx: 2.6, bx: .35, x: 130 },
  { k: 'fes', n: '〔店〕のブックフェア', d: '年に1度、〔店〕が主催する。町じゅうの本好きが来る', lv: 10, tl: 6, fee: 30000, ld: 8, vis: 1200, bk: 60, rp: 14, aw: 700, inc: 0, like: [0, 1, 2, 3, 4, 5], x: 400 }];
const EB = [{ n: '手書きの値札', d: '1冊ずつひと言。本が3割多く売れる', b: 1.3, z: 1 }, { n: '試し読みの見本', d: 'ZINEが4割多く売れる', b: 1, z: 1.4 }, { n: '店の地図を配る', d: '店を知る人と、常連さんが増える', b: 1, z: 1, a: 1.7 }], eNew = () => ({ k: 'hako', n: 20, s: 0 });
const evOf = k => EVT.find(e => e.k == k), wsN = G => G.sy?.lay ? Lay.cnt(G.sy.lay, 'ws') : 0, eWhy = (G, e) => { const q = lxOf(G); return e.nd && slv(G) >= e.lv && !wsN(G) ? 'レイアウトで、ワークショップ台を置くと開く' : slv(G) < e.lv ? `店Lv.${e.lv}で開く` : tlv(G) < e.tl ? `町Lv.${e.tl}で開く` : e.k == 'talk' && G.ch.i < 1 ? '紡と出会うと開く' : e.k == 'fes' && fesW(G) ? `年に1度。あと${Math.ceil(fesW(G) / 30)}か月で、また開ける` : q.ev ? '次の予定が決まっています' : G.cash.shop < e.fee ? 'お金が足りません' : tmNo(G, 'ev', 3) };
const shopN = G => sum(G.books.map(b => b.st[0].n)), whN = G => sum(G.books.map(b => b.wh)), EDR = .6, eCap = (G, e) => Math.max(0, Math.min(slv(G) >= 7 ? e.bk : Math.min(e.bk, 30), shopN(G) + whN(G)));
/* ブックフェアは、1年に1度 */
const fesW = G => { const q = lxOf(G); return q.last.fes == null ? 0 : Math.max(0, 360 - (q.day - q.last.fes)) };
/* 見込み。同じイベントが20日以内に続くと、人の集まりが落ちる */
const eFit = (G, o) => { const e = evOf(o.k), q = lxOf(G), B = EB[o.s], ago = q.day - (q.last[o.k] ?? -99), tired = ago < 20 ? .65 : 1, l = G.books.filter(b => b.st[0].n + b.wh > 0), g = e.g ? l.filter(b => e.g.includes(b.g)).length / Math.max(1, l.length) * .8 + .7 : 1, pub = 1 + Math.min(.3, (G.sy.sn?.fw || 0) / 3000), v = e.vis * tired * (e.home ? 1 : pub * (kkN(G) >= 80 ? 1.2 : 1)) * (o.we ? 1.2 : 1) * (crWho(G, 'ev') ? .95 + .05 * crWho(G, 'ev').q : 1), z = q.z.filter(z => z.n > 0), zd = z.map(z => z.w * (e.like.includes(z.t) ? 1.5 : 1)); return { v, tired, b: v * (e.home ? .42 : .11) * g * B.b * (e.bx || 1), z: v * (e.home ? .3 : .085) * (e.zx || 1) * B.z, zd, zs: z, a: B.a || 1 } };
function eGo(G, o) { const e = evOf(o.k); if (eWhy(G, e)) return null; const q = lxOf(G); lvPay(G, -e.fee); return q.ev = { k: o.k, n: Math.min(o.n, eCap(G, e)), s: o.s, d: e.ld, D: e.ld } }
function eRun(G) { const q = lxOf(G), o = q.ev, e = evOf(o.k), f = eFit(G, o), r = { k: o.k, d: q.day, s: o.s, v: e.home ? Math.max(3, Math.min(e.vis, Math.round(f.v * (.75 + lxR(q) * .4)))) : Math.round(f.v * (.85 + lxR(q) * .3)), b: 0, by: 0, z: [], zy: 0, fee: e.fee }; let n = Math.min(o.n, eCap(G, e), Math.round(f.b * (.8 + lxR(q) * .4)));
  const L = G.books.filter(b => b.st[0].n > 0).map(b => [b, (e.g && e.g.includes(b.g) ? 2 : 1) * (.6 + lxR(q))]).sort((a, b) => b[1] - a[1]); for (let i = 0, g = 0; n > 0 && g < 400; i++, g++) { const b = L.length && L[i % L.length][0]; if (!b) break; if (b.st[0].n < 1) continue; b.st[0].n--; b.soldAll++; G.tot.sold++; G.tot.shopSold++; if (b.mine) G.tot.mine++; r.b++; r.by += b.price; n-- }
  r.o = r.oc = 0; for (const b of G.books.filter(b => b.wh > 0).map(b => [b, (e.g && e.g.includes(b.g) ? 2 : 1) * (.6 + lxR(q)) * (age(G, b) < 6 ? 1.5 : 1)]).sort((a, b) => b[1] - a[1]).map(x => x[0])) { const m = Math.min(n, b.wh, 6); if (m < 1) break; b.wh -= m; b.soldAll += m; G.tot.sold += m; G.tot.shopSold += m; if (b.mine) G.tot.mine += m; r.b += m; r.o += m; r.by += m * b.price; const c = Math.round(m * b.price * EDR); r.oc += c; if (b.mine) { G.cash.pub += c; const h = G.hist[G.hist.length - 1]; if (!pro(G) && h?.cash) h.cash.pub += c } n -= m }
  const W = sum(f.zd) || 1; f.zs.forEach((z, i) => { const m = Math.min(z.n, Math.round(f.z * f.zd[i] / Math.max(1, Math.sqrt(W)) * (.8 + lxR(q) * .4))); if (m > 0) { z.n -= m; z.s += m; zFx(G, z, m); r.z.push([z.t, m]); r.zy += m * ZPR[z.p] } });
  r.inc = Math.round((e.inc || 0) * r.v); const s = G.sy.sn; r.rp = Math.round(e.rp * f.a * (.7 + lxR(q) * .6)); r.aw = Math.round(snAw(s, e.aw * f.a * (.85 + lxR(q) * .3))); r.fw = Math.round(r.aw * .15); s.rp += r.rp; s.aw += r.aw; s.fw += r.fw; r.y = r.by + r.zy + r.inc; lvPay(G, r.y - r.oc); if (e.home) yk(G, 1); else yk(G, 2);
  r.x = e.x + sum(r.z.map(z => z[1])); q.e += r.x; q.en++; q.last[o.k] = q.day; q.ev = null; q.log = [r, ...q.log].slice(0, 6); if (G.cash.shop < 0) bank(G); return r }
/* 1日ぶん。v はきょう店に来た人数。起きたことを返す */
function lvDay(G, v = 0) { const q = lxOf(G), o = []; if (!q || !G.fac?.op) return o; { const c = cwOf(G); if (c) c.dt = cwDt(G) } const aw = evAway(G); q.day++; q.ov = aw ? q.day : -1; for (const k in q.t) q.t[k] = Math.max(0, q.t[k] - 1 / ZRE); for (const g in q.gb || {}) q.gb[g] *= .975;
  if (q.zw && --q.zw.d <= 0) { const w = q.zw, z = { t: w.t, b: w.b, p: w.p, w: w.w, N: ZNM[w.n], n: ZNM[w.n], s: 0 }; q.z = [z, ...q.z.filter(x => x.n > 0)].slice(0, 6); q.t[w.t] = (q.t[w.t] || 0) + 1; q.zc++; q.zw = null; q.e += 30; o.push({ k: 'zine', z }) }
  for (const z of q.z) if (z.n > 0) { const m = Math.min(z.n, Math.floor(v * .09 * z.w + lxR(q))); if (m > 0) { z.n -= m; z.s += m; zFx(G, z, m); lvPay(G, m * ZPR[z.p]); q.e += m; q.zd = (q.zd || 0) + m * ZPR[z.p]; o.push({ k: 'zs', m, z }) } }
  if (q.ev && --q.ev.d <= 0) { if (!crWho(G, 'ev') && cwNo(G)) { o.push({ k: 'evx', n: evOf(q.ev.k).n }); q.ev = null } else { const r = eRun(G); if (aw && !crWho(G, 'till')) r.cl = 1; o.push({ k: 'ev', r }) } }
  cwDay(G, o); calDay(G, o); tieDay(G, o); shDay(G, v, o); kkDay(G, o); o.push(...rlDay(G)); sgDay(G, v, o); wyDay(G, o); rsDay(G, o); return o }
/* レベルが上がったか。上がった分を1度だけ返す */
function lvChk(G) { const q = lxOf(G); if (!q || !G.fac?.op) return null; const a = slv(G), t = tlv(G); if (!q.n) { q.n = a; q.tn = t; q.new = a > 1 ? 1 : 0; return null } if (a <= q.n && t <= (q.tn || 1)) return null; const r = { a: q.n, b: Math.max(a, q.n), ta: q.tn || 1, tb: Math.max(t, q.tn || 1) }; if (r.b > r.a && G.sy.cw && !G.sy.cw.dn) G.sy.cw.hp += 10 * (r.b - r.a); q.n = r.b; q.tn = r.tb; r.l = SLV.filter(x => x[0] > r.a && x[0] <= r.b); r.tl = TLV.filter(x => x[0] > r.ta && x[0] <= r.tb); q.new = 1; return r }
SNT.push({ k: 'zine', n: 'ZINEができました', d: '机に並べた、できたての小冊子', q: 1.45, w: (s, G) => zStock(G) > 0, y0: 'ZINEをつくると選べる', c: ['どこで買えますか。', '手づくりって、いいですね。'] }, { k: 'fair', n: '出店のようす', d: 'イベントの台を、正面から', q: 1.6, w: (s, G) => G.sy.lx?.en > 0, y0: 'イベントに出ると選べる', c: ['きょう、寄りました！ 楽しかったです。', '次はどこに出ますか。'] });
