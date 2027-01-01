/* 工事と章。工事はゲームの月で進み、町のレベルで建てられるものが増える */
const FAC = {
  cafe: { n: '本のカフェ', who: 'shop', lv: 2, c: 1200000, t: 2, d: '〔店〕の売れ行きが6％上がる', col: ['#8a5a2b', '#6b431c', '#f3dfc0'] },
  bunko: { n: '文庫の編集室', who: 'pub', lv: 3, c: 3000000, t: 3, d: '自社の本が、発売したあとも長く売れる', col: ['#d8402a', '#b0301d', '#ffe3d6'] },
  hub: { n: '共同配送センター', who: 'tori', lv: 5, c: 2500000, t: 3, d: '運賃が12％下がる', col: ['#0f7a6b', '#0a5d51', '#cdeee4'] },
  read: { n: '読み聞かせの広場', who: 'clerk', lv: 6, c: 900000, t: 1, d: '〔店〕で、文芸と絵本が12％多く売れる', col: ['#1f6fb8', '#164f85', '#d3e8fa'] },
  ebook: { n: '電子書籍の編集室', who: 'pub', lv: 8, c: 5000000, t: 4, d: '自社の本が売れると、その1割の電子版も売れる', col: ['#5a3fa8', '#432d85', '#e3dbf8'] },
  kiosk: { n: '駅前の出張売り場', who: 'shop', lv: 10, c: 3000000, t: 3, d: '〔店〕の売れ行きが15％上がる', col: ['#e39a35', '#c27d20', '#fff0cf'] },
  fair: { n: 'ブックフェア会場', who: 'pub', lv: 14, c: 8000000, t: 5, d: '読書週間と読書の秋に、すべての店で15％多く売れる', col: ['#b8336a', '#8f2450', '#fbdce8'] },
  lib: { n: '町の図書館', who: 'pub', lv: 18, c: 12000000, t: 6, d: '町で本を読む人が5％増える', col: ['#4a5fc1', '#36479a', '#dde3fb'] },
  // ストーリーモードだけの建物と、土地の片づけ。sy は開く章、nd は先に要るもの、hl は要る本店のレベル
  op: { n: '〔店〕のシャッターを開ける', who: 'shop', lv: 1, sy: 0, c: 100000, t: 1, d: '空き家を直して、本屋を開く' },
  share: { n: 'シェア型本棚', who: 'shop', lv: 1, sy: 0, nd: 'op', c: 150000, t: 1, d: '棚を貸して、毎月決まった収入が入る' },
  kuchi: { n: '小口取引の窓口', who: 'pub', lv: 1, sy: 1, nd: 'op', c: 200000, t: 2, d: '全国の小さな本屋から、1冊単位の注文が届く' },
  lot1: { n: '路地裏の片づけ', who: 'clerk', lv: 1, sy: 2, c: 150000, t: 1, d: '古い雑誌と段ボールをどけて、建てられる土地を広げる' },
  coffee: { n: 'コーヒースタンド', pl: 'コーヒー', who: 'shop', lv: 1, sy: 2, nd: 'lot1', c: 500000, t: 2, d: '毎月の収入が増え、読書欲も上がる', col: ['#7a4a26', '#5a3418', '#f0dcc0'] },
  zine: { n: 'ZINE工房', pl: 'ZINE', who: 'pub', lv: 1, sy: 2, nd: 'lot1', c: 400000, t: 2, d: '書店に小冊子の収入が入り、棚の魅力も上がる', col: ['#b8336a', '#8f2450', '#fbdce8'] },
  lot2: { n: '駅前と海沿いの片づけ', who: 'shop', lv: 1, sy: 3, hl: 3, c: 400000, t: 2, d: '霧が晴れて、駅前・道の駅・高校へ広がる' },
  michi: { n: '道の駅ブックコーナー', who: 'shop', lv: 1, sy: 3, nd: 'lot2', c: 1200000, t: 3, d: '観光に来た人が、郷土の本や絵本を買う' },
  hs: { n: '放課後書店', who: 'clerk', lv: 1, sy: 3, nd: 'lot2', c: 600000, t: 2, d: '高校生が本を選んで売る。若い読者が増える' },
  park: { n: '駅前ブックパーク', pl: 'ブックパーク', who: 'pub', lv: 1, sy: 3, nd: 'lot2', c: 800000, t: 2, d: '一箱古本市を開ける広場。読書欲が大きく上がる', col: ['#4f9a4a', '#37753a', '#dff0cf'] },
  lot3: { n: '旧印刷工場の片づけ', who: 'pub', lv: 1, sy: 4, hl: 5, c: 1000000, t: 3, d: '古い工場をどけて、作り手の村をつくる土地にする' },
  digi: { n: '電子書籍と音声のスタジオ', pl: '電子と音声', who: 'pub', lv: 1, sy: 4, nd: 'lot3', c: 2500000, t: 3, d: '自社の本が売れると、電子版と音声版の売上も入る', col: ['#5a3fa8', '#432d85', '#e3dbf8'] },
  goods: { n: '物語のグッズ工房', pl: 'グッズ', who: 'pub', lv: 1, sy: 4, nd: 'lot3', c: 2000000, t: 3, d: '町の物語がグッズと地図になり、毎月の収入になる', col: ['#e39a35', '#b97618', '#fff0cf'] },
  fes: { n: 'ブックフェスの広場', pl: 'ブックフェス', who: 'pub', lv: 1, sy: 4, nd: 'lot3', c: 2500000, t: 3, d: '全店で5％多く売れ、読書欲も上がる', col: ['#d8402a', '#a72c1a', '#ffe3d6'] } };
