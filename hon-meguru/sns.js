/* 開店の日々。知ってもらう → 来てもらう → また来てもらう、を1日ずつ進める。sn はその記録 */
const SWD = '月火水木金土日', DAYH = 15, H0 = 7, hOf = t => H0 + DAYH * t, todOf = h => h < 11 ? 0 : h < 16 ? 1 : h < 19 ? 2 : 3, TODN = ['朝', '昼', '夕方', '夜'];
const SNT = [
  { k: 'cover', n: '新刊の表紙', d: '表紙の写真だけ。手間はかからない', q: .15, c: ['いいね、押しました。', '通販のページで見た気がする。'] },
  { k: 'shelf', n: '光の入る本棚', d: '木もれ日と背表紙。朝と昼に撮れる', q: 1, h: [7, 16], c: ['この棚、ずっと眺めていたい。', '背表紙の並びがいい。週末に行けるかな。', '窓の光がきれい。どこの本屋さん？'] },
  { k: 'mark', n: '手書きのしおり', d: '栞が1枚ずつ書く。紙代500円', q: 1.3, y: 500, c: ['しおりがほしくて、本を買いたくなった。', '字がやさしい。', 'この一文、何の本ですか。'] },
  { k: 'dusk', n: '夕暮れの店先', d: '明かりのともった店。夕方から撮れる', q: 1.1, h: [16, 22], c: ['帰り道にこんな店があったらなあ。', '明かりがついてる。まだ開いてますか。'] },
  { k: 'word', n: 'お客さんのひと言', d: '来た人の感想を、許しをもらって載せる', q: 1.15, w: s => s.vi >= 5, y0: '来た人が5人になると選べる', c: ['読んだ人の言葉がいちばん効く。', '同じ本、うちにもあります。'] },
  { k: 'owner', n: '棚主さんの紹介', d: '棚を借りた人が、自分でも広めてくれる', q: 1.5, w: (s, G) => G.fac.share || shBx(G).length, y0: 'シェア型本棚を置くと選べる', c: ['わたしの棚です！ 見に来てください。', '知り合いの棚がある。行ってみます。'] },
  { k: 'cafe', n: 'コーヒーと1冊', d: '1杯だけの立ち寄りも歓迎、と書く', q: 1.25, w: (s, G) => G.fac.coffee || Lay.cnt(G.sy.lay, 'cafe'), y0: 'カフェ席を置くと選べる', c: ['コーヒーだけでも入っていいんだ。', '散歩の途中に寄ります。'] },
  { k: 'maker', n: '本づくりの裏話', d: '紙と装丁を選んだ理由を、紡が話す', q: 1.35, w: (s, G) => G.sy.mk > 0, y0: '紡と本をつくると選べる', c: ['紙の話、もっと聞きたい。', '作った人の顔が見える本はいい。'] }];
const snNew = () => ({ d: 0, h: H0, fw: 0, aw: 3, vi: 0, rp: 0, bk: 0, bd: 0, on: 0, n: 0, use: {}, q: [], hist: [], feed: [], y: 0, v: 0, b: 0, pk: 0, pt: 0, good: 0, s: 7, rv: 1 });
const snR = s => { s.s = (s.s * 16807 + 11) % 2147483647; return (s.s % 10000) / 10000 };
/* 家賃と電気代は、月末にまとめて引く。rd は、最後に払った日 */
const snRent = G => Math.round(K.shopFix * rentK(G)), snDue = G => { const s = G.sy.sn; return Math.max(0, snRent(G) - sum(s.hist.filter(h => h.d > (s.rd || 0)).map(h => h.r || 0))) }, snLeft = s => 30 - (Math.max(1, s.d) - 1) % 30;
function snPayR(G) { const s = G.sy.sn, r = snDue(G); G.cash.shop -= r; s.rd = s.d; if (G.cash.shop < 0) bank(G); return r }
/* 開店した月の途中で序章が終わったとき、その月の家賃を月末に払う */
const snOwe = G => { const s = G.sy?.sn; if (!s?.owe) return 0; s.owe = 0; return snPayR(G) }, 
  snWe = s => (s.d - 1) % 7 > 4;
