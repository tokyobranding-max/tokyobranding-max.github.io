/* 赤字になるパターン。おまかせの判断を1つだけ悪いほうに変え、同じ町・同じ月数で、ふつうの経営と比べる。数字はすべて、ゲームと同じ計算で出す */
const Red = (() => {
  const scale = (o, x) => { for (const i in o) o[i] = Math.round(o[i] * x); return o };
  const PAT = [
    { id: 'print', k: 'pub', n: '刷りすぎ', d: '売れる見込みの3倍を刷る', m: ['mp', 'ms', 'stk', 'pulp'],
      w: ['品切れが怖くて、見込みの3倍を刷る', '売れる冊数は変わらず、残りが倉庫に積もる', '印刷代と保管料だけが出ていき、最後は断裁する'], s: '倉庫の在庫が増え続けているのに、売れた冊数が変わらない', h: '部数を見込みの7割ほどから始め、足りなければ増刷する', f: { pub: (G, d) => { for (const w in d.rel) d.rel[w].print = RK(d.rel[w].print * 3); return d } } },
    { id: 're', k: 'pub', n: '増刷の見誤り', d: '少し売れた本を、毎月4,000部増刷する', m: ['mp', 'ms', 'stk', 'pulp'],
      w: ['少し売れると、勢いが続くと思って大きく増刷する', '店に並んでいる本が売れ残り、返本で戻ってくる', '返本と増刷分が重なり、在庫が二重になる'], s: '倉庫が空でも、店にはまだたくさん並んでいる', h: '倉庫の残りだけでなく店の在庫も見て、1,000部ずつ増刷する', f: { pub: (G, d) => { G.books.filter(b => b.mine && b.lastSold > 300 && age(G, b) < 4).forEach(b => d.re[b.id] = 4000); return d } } },
    { id: 'flop', k: 'pub', n: '売れない企画に宣伝費', d: 'いちばん弱い企画を選び、宣伝に150万円ずつかける', m: ['ad', 'ms', 'mp', 'pulp'],
      w: ['読まれている分野から外れた企画を選ぶ', '宣伝費で売れ行きを補おうとする', '増えた売上より、宣伝費のほうが大きくなる'], s: '宣伝した本の売上が、宣伝費に届かない', h: 'いま読まれている分野の企画を選び、宣伝は効く本だけにする', f: { pub: (G, d) => { const P = G.pitches[G.m], v = P.map(p => (p.lo + p.hi) * G.trend[G.m][p.g]); if (d.plan >= 0) d.plan = v.indexOf(Math.min(...v)); for (const w in d.rel) d.rel[w].ad = 1500000; return d } } },
    { id: 'thin', k: 'tori', n: '小分けの配送', d: '注文の半分ほどを、毎月3便に分けて運ぶ', m: ['ship', 'fare', 'per', 'fill'],
      w: ['注文の半分しか積まずに、3便を走らせる', '荷台が空いていても、1便の運賃はほとんど同じ', '1冊あたりの運賃が、取次の取り分を食いつぶす'], s: '荷台が半分以下のまま走っている', h: '便をまとめ、荷台をいっぱいにして回る', f: { tori: (G, d) => { d.A.forEach(a => { for (const i in a) a[i] = Math.floor(a[i] * .55) }); d.routes = [[2], [1], [3, 0]]; return d } } },
    { id: 'fuel', k: 'tori', n: '運賃が2倍になる', d: '運び方は同じまま、運賃だけが2倍になる', m: ['ship', 'fare', 'per', 'fill'],
      w: ['運賃が2倍に上がる', '取次の取り分は、本の定価で決まるので増えない', '運ぶ仕事が変わらないのに、もうけが消える'], s: '届けた冊数は同じなのに、毎月の現金が減る', h: '便を減らして積む量を増やし、仕分け機を強化して運賃を下げる', f: { eco: e => ({ ...e, fuel: e.fuel * 2 }) } },
    { id: 'staff', k: 'shop', n: '人の入れすぎ', d: 'アルバイト5人、時給1,300円、12時間営業にする', m: ['wage', 'gross', 'ss', 'wr'],
      w: ['忙しい日に合わせて、毎日5人を入れる', '来るお客さんの数は、ほとんど増えない', '人件費が、本の利ざやを超える'], s: '左上の「人数と売上」が、人件費が重いと出る', h: '来客数に合わせて人数を減らし、混む時間に寄せる', f: { shop: (G, d) => ({ ...d, part: 5, rate: 1300, hrs: 12 }) } },
    { id: 'bulk', k: 'shop', n: '全点を大量に仕入れる', d: '新しい本を全部、毎月1,200冊注文して返品しない', m: ['ord', 'ss', 'sst', 'gross'],
      w: ['どの本が売れるかわからず、全部を多めに頼む', '代金は、売れる前に翌月払う', '売れ残りが店に積もり、現金だけが減る'], s: '店の在庫が増えているのに、翌月の支払いが苦しい', h: '売れた分だけ注文し、動かない本は早めに返す', f: { shop: (G, d) => { for (const b of G.books) if (age(G, b) < 3) d.order[b.id] = 1200; d.back = {}; return d } } },
    { id: 'empty', k: 'clerk', n: '棚がすかすか', d: '品切れに気づかず、必要な数の3割しか発注しない', m: ['ord', 'ss', 'miss', 'gross'],
      w: ['品切れの棚を、そのままにする', '買いたい人が来ても、本がない', '売上が足りず、家賃と人件費を払えない'], s: '品切れの札が何日も残り、クレームが増える', h: '品切れを見つけたらすぐ発注し、空いた棚に在庫を出す', f: { shop: (G, d) => { scale(d.order, .3); return d } } }];
  const PK = k => k == 'clerk' ? 'shop' : k, net = (G, k) => G.cash[PK(k)] - G.loan[PK(k)];
  const NM = { mp: ['刷った冊数', '冊'], ms: ['売れた冊数', '冊'], stk: ['いま倉庫にある本', '冊'], pulp: ['断裁した本', '冊'], ad: ['宣伝費', '円'], ship: ['店に届けた冊数', '冊'], fare: ['運賃', '円'], per: ['1冊あたりの運賃', '円'], fill: ['荷台の埋まり具合', '%'], wage: ['人件費', '円'], gross: ['本の利ざや', '円'], ss: ['店で売れた冊数', '冊'], wr: ['利ざやに占める人件費', '%'], ord: ['注文した冊数', '冊'], sst: ['いま店にある本', '冊'], miss: ['買えずに終わった冊数', '冊'] };
  function month(G, p) { const f = p?.f || {}, g = (k, d) => f[k] ? f[k](G, d) : d, e0 = G.eco[G.m]; if (f.eco) G.eco[G.m] = f.eco(e0); G.role = 'all'; K.cap = capOf(G); open(G); const pd = g('pub', aiPub(G)); doPub(G, pd); doShop(G, g('shop', aiShop(G))); doTori(G, g('tori', aiTori(G))); aiClerk(G); sell(G); const m0 = G.m, w = wages(G), r = settle(G); if (f.eco) G.eco[m0] = e0; r.x2 = { ad: sum(Object.values(pd.rel).filter(o => !o.hold).map(o => o.ad)), w }; return r }
  /* n か月進める。fix を渡すと、その月からふつうの経営に戻す */
  function run(seed, p, n = 24, fix = 1e9) { const G = newGame(seed, 'all'), L = [], c = { mp: 0, ms: 0, ad: 0, ship: 0, fare: 0, wage: 0, gross: 0, ss: 0, ord: 0, fl: 0, miss: 0 }, k = p?.k || 'pub', k0 = {}; for (const q of ['pub', 'tori', 'shop']) L[q] = [net(G, q)];
    for (let i = 0; i < n; i++) { const r = month(G, i < fix ? p : null); if (i == fix) { G.part = 1; G.rate = 1150; G.hrs = 10 } for (const q of ['pub', 'tori', 'shop']) L[q].push(net(G, q)); c.mp += r.mineP; c.ms += r.mineS; c.ad += r.x2.ad; c.ship += r.ship; c.fare += r.fare; c.wage += r.x2.w; c.gross += r.gross; c.ss += r.sold[0]; c.ord += r.ord; c.fl += r.fill; c.miss += r.miss; delete r.x2 }
    c.per = c.ship ? c.fare / c.ship : 0; c.fill = c.fl / n * 100; c.wr = c.wage / c.gross * 100; c.pulp = sum(G.hist.map(h => h.pulp)); c.stk = sum(G.books.filter(b => b.mine).map(b => b.wh + b.pile)); c.sst = sum(G.books.map(b => b.st[0].n)); return { G, L, c } }
  return { PAT, NM, month, run: (...a) => { const y = STORES[0].name == ST1[0].name ? { sy: 1 } : null; setStores(null); const o = run(...a); setStores(y); return o }, net, PK };
})();
if (typeof module != 'undefined') module.exports = Red;