const FK = Object.keys(FAC), fkOf = G => FK.filter(k => FAC[k].sy != null ? G.sy && G.ch.i >= FAC[k].sy : !G.sy || G.ch.i >= 5 && k != 'ebook' || k == 'hub' && G.ch.i >= 2), CREW = 12, siteInit = G => { G.bl = G.bl || { q: [], ap: 2, n: 0 }; G.fac = G.fac || {}; G.ch = G.ch || { i: 0, ok: {}, got: {} }; return G.bl };
const slots = G => 2 + (G.lv + 1 >= CREW ? 1 : 0), siteFree = G => slots(G) - G.bl.q.filter(w => !G.sy || w.k != 'shop').length, busyW = (G, k) => G.bl.q.find(w => w.k == k);
const facLv = (G, k) => G.sy ? 1 : FAC[k].lv, HUBS = { n: '共同配送デポ', c: 400000, t: 2, d: '取次の現場が開く。ほかの店の荷物とまとめて、運賃を下げる' };
const wkInfo = (G, k) => G.sy && k == 'hub' ? { ...HUBS, p: 'tori', who: 'tori' } : G.sy && k == 'shop' ? { n: '〔店〕の増築', d: (x => x.t ? `${x.a[2]}坪から${x.b[2]}坪へ。床が広がり、来る人も増える` : '棚を高くして、冊数を増やす')(extOf(G)), c: extOf(G).c, t: Math.min(3, 1 + Math.floor(G.eq.shop / 3)), p: 'shop', who: 'shop' } : FAC[k] ? { n: FAC[k].n, d: FAC[k].d, c: FAC[k].c, t: FAC[k].t, p: purse(FAC[k].who), who: FAC[k].who } : { n: EQ[k].n, d: EQ[k].d, c: eqC(G, k), t: Math.min(6, 1 + Math.floor(G.eq[k] / 4)), p: purse(k), who: k };
const facOpen = (G, k) => !G.fac[k] && !busyW(G, k) && G.lv + 1 >= facLv(G, k);
// いま始められるか。始められないときは、理由を返す
const wkWhy = (G, k, spare = 0) => { if (FAC[k]?.sy != null && !(G.sy && G.ch.i >= FAC[k].sy)) return 'まだ開かない'; if (G.sy && FAC[k]?.nd && !G.fac[FAC[k].nd]) return `先に${FAC[FAC[k].nd].n}`; if (G.sy && FAC[k]?.hl > G.eq.shop + 1) return `〔店〕を${FAC[k].hl - 1}回増築すると開く`; if (G.sy && !FAC[k] && (k == 'tori' && !G.fac.hub || k != 'tori' && !G.fac.op)) return 'まだ開かない'; if (G.sy && k == 'pub' && G.ch.i < 3) return '第4章で開く'; if (FAC[k] && G.fac[k]) return '完成'; if (busyW(G, k)) return '工事中'; if (FAC[k] && G.lv + 1 < facLv(G, k)) return `町Lv.${facLv(G, k)}で開く`; const w = wkInfo(G, k); if (G.cash[w.p] - w.c < spare) return 'お金が足りない'; return siteFree(G) < 1 && !(G.sy && k == 'shop') ? '職人がいない' : '' };
function wkStart(G, k) { const w = wkInfo(G, k); G.cash[w.p] -= w.c; const r = G.hist[G.hist.length - 1]; if (r?.cash) r.cash[w.p] -= w.c; G.bl.q.push({ k, m: G.m, end: G.m + w.t, t: w.t, c: w.c }); return w }
const wkDone = (G, w) => { G.bl.q = G.bl.q.filter(x => x != w); G.bl.n++; if (FAC[w.k]) G.fac[w.k] = 1; else { G.eq[w.k]++; if (w.k == 'shop') Lay.grow(G) } popOf(G) };
const siteTick = G => { const d = G.bl.q.filter(w => w.end <= G.m); d.forEach(w => wkDone(G, w)); return d.map(w => w.k) };
const popOf = G => G.pop = 1 + .03 * G.lv + (G.fac?.lib ? .05 : 0);
/* おまかせの工事。章の課題になっている建物、ほかの建物、設備の順 */
function siteAuto(G, on = {}) { const o = [], ks = ['pub', 'tori', 'shop', 'clerk'], need = chNow(G).l.map(x => x.fac).filter(Boolean), sv = {}; for (const k of [...fkOf(G).sort((a, b) => need.includes(b) - need.includes(a) || FAC[a].lv - FAC[b].lv), ...ks.sort((a, b) => G.eq[a] - G.eq[b])]) { const w = FAC[k] ? FAC[k].who : k; const p = purse(w); if (on[w] === 0 || G.sy && k == 'shop' && G.eq.shop >= [0, 1, 2, 3, 4, 99][G.ch.i] || sv[p] && !FAC[k] && !(k == 'shop' && (G.ch.i == 3 && G.eq.shop < 2 || G.ch.i == 4 && G.eq.shop < 4))) continue; const y = wkWhy(G, k, SPARE[w] * (G.sy ? .12 : 1)); if (y) { if (G.sy && FAC[k] && y == 'お金が足りない') sv[p] = 1; continue } wkStart(G, k); o.push(k) } return o }
/* 建物と設備の効き目 */
const dk = (G, b) => b.mine && G.fac?.bunko ? .77 : .72;
const facUp = (G, b, s) => (s ? 1 : shopUp(G) * (G.sy && typeof tfG == 'function' ? tfG(G, b.g) * ekUp(G, b) : 1) * (G.fac?.cafe ? 1.06 : 1) * (G.fac?.kiosk ? 1.15 : 1) * (G.fac?.read && (b.g == 0 || b.g == 3) ? 1.12 : 1)) * (G.fac?.fair && EV(G).k == 'week' ? 1.15 : 1) * syUp(G, b, s);
/* 章ごとの課題。t は [いまの値, 目標]。low は、目標以下で達成 */
const lastR = G => G.hist[G.hist.length - 1], rrOf = G => { const r = lastR(G); if (!r) return null; const c = cumOf(r); return c.to ? c.back / c.to * 100 : null }, prfOf = (r, k) => r?.fin ? r.fin[k][0] - sum(r.fin[k][1].map(x => x[1])) : null;
const blk = (G, n = 1) => { let c = 0; for (let i = G.hist.length - 1; i >= 0; i--) { const r = G.hist[i]; if (!r.fin || ['pub', 'tori', 'shop'].some(k => prfOf(r, k) <= 0)) break; c++ } return Math.min(c, n) };
const mF = k => ({ id: k, fac: k, n: `${FAC[k].n}を建てる`, u: '', t: G => [G.fac[k] ? 1 : 0, 1] }), mS = n => ({ id: 's' + n, n: `読者に、あわせて${(n / 1e4).toLocaleString()}万冊届ける`, u: '冊', t: G => [G.tot.sold, n] }), mR = n => ({ id: 'r' + n, n: `1か月の返品率を${n}％以下にする`, u: '％', low: 1, t: G => [rrOf(G), n] }), mB = n => ({ id: 'b' + n, n: n > 1 ? `${n}か月つづけて、3社とも黒字にする` : '3社とも黒字の月をつくる', u: 'か月', t: G => [blk(G, n), n] }), mE = n => ({ id: 'e' + n, n: `設備を、あわせて${n}回強化する`, u: '回', t: G => [sum(Object.values(G.eq)), n] });
const CH = [
  ['本を、町にひとまわりさせる', [mS(10000), { id: 'w1', n: '工事を1つ終える', u: '回', t: G => [G.bl.n, 1] }, { id: 'o1', n: '自社の本を3点発売する', u: '点', t: G => [G.bn2 || 0, 3] }]],
  ['返本を減らす', [mR(30), mF('cafe'), { id: 'g1', n: '書店の利益を、1か月10万円にする', u: '円', t: G => [prfOf(lastR(G), 'shop'), 1e5] }]],
  ['1冊を長く売る', [mF('bunko'), { id: 'p3', n: '販促を3件やりきる', u: '件', t: G => [prOf(G).n3 || 0, 3] }, mB(1)]],
  ['むだなく運ぶ', [mF('hub'), { id: 'f7', n: 'トラックの荷台を、平均で半分うめる', u: '％', t: G => [(lastR(G)?.fill || 0) * 100, 50] }, mR(25)]],
  ['読者を増やす', [mF('read'), { id: 'm15', n: '1か月に15,000冊届ける', u: '冊', t: G => [sum(lastR(G)?.sold || [0]), 15000] }, mE(10)]],
  ['紙の外へ出る', [mF('ebook'), mB(3), mS(200000)]], ['駅へ出る', [mF('kiosk'), mR(20), mE(20)]], ['町の本の祭り', [mF('fair'), mB(6), mS(500000)]], ['本を読む町になる', [mF('lib'), mE(40), mS(1000000)]]];