/* 開店。並べた什器に置ける範囲で、n 冊を買い切りで仕入れる */
const snMx = G => Math.min(Lay.books(G.sy.lay), sum(G.books.map(b => b.wh))), snC = (G, n) => Math.round(n * 1800 * (1 - K.shop));
function snOpen(G, n) { const s = G.sy.sn; G.fac.op = 1; setStores(G); let c = 0; const l = G.books.filter(b => b.wh > 0).slice(-10); n = Math.max(l.length, Math.min(n, snMx(G))); l.forEach((b, i) => { const q = Math.min(b.wh, Math.floor(n / l.length) + (i < n % l.length ? 1 : 0)); b.wh -= q; b.st[0].n += q; c += Math.round(q * b.price * (1 - K.shop)) }); G.cash.shop -= c; G.cash.pub += c; s.d = 1; s.h = H0; s.buy = c; Dsp.init(G); popOf(G); snDay(G); return c }
/* 自分で決めないまま時間がたったときの開店。おすすめの什器で始める */
function snAuto(G, p = 1) { if (!G.sy.lay) { G.sy.lay = Lay.make(p); G.cash.shop -= PROP[p].c } const l = G.sy.lay; if (!Lay.ok(l)) { l.it = l.it.filter(i => i.k == 'reg'); Lay.fill(l); G.cash.shop -= Lay.setC(l.p) } return snOpen(G, Math.min(160, snMx(G))) }
/* 朝。きょう来る人と、のぞいて通り過ぎる人を決める */
function snDay(G) { const s = G.sy.sn, we = snWe(s) ? 1.6 : .8, wl = s.wl ? 1.3 : 1; Object.assign(s, { n: 0, y: 0, v: 0, b: 0, pk: 0, cy: 0, cn: 0, sm: 0, sc: 0, q: [] }); s.aw += s.bd ? 2 : .4;
  for (let i = 0, n = 5 + Math.floor(snR(s) * 5); i < n; i++) s.q.push({ h: 9 + snR(s) * 9, k: 'pk' }); if (s.d < 2) { s.q.sort((a, b) => a.h - b.h); return }
  const le = Lay.eff(G.sy.lay); let f = s.aw * .016 * we * wl * le.v * (typeof stUp == 'function' ? stUp(G) : 1), r = 0; for (let i = 0; i < s.rp; i++) if (snR(s) < .13 * we) r++; let n = Math.floor(f) + (snR(s) < f % 1 ? 1 : 0); if (cwShut(G)) n = r = 0; else if (!s.good) n = 0; else if (!s.vi) n = 1;
  for (let i = 0; i < n + r; i++) s.q.push({ h: !s.vi ? 12.5 : 10.1 + snR(s) * 5.4, k: 'in', r: i >= n ? 1 : 0, sn: snR(s) < .7 ? 1 : 0 }); s.q.sort((a, b) => a.h - b.h) }
/* 1人が店に入る。買うか、棚を見て帰るか。帰ったあと、また来たいと思うか */
function snIn(G, e) { const s = G.sy.sn, first = !s.vi, l = G.books.filter(b => b.st[0].n > 0), no = !s.bk; s.v++; if (!e.r) s.vi++; e.no = s.vi; const E = Lay.eff(G.sy.lay); e.sl = E.sl && snR(s) < E.sl ? 1 : 0; e.mn = Math.round(e.sl ? E.stay * (.7 + .6 * snR(s)) : 3 + 4 * snR(s)); s.sm = (s.sm || 0) + e.mn; s.sc = (s.sc || 0) + e.sl;
  const F = cfL(G.sy.lay); if (e.sl && (s.cn || 0) < F.c * 8 && snR(s) < .8 || F.m && (s.cn || 0) < F.c * 8 + F.m * 6 && snR(s) < .15) { e.cup = 1; s.cn = (s.cn || 0) + 1; s.cy = (s.cy || 0) + cupY(F); G.cash.shop += Math.round(cupY(F) * CUPG) }
  if (F.k && snR(s) < (e.cup ? snkR(G.sy.lay, F) : .04)) { s.cy = (s.cy || 0) + SNP; G.cash.shop += Math.round(SNP * SNG) }
  const buy = l.length && (first || no && s.vi > 3 || snR(s) < (e.r ? .6 : .36) * (e.sl ? .9 + .9 * E.cz : .8 + .3 * E.hit) * E.b * Dsp.buy(G)); e.b = buy ? Dsp.pick(G, l, snR(s)).id : null;
  if (!e.r && (snR(s) < .1 + (s.tk ? .07 : 0) + (buy ? .07 : 0) + (e.sl ? .05 + .3 * E.cz : 0) + (s.bd ? .02 : 0) || s.vi >= 14 && !s.rp)) { s.rp++; e.fan = 1 } if (buy) { s.q.push({ h: e.h + 4.2, k: 'pay', b: e.b }); s.q.sort((a, b) => a.h - b.h) } return e }
/* カフェ。1杯500円、もうけは65％。席の数で、出せる数が決まる。コーヒーメーカーがあると、持ち帰りも出せて、1杯80円上がる。
   軽食は1品650円、もうけは50％。コーヒーを買う人の3割ほどが一緒に買う。レジの近くなら、さらに売れる */
