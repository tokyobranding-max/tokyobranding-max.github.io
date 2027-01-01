/* 棚の作戦。売れ行きと在庫から本を分け、売れる本はもっと売り、動かない本には手を打つ。
   G.sy.sg = { a: [{ k: 種類, n: 名前, t: [題名], q: 企画の番号, d: 残りの日数, D: 日数, x: 作戦で増えた冊数, y: 増えた売上 }], log: [] }
   b.xs は、[通しの日, 冊数] の並び。1日ずつの売れた数のうち、月の計算に入らない分 */
const SGK = {
  push: { n: '目立つ場所へ', i: 'star', d: 14, c: 0, hp: 2, t: '面出しか平台に移して、もっと売る' },
  fair: { n: '企画をつくる', i: 'fes', d: 20, c: 3000, hp: 5, t: '合う本を集めて札を立て、まとめて売る' },
  pop: { n: '手書きPOP', i: 'bubble', d: 14, c: 300, hp: 2, t: '読んだ人のひとことで、手に取ってもらう' } };
const sgOf = G => G.sy.sg || (G.sy.sg = { a: [], log: [] }), sgMx = G => { const l = slv(G); return l >= 6 ? 4 : l >= 3 ? 3 : 2 }, sgOn = (G, t) => sgOf(G).a.find(s => s.t.includes(t)), sgFree = G => sgMx(G) - sgOf(G).a.length;
const sgAdd = (G, b, n) => { const d = lxOf(G)?.day || 0, l = b.xs = (b.xs || []).filter(x => x[0] > d - 30), e = l[l.length - 1]; e?.[0] == d ? e[1] += n : l.push([d, n]) };
/* 直近30日に売れた数。live はいま流れている月、day はその何日目か。w は記録のある日数 */
function sgSale(G, live, day) { const o = new Map(), H = G.hist || [], i = live ? H.indexOf(live) : -1, pv = live ? H[i < 0 ? H.length - 1 : i - 1] : H[H.length - 1], add = (r, a, z) => { for (let k = a; k < z; k++) for (const id in r?.day?.[k]?.bk || {}) o.set(id, (o.get(id) || 0) + r.day[k].bk[id]) }; let w = 0; if (live) { add(live, 0, day); w = day } if (pv?.day) { add(pv, w, 30); w = 30 } const d = lxOf(G)?.day || 0; w = Math.max(w, Math.min(30, d + 1)); for (const b of G.books) for (const [e, n] of b.xs || []) if (e > d - 30) o.set('' + b.id, (o.get('' + b.id) || 0) + n); return { o, w: Math.max(1, w), n: b => o.get('' + b.id) || 0 } }
/* 本を4つに分ける。out 品切れ、hot 売れている、cold 売れていない、mid ふつう、new まだ日が浅い */
function sgCut(G, B, S, n) { const l = B.map(b => ({ b, s: S.n(b), n: n(b) })), av = l.reduce((a, x) => a + x.s, 0) / Math.max(1, l.length); for (const x of l) { x.p = x.s / S.w; x.left = x.p > 0 ? Math.round(x.n / x.p) : null; x.k = x.n < 1 ? 'out' : x.s >= Math.max(2, av * 1.25) ? 'hot' : S.w < 7 || !G.sy.pro && age(G, x.b) < 1 ? 'new' : x.s <= Math.max(0, av * .45) ? 'cold' : 'mid'; x.low = x.n > 0 && x.s > 1 && x.left < 10 } l.av = av; return l }
/* 合う企画を、2つまで。いまの店で使える札だけ */
const sgFair = (G, b, l) => KK.map((k, i) => [i, l.filter(x => x.k == 'cold' && k.q(x.b)).length]).filter(([i]) => i < KKN(G) && KK[i].q(b)).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
function sgGo(G, o) { const K0 = SGK[o.k]; if (sgFree(G) < 1 || G.cash.shop < K0.c) return null; lvPay(G, -K0.c); const s = { ...o, d: K0.d, D: K0.d, x: 0, y: 0 }; sgOf(G).a.push(s); return s }
/* 1日ぶん。作戦の本が、ふだんの売れ方に加えて売れる。売るのは店にある本だけ */
function sgDay(G, v, o) { const q = G.sy.sg; if (!q?.a.length) return; const lx = lxOf(G), shut = (cwShut(G) || lx.ov == lx.day && !crWho(G, 'till')), h = !pro(G) && G.hist[G.hist.length - 1], lim = b => h?.end?.[b.id] != null ? Math.min(b.st[0].n, Math.round(h.end[b.id])) : b.st[0].n;
  /* 店の在庫がなくなった本は、取次から取り寄せて売る。企画は、合う本がほかにあれば、それも並べる */
  for (const s of q.a) { s.d--; if (shut) continue; let L = s.t.map(t => G.books.find(b => b.title == t)).filter(Boolean); const has = b => lim(b) + (b.wh || 0) > 0; if (s.k == 'fair' && L.filter(has).length < 2) L = [...new Set([...L, ...G.books.filter(b => KK[s.q]?.q(b) && has(b)).sort((a, b) => lim(b) - lim(a)).slice(0, 3)])];
    for (const b of L) { const r = Math.min(1.6, v * ({ push: .035, fair: .016, pop: .02 })[s.k]); let n = Math.floor(r) + (lxR(lx) < r % 1 ? 1 : 0); const a = Math.min(n, lim(b)), m = Math.min(n - a, b.wh || 0); n = a + m; if (n < 1) continue; b.st[0].n -= a; b.st[0].sold = (b.st[0].sold || 0) + n; if (a && h?.end?.[b.id] != null) h.end[b.id] -= a; let c = 0; if (m) { b.wh -= m; c = Math.round(m * b.price * EDR); if (b.mine) { G.cash.pub += c; if (h?.cash) h.cash.pub += c } } b.soldAll += n; G.tot.sold += n; G.tot.shopSold += n; if (b.mine) G.tot.mine += n; sgAdd(G, b, n); s.x += n; s.y += n * b.price; lvPay(G, n * b.price - c) } }
  for (const s of q.a.filter(s => s.d <= 0)) { q.log = [s, ...q.log].slice(0, 5); o.push({ k: 'sg', s }) } q.a = q.a.filter(s => s.d > 0) }