const chNow = G => { const y = syCh(G); if (y) return y; const i = (G.ch?.i || 0) - (G.sy ? 3 : 0); if (CH[i]) return { i: G.ch?.i || 0, n: CH[i][0], l: G.sy ? CH[i][1].map(x => x.fac == 'ebook' ? mF('digi') : x) : CH[i][1] }; const j = i - CH.length + 1; return { i: G.ch?.i || 0, n: 'さらに遠くの読者へ', l: [mS(1000000 + 500000 * j), mE(40 + 8 * j), { ...mB(6), id: 'b6' }] } };
const chChk = G => { const c = chNow(G); for (const x of c.l) { const [v, n] = x.t(G); if (v != null && (x.low ? v <= n : v >= n)) G.ch.ok[x.id] = 1 } return c.l.filter(x => G.ch.ok[x.id] && !G.ch.got[x.id]) };
// 1つの課題で応援1回。章を終えると、応援がもう1回と、町の力20
const chGet = (G, id) => { const c = chNow(G); G.ch.got[id] = 1; G.bl.ap++; if (c.l.every(x => G.ch.got[x.id])) { G.bl.ap++; if (c.pre) { G.sy.pro = 0; G.sy.sn.owe = G.sy.sn.d % 30 != 1 || G.sy.sn.d < 2 ? 1 : 0; G.ch = { i: 0, ok: {}, got: {} }; return c } G.ch = { i: c.i + 1, ok: {}, got: {} }; return c } return null };