const CUP = 500, CUPG = .65, SNP = 650, SNG = .5;
const cfL = l => ({ c: Lay.cnt(l, 'cafe'), m: Lay.cnt(l, 'cm'), k: Lay.cnt(l, 'snk') }), cupY = f => CUP + (f.m ? 80 : 0), snkR = (l, f) => f.k ? (.18 + .12 * f.k) * (Lay.snR2(l) ? 1.3 : 1) : 0;
function cfOf(G) { const l = G.sy?.lay; if (!l) return { n: 0, y: 0, p: 0 }; const e = Lay.eff(l), f = cfL(l), v = (G.rep?.sold?.[0] || 0) * 2, n = Math.round(Math.min(v * e.sl * .7, f.c * 60) + Math.min(v * .12, f.m * 45)), q = Math.round(Math.min(n * snkR(l, f) + (f.k ? v * .04 : 0), f.k * 60)), k = G.fac?.coffee ? incOf(G, 'coffee') : 0; return { n, q, y: n * cupY(f) + q * SNP + k, p: Math.round(n * cupY(f) * CUPG + q * SNP * SNG) } }
const cfOn = G => !!(G.fac?.coffee || G.sy?.lay && ['cafe', 'cm', 'snk'].some(k => Lay.cnt(G.sy.lay, k)));
function snPay(G, e) { const s = G.sy.sn, b = G.books.find(b => b.id == e.b); if (!b || b.st[0].n < 1) return null; b.st[0].n--; b.st[0].sold++; sgAdd(G, b, 1); b.soldAll++; G.tot.sold++; G.tot.shopSold++; if (b.mine) G.tot.mine++; G.cash.shop += b.price; s.bk++; s.b++; s.y += b.price; s.yt = (s.yt || 0) + b.price; return b }
/* 発信。同じ題材が続くと、反応が落ちる */
const snQ = (G, i) => { const s = G.sy.sn, T = SNT[i], a = s.pt - (s.use[T.k] ?? -9); return T.q * (a < 2 ? .35 : a < 3 ? .6 : a < 4 ? .85 : 1) * (s.h >= 19 ? 1.2 : s.h >= 12 && s.h < 13.5 ? 1.1 : 1) };
const snWhy = (G, i) => { const s = G.sy.sn, T = SNT[i]; return T.w && !T.w(s, G) ? T.y0 : s.n >= SNX(G) ? `きょうは、もう${SNX(G)}回発信した` : T.h && (s.h < T.h[0] || s.h >= T.h[1]) ? (T.h[1] == 22 ? '夕方から撮れる' : 'あすの朝に撮れる') : cwOf(G) ? tmNo(G, 'sns', 1) : '' };
/* 小さな町の店なので、知っている人もフォロワーも、多くなるほど増えにくい */
const snAw = (s, v) => v / (1 + Math.pow(s.aw / 1800, 1.4));
/* 前の版でふくらんだ数を、町の本屋の大きさに直す。1度だけ */
const snFix = G => { const s = G?.sy?.sn; if (!s || s.rv) return; const f = (x, a, k) => x > a ? Math.round(a + k * Math.log(x / a)) : x; s.fw = f(s.fw, 200, 260); s.aw = f(s.aw, 600, 600); s.feed = (s.feed || []).map(p => ({ ...p, lk: Math.min(p.lk, Math.max(1, Math.round(s.fw * .055))), nf: Math.min(p.nf, 5), rc: Math.min(p.rc, 20) })); s.rv = 1 };
const snMv = G => { const s = G.sy.sn; const l = G.hist[G.hist.length - 1]?.sold?.[0]; return !G.sy.pro && s.mv == null && l ? Math.round(l * 2) : G.sy.pro || s.mv == null ? sum((s.hist || []).slice(-30).map(h => h.v || 0)) + (s.v || 0) : s.mv };
function snPost(G, i, by, bq) { const s = G.sy.sn, T = SNT[i], ls = Lay.eff(G.sy.lay).s, q = snQ(G, i) * (by ? bq || .75 : 1) * (.85 + snR(s) * .3), tm = by ? 1 : [1, .5, .3][Math.min(2, s.n)]; s.pt++; s.use[T.k] = s.pt; s.n++; if (T.y) G.cash.shop -= T.y; const w = s.fw / (s.fw + 900), lk = Math.max(1, Math.round(q * ls * (2 + s.fw * .055 / (1 + s.fw / 8000)))), nf = Math.round(q * tm * (1.3 + 7 * w) / (1 + s.fw / 2500) + snR(s) - .5), rc = snAw(s, q * tm * (1 + (ls - 1) * .4) * (5 + 26 * s.fw / (s.fw + 80))); s.fw += Math.max(0, nf); s.aw += rc; if (T.q >= .5) s.good++; const c = T.q < .5 && s.fw < 40 ? T.c[0] : T.c[s.pt % T.c.length]; const f = { d: s.d, k: T.k, lk, nf: Math.max(0, nf), rc: Math.round(rc), c, by: by || 0 }; s.feed = [f, ...s.feed].slice(0, 8); return f }
const snBest = G => SNT.map((T, i) => [i, snWhy(G, i) ? -1 : snQ(G, i)]).sort((a, b) => b[1] - a[1])[0][0];
/* 夜。1日をまとめる */
function snNight(G) { const s = G.sy.sn, end = s.d % 30 == 0, o = { d: s.d, v: s.v, b: s.b, y: s.y, pk: s.pk, c: s.cy || 0 }; if (end) o.rent = snPayR(G); s.hist = [...s.hist, o].slice(-30); o.lx = lvDay(G, o.v); s.hist[s.hist.length - 1] = { ...o, lx: undefined }; s.d++; s.h = H0; snDay(G); return o }
/* dh 時間ぶん進める。起きたことを返す */
function snStep(G, dh, auto) { const s = G.sy.sn, o = [], h1 = s.h + dh; while (s.q[0] && s.q[0].h <= Math.min(h1, H0 + DAYH)) { const e = s.q.shift(); if (e.k == 'pk') { s.pk++; o.push(e) } else if (e.k == 'in') o.push(snIn(G, e)); else { const b = snPay(G, e); if (b) o.push({ ...e, bk: b }) } }
  if (auto && s.on && !s.n && s.h < 19.5 && h1 >= 19.5) o.push({ k: 'post', f: snPost(G, snBest(G), 1) }); if (s.h < 19 && h1 >= 19) o.push({ k: 'shut' }); s.h = h1; if (h1 >= H0 + DAYH) o.push({ k: 'night', o: snNight(G) }); return o }
const PRO = [mF('op'), { id: 'n1', n: '店の前に、黒板を出す', u: '', t: G => [G.sy.sn.bd, 1], go: 'sbd' }, { id: 'n2', n: '店のSNSを始める', u: '', t: G => [G.sy.sn.on, 1], go: 'son' }, { id: 'n3', n: '最初の1冊を売る', u: '冊', t: G => [G.sy.sn.bk, 1] }, { id: 'n4', n: '店を知っている人を、150人にする', u: '人', t: G => [Math.floor(G.sy.sn.aw), 150] }, { id: 'n5', n: 'のべ30人に、来てもらう', u: '人', t: G => [G.sy.sn.vi, 30] }, { id: 'n6', n: '常連さんを、5人つくる', u: '人', t: G => [G.sy.sn.rp, 5] }]; PRO[0].id = 'n0'; PRO[0].n = '〔店〕のシャッターを開ける';
const pro = G => !!G?.sy?.pro;
/* 序章のあと。知っている人と常連さんの数が、毎月の売れ行きを決める */
const snUp = G => { const s = G.sy?.sn; return s ? clamp(.32 + .33 * Math.min(1, s.aw / 1500) + .5 * Math.min(1, s.rp / 60), .32, 1.15) : 1 };
function snMonth(G, posts) { const s = G.sy.sn; if (!s) return; for (let i = 0; i < posts; i++) { s.n = 0; s.h = i % 2 ? 12 : 20; if (s.on) snPost(G, snBest(G), 1) } s.n = 0; s.aw *= .96; s.fw = Math.round(s.fw * .985); const n = (G.rep.sold[0] || 0) * 1.6; s.mv = Math.round(n * 1.25); s.vi += s.mv; s.rp = Math.round(Math.min(s.rp * .985 + n * .02 * (1 + .6 * (Lay.eff(G.sy.lay).cz || 0)) * (1 - s.rp / 160), 160)) }
/* 見ていない間の序章。d 日ぶん進める */
function snAway(G, d) { const a = { v: 0, b: 0, y: 0 }; for (let i = 0; i < d; i++) { if (!G.fac.op) snAuto(G); const s = G.sy.sn; if (s.d > 1) s.bd = s.on = 1, s.fw = Math.max(s.fw, 12); for (let k = 0; k < 40; k++) { const o = snStep(G, .5, 1).find(e => e.k == 'night'); if (o) { a.v += o.o.v; a.b += o.o.b; a.y += o.o.y; break } } } return a }
