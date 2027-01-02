/* 店主の体力、担当者、月のイベント予定。
   G.sy.cw = { hp: 体力, dn: 倒れている残りの日数, rs: 休む残りの日数, a: { 役割: 人 }, wg: 払った時給の合計 }
   予定は G.sy.lx.cal = { 通しの日: { k: イベント, n: 冊数, s: 見せ方, r: 毎月くり返す, we: 週末 } } */
const CRR = {
  till: { n: '店番', i: 'reg', h: 3, lv: 2, d: '店主が休む日も店を開けられる。夜の体力の戻りも早くなる' },
  sns: { n: 'SNS担当', i: 'post', h: 1, lv: 2, d: '毎日1回、いちばん反応のよさそうな写真を投稿する' },
  ev: { n: 'イベント担当', i: 'fes', h: 1, lv: 2, d: '予定がないとき、開けるイベントを選んで開く。当日も任せられる' },
  zine: { n: 'ZINE担当', i: 'zine', h: 1, lv: 3, d: '店のZINEが少なくなったら、次の1冊をつくる' },
  shelf: { n: '棚出し・補充', i: 'stock', h: 2, lv: 2, d: '届いた本を棚に出し、空いたマスを毎日うめる。本が見つけやすくなり、腕前1つにつき、売れ行きが2％上がる' },
  order: { n: '発注担当', i: 'buy', h: 1, lv: 3, d: '売り切れそうな本を、毎日見つけて注文する。棚に余裕があれば、新しい本も少しずつふやす' } };
/* 頼める人。w は時給、q は腕前（1から3） */
const CRC = { till: [['maho', 1150, 1], ['mizushima', 1200, 2], ['yu', 1400, 3]], sns: [['hina', 1150, 1], ['hori', 1250, 2], ['mikami', 1600, 3]], ev: [['ogawa', 1200, 1], ['arimura', 1300, 2], ['fujii', 1600, 3]], zine: [['nguyen', 1150, 1], ['miyake', 1350, 2], ['ohno', 1500, 3]], shelf: [['oki', 1150, 1], ['murase', 1250, 2], ['hatano', 1400, 3]], order: [['hashimoto', 1150, 1], ['uno', 1300, 2], ['sakaki', 1600, 3]] };
const CRL = { maho: '学校のお迎えまでなら、立てますよ。', mizushima: '授業のない日は、入れます。', yu: '週に何日か、本屋に立ってみたかったんです。', hina: 'スマホなら、まかせて。', hori: '就活の合間に、発信の練習もしたいです。', mikami: '光のいい時間に、撮りに来ます。', ogawa: '机も照明も、運びますよ。', arimura: '段取りなら得意です。', fujii: '図書館の催しで、慣れています。', nguyen: '日本語の勉強にもなります。', miyake: '言葉の直しも、できます。', ohno: '糸とじなら、40年やってきたよ。', oki: '並べるのは、得意なんです。', murase: '朝の仕込みのあとなら、体があいてるよ。', hatano: '箱を運ぶのは、船で慣れてる。', hashimoto: '数を見るのは、いまも好きでね。', uno: 'この町で何が読まれるか、よく知っているよ。', sakaki: '本を選ぶのは、毎日の仕事ですから。' };
/* 体力を使う仕事 */
const CWC = { post: 5, zine: 14, evp: 10, evd: 14, lay: 2, ar: 4, arn: 10 };
const cwOf = G => { const y = G?.sy; if (!y) return null; return y.cw || (y.cw = { hp: 40, dn: 0, rs: 0, a: {}, wg: 0 }) };
/* 体力の上限。はじめは40で、店のレベルが1つ上がるごとに10ふえ、100まで。
   店に立つと、1日で14減る。店番がいる日は5。朝7時から閉店の19時まで、時計に合わせて少しずつ減る。
   夜は20時に眠り、22時までに満タンへ戻る */
const CWS = 14, CWST = 5, cwMx = G => Math.min(100, 30 + 10 * slv(G)), cwDt = G => { const c = cwOf(G); if (!c || !G.fac?.op || c.dn > 0 || c.rs > 0) return 0; const q = lxOf(G).ev, me = q && !crWho(G, 'ev'), out = me && evAway(G); return (out ? 0 : crWho(G, 'till') ? CWST : CWS) + (me ? q.d <= 1 ? evHp(evOf(q.k)) : EVPD : 0) };
const cwH = G => G.sy.sn?.h ?? H0, cwRaw = G => { const c = cwOf(G); return c ? Math.max(0, Math.min(c.hp, cwMx(G)) - cwDt(G) * Math.max(0, Math.min(1, (cwH(G) - H0) / 12))) : 0 }, cwEnd = G => Math.min(cwOf(G).hp, cwMx(G)) - cwDt(G);
const cwZz = G => { const c = cwOf(G); return !!c && !c.dn && cwH(G) >= 20 }, cwNow = G => { const v = cwRaw(G); return cwZz(G) ? v + (cwMx(G) - v) * Math.min(1, (cwH(G) - 20) / 1.8) : v }, cwR = G => cwNow(G) / cwMx(G), cwFd = G => slv(G) < 3 ? 1 : slv(G) < 5 ? 2 : 3;
const cwFall = G => { const c = cwOf(G); c.hp = 0; c.dn = cwFd(G); c.rs = 0; c.nw = 1; return 1 };
/* 企画は、店主の体力と時間を使う。準備の日は毎日2、当日は店の中なら8、外なら16。担当に任せれば、使わない */
const EVPD = 2, EVHM = 8, EVOU = 16, evHp = e => e.home ? EVHM : EVOU, evC = e => EVPD * (e.ld - 1) + evHp(e), evAway = G => { const q = lxOf(G)?.ev; return !!q && q.d <= 1 && !evOf(q.k).home && !crWho(G, 'ev') };
/* 店主の1日は10時間。[仕事, 時間] の並びで返す */
const TMX = 10, tmL = G => { const q = lxOf(G), l = []; if (!q || !G.fac?.op) return l; if (evAway(G)) return [['イベントに出かける', TMX, 'fair']]; l.push(crWho(G, 'till') ? ['店の見回り', 1, 'reg'] : ['店に立つ', 6, 'reg']); if (q.ev && !crWho(G, 'ev')) l.push([q.ev.d <= 1 ? 'イベントを開く' : 'イベントの準備', 3, 'fes']); if (q.zw && !crWho(G, 'zine')) l.push(['ZINEづくり', 3, 'zine']); if (!crWho(G, 'ev')) { const t = Object.values(q.ti || {}).filter(x => x.p && x.d >= q.day && x.d - q.day <= 14).length, f = (G.sy.sg?.a || []).filter(s => s.k == 'fair').length; if (t) l.push(['町の行事の企画', 1, 'cal']); if (f) l.push(['棚の企画', f, 'sign']) } const n = crWho(G, 'sns') ? 0 : G.sy.sn?.n || 0; if (n) l.push(['発信', n, 'cam']); return l }, tmFree = G => TMX - sum(tmL(G).map(x => x[1])), tmNo = (G, r, h) => crWho(G, r) || tmFree(G) >= h ? '' : `店主の時間が、あと${h - Math.max(0, tmFree(G))}時間足りません`;
/* 1日に1度、コーヒーでひと息つく */
const CWT = 12, CWTY = 300, cwTeaOk = G => { const c = cwOf(G); return !!c && !cwNo(G) && c.tq !== lxOf(G).day && G.cash.shop >= CWTY && cwH(G) < 20 && cwNow(G) < cwMx(G) - 1 };
function cwTea(G) { if (!cwTeaOk(G)) return 0; const c = cwOf(G); c.tq = lxOf(G).day; c.hp = Math.min(cwMx(G), Math.min(c.hp, cwMx(G)) + CWT); return 1 }
/* ボランティア。知り合った常連さんが、週に2日ほど、空いている日だけ手伝う。c.v = { 役割: 人 }、c.vn は手伝ってもらった回数 */
const VOL = { ohno: 'お茶と、店番くらいならできますよ。', murase: '昼休みに、ちょっと寄るだけでいいなら。', miyake: '言葉の直しは、いい息抜きです。', ryo: '勉強の合間に、体を動かしたいです。', takagi: '生徒にも、声をかけてみます。', maho: 'お迎えの前の1時間なら。', nishida: '学校のない日に、手伝わせてください。', ogawa: '力仕事なら、呼んでください。', hatano: '灯台が閉まったら、行くよ。', mikami: '写真を撮るついでに。', fujii: '休館日は、ひまなんです。', uno: '昔の話なら、いくらでもできる。', sano: '夜勤明けで、少しだけなら。', nguyen: '日本語の練習にもなります。', hashimoto: '散歩のついでに寄ろう。', yu: '休みの日に、本にさわりたくて。', hasegawa: '非番の日は、体があいています。', mizushima: '試験がおわったので、手伝えます。', sakaki: '棚の整理は、研究のようなものです。', hori: '話を聞くのは、得意です。', arimura: '月に何度か、遊びに来るついでに。', oki: '風で運休の日は、まかせて。' };
const voFree = (G, k) => ((lxOf(G).day + [...k].reduce((a, c) => a + c.charCodeAt(0), 0)) * 3) % 7 < (kkN(G) >= 200 ? 4 : kkN(G) >= 30 ? 3 : 2);
const voL = (G, r) => (rlOf(G)?.met || []).filter(k => VOL[k] && !CRC[r].some(x => x[0] == k && cwOf(G).a[r] == k) && !Object.entries(cwOf(G).a).some(([, x]) => x == k) && !Object.entries(cwOf(G).v || {}).some(([q, x]) => q != r && x == k));
const plN = k => (typeof PPL == 'object' && PPL.find(p => p.k == k) || {}).n || k;
/* 雇っている担当、ボランティア、きょう仕事をする人。同じ日に2人そろうと、腕前が1つ上がる */
const crPd = (G, r) => { const f = hrOf(G, r); if (f) return { k: f, w: 0, q: hrSt(G)[f].q, n: plN(f), fx: 1, off: !hrOn(G, f) }; const k = cwOf(G)?.a[r], c = k && CRC[r].find(x => x[0] == k); return c ? { k, w: c[1], q: c[2], n: plN(k) } : null }, crVo = (G, r) => { const k = cwOf(G)?.v?.[r]; return k ? { k, w: 0, q: 1, vo: 1, n: plN(k), on: voFree(G, k) } : null };
const crWho = (G, r) => { const p = crPd(G, r), v = crVo(G, r); return p && !p.off ? v?.on ? { ...p, q: Math.min(3, p.q + 1) } : p : v?.on ? v : null };
const crCost = (r, w) => CRR[r].h * w, crDay = G => sum(Object.keys(CRR).map(r => { const c = crPd(G, r); return c ? crCost(r, c.w) : 0 }));
/* 店主が動けないとき、その理由を返す */
const cwNo = G => { const c = cwOf(G); return !c || !G.fac?.op ? '' : c.dn > 0 ? `店主が、疲れて倒れています。あと${c.dn}日で起きられます` : c.rs > 0 ? '店主は、きょうは休みです。あすから動けます' : '' };
const cwShut = G => { const c = cwOf(G); return !!c && !!G.fac?.op && (c.dn > 0 || c.rs > 0 || evAway(G)) && !crWho(G, 'till') };
/* 体力を使う。0になると倒れて、しばらく何もできない */
function cwUse(G, n) { const c = cwOf(G); if (!c || !G.fac?.op) return 0; c.hp = Math.max(0, Math.min(c.hp, cwMx(G)) - n); if (cwRaw(G) <= 0 && !c.dn) return cwFall(G); return 0 }
function cwRest(G) { const c = cwOf(G); if (!c || c.dn || c.rs) return 0; c.rs = 1; return 1 }
/* 担当が選ぶZINE。最近つくっていない中身を、いまの店でつくれるいちばんよい形で */
function crZine(G) { const q = lxOf(G), l = slv(G); if (l < 3 || q.zw || zStock(G) >= 12) return null; const t = ZT.map((z, i) => [i, q.t[i] || 0]).filter(([i]) => !ZT[i].w || ZT[i].w(G)).sort((a, b) => a[1] - b[1])[0]?.[0]; if (t == null) return null; const c = crWho(G, 'zine'), mb = Math.min(c.q - 1, ZB.filter(b => b.lv <= l).length - 1), mn = Math.min(c.q, ZLV.filter(x => x <= l).length - 1); for (let b = mb; b >= 0; b--) for (let n = mn; n >= 0; n--) { const o = { t, b, n, p: [1, 2, 3][b] }; if (!zWhy(G, o) && zCalc(G, o).c < G.cash.shop * .3) return zMake(G, o) ? o : null } return null }
/* 担当が選ぶイベント。続けて開いていないものから、経験の多いものを選ぶ */
function crEv(G) { const q = lxOf(G), cal = q.cal || (q.cal = {}); if (q.ev || Object.keys(cal).some(d => +d > q.day && +d < q.day + 12)) return null; const l = EVT.filter(e => !eWhy(G, e) && q.day - (q.last[e.k] ?? -99) >= 20 && e.fee < G.cash.shop * .25).sort((a, b) => b.x - a.x)[0]; if (!l) return null; const d = q.day + l.ld + 1; cal[d] = { k: l.k, n: Math.min(30, l.bk), s: q.en % 3, au: 1 }; return { d, e: l.k } }
/* その日に入れられない理由。lf は、その日までの残りの日数 */
const calY = (G, e, lf) => slv(G) < e.lv ? `店Lv.${e.lv}` : tlv(G) < e.tl ? `町Lv.${e.tl}` : e.nd && !wsN(G) ? 'ワークショップ台' : e.k == 'talk' && G.ch.i < 1 ? '紡と出会う' : e.k == 'fes' && fesW(G) > lf ? '年に1度' : lf < e.ld ? `準備に${e.ld}日` : '';
/* カレンダーのおまかせ。3か月先までの土日に、6日以上あけて、同じものは20日以上あけて入れる。費用は、ひと月で現金の35％まで。
   q.wo は通しの0日目の曜日、q.cns は店主が消した日。おまかせで入れた予定は au: 2 */
function calFill(G) { const q = lxOf(G), cal = q.cal ||= {}, ns = q.cns ||= {}; let n = 0; for (const d in ns) if (+d <= q.day) delete ns[d]; for (const d in cal) if (cal[d].au == 2 && +d > q.day + 1 && ((q.wo || 0) + +d) % 7 < 5) delete cal[d]; const cash = Math.max(0, G.cash.shop);
  for (let d = q.day + 1; d <= q.day + 90; d++) { if (((q.wo || 0) + d) % 7 < 5 || ns[d] || Object.values(q.ti || {}).some(x => Math.abs(x.d - d) < 2)) continue; const on = Object.keys(cal).map(Number); if (q.ev && Math.abs(q.day + q.ev.d - d) < 6 || on.some(x => Math.abs(x - d) < 6) || Object.values(q.last).some(x => d - x < 6)) continue;
    const used = sum(on.filter(x => Math.abs(x - d) < 30).map(x => evOf(cal[x].k).fee)), ago = e => Math.min(999, d - (q.last[e.k] ?? -999), ...on.filter(x => cal[x].k == e.k).map(x => Math.abs(d - x)), q.ev?.k == e.k ? d - q.day - q.ev.d : 999);
    const e = EVT.filter(e => !calY(G, e, d - q.day) && ago(e) >= 20 && (e.k != 'fes' || ago(e) >= 360) && used + e.fee <= cash * .35).sort((a, b) => ago(b) - ago(a) || b.x - a.x)[0]; if (!e) continue; cal[d] = { k: e.k, n: Math.min(30, e.bk), s: (q.en + n) % 3, we: 1, au: 2 }; n++ } return n }
/* カレンダーの予定を、準備が間に合う日に始める */
function calDay(G, o) { const q = lxOf(G); if (q.cau) calFill(G); const cal = q.cal; if (!cal || q.ev) return; const d = Object.keys(cal).map(Number).sort((a, b) => a - b).find(d => d - q.day <= evOf(cal[d].k).ld); if (d == null) return; const p = cal[d], e = evOf(p.k), st = crWho(G, 'ev'), y = eWhy(G, e) || (st ? '' : cwNo(G)); delete cal[d]; if (p.r && !cal[d + 30]) cal[d + 30] = { ...p };
  if (y) return void o.push({ k: 'calx', n: e.n, y }); if (!eGo(G, p)) return; q.ev.d = Math.max(1, d - q.day); q.ev.D = Math.max(q.ev.d, 1); if (p.we) q.ev.we = 1; if (!st) q.ev.me = 1; o.push({ k: 'calgo', n: e.n, d: q.ev.d }) }
/* 1日ぶん。時給を払い、体力を戻し、担当が仕事をする */
function cwDay(G, o) { const c = cwOf(G), s = G.sy.sn; if (!c) return; const away = lxOf(G).ov == lxOf(G).day, shut = cwShut(G) || away && !crWho(G, 'till');
  for (const r in CRR) { const v = crVo(G, r); if (v?.on) { c.vn = (c.vn || 0) + 1; kkAdd(G, 'vol', .5); if (!crPd(G, r)) o.push({ k: 'crv', n: v.n, r: CRR[r].n }) } const w = crPd(G, r); if (!w || w.fx) continue; const p = crCost(r, w.w); if (G.cash.shop < p) { delete c.a[r]; o.push({ k: 'crq', n: w.n, r: CRR[r].n }); continue } lvPay(G, -p); c.wg += p; c.td = (c.td || 0) + p }
  hrDay(G, o);
  if (shut) { if (!away) s.aw *= .98; const h = !pro(G) && G.hist[G.hist.length - 1]; if (h?.day) lvPay(G, -Math.round(sum(h.day.map(d => d.y0 || 0)) / 30 * (1 - K.shop))) }
  const mx = cwMx(G); c.hp = Math.min(c.hp, mx);
  if (c.dn > 0) { if (--c.dn <= 0) { c.dn = 0; c.hp = mx; o.push({ k: 'cwup' }) } } else if (c.rs > 0) { c.rs--; if (!c.rs) c.hp = mx; o.push({ k: 'cwrs' }) }
  else { c.hp -= c.dt ?? cwDt(G); if (c.hp <= 0) { cwFall(G); o.push({ k: 'cwdn' }) } else { c.hp = mx; if (c.au && mx <= cwDt(G)) { c.rs = 1; o.push({ k: 'cwau' }) } } }
  const n = crWho(G, 'sns'); if (n && s.on) { const n0 = s.n, h0 = s.h; s.n = 0; s.h = 20; const i = snBest(G); if (!snWhy(G, i)) { const f = snPost(G, i, n.n.split(' ').pop(), .7 + .15 * n.q); f.p = s.pt - 1; o.push({ k: 'crs', f }) } s.n = n0; s.h = h0 }
  if (crWho(G, 'zine')) { const z = crZine(G); if (z) o.push({ k: 'crz', t: z.t }) } if (crWho(G, 'ev')) { const e = crEv(G); if (e) o.push({ k: 'cre', ...e }) } }
/* 質問への答え。いまの店の数字から組み立てる */
const SNQ = [
  ['きょうは、何を投稿する？', G => { const i = snBest(G), T = SNT[i]; return snWhy(G, i) ? 'きょうの分は、もう出しました。あすの朝、新しい写真を選びましょう。' : `「${T.n}」がいいと思います。${T.d}。${snQ(G, i) >= 1.2 ? 'いま、いちばん反応がよさそうです。' : 'しばらく出していないので、目にとまりやすいです。'}` }],
  ['反応が落ちたのは、なぜ？', G => { const s = G.sy.sn, f = s.feed || []; if (f.length < 2) return 'まだ投稿が少ないので、これからです。まずは3日、続けてみましょう。'; const l = f.slice(0, 3).map(x => x.k); return new Set(l).size < Math.min(3, l.length) ? `同じ題材が続いています（${SNT.find(t => t.k == l[0]).n}）。4回ほかの写真をはさむと、もとの反応に戻ります。` : f[0].lk < f[1].lk ? '題材の差だと思います。人の手や、できごとが写っている写真のほうが、反応は集まります。' : '落ちてはいません。前の投稿より、いいねは増えています。' }],
  ['フォロワーを、ふやすには？', G => { const s = G.sy.sn; return s.fw < 100 ? '毎日1回、続けるのが近道です。題材は毎回かえてください。' : slv(G) < 3 ? 'できごとがあると伸びます。店で読書会を開くと、投稿できる写真もふえます。' : 'ZINEとイベントの写真が、いちばん伸びます。つくった日、開いた日に、すぐ出しましょう。' }],
  ['何時に出すと、いい？', () => '夜の7時からが、いちばん見られます。次は、お昼の12時から1時半です。'],
  ['投稿は、来店につながってる？', G => { const s = G.sy.sn, e = Lay.eff(G.sy.lay), a = Math.round(s.aw), v = pro(G) ? s.vi : snMv(G); return `店を知っている人が${a}人、来た人が${v}人です。${e.s < 1.3 ? '面出しラックの隣に植物と明かりを置くと、写真のいいねがふえます。' : e.cz < .3 ? 'すわれる席があると、写真を見て来た人が、ゆっくりしていけます。' : 'ゆっくりできる店なので、来た人が常連さんになりやすいです。'}` }]];
/* 顔の絵。m は表情（0 ふだん、1 笑顔、2 困る、3 おどろく） */
const pfS = (k, m = 0) => `ph/c-${k}${typeof WHO == 'object' && WHO[k] ? m : m && PFX.has(k + '-' + m) ? '-' + m : ''}.jpg`;
const PFX = new Set('ohno-1 ohno-2 ohno-3 murase-1 murase-2 murase-3 miyake-1 miyake-2 miyake-3 ryo-2 ryo-3 takagi-1 takagi-2 takagi-3 maho-1 maho-2 maho-3 minato-1 minato-2 minato-3 fujii-1 fujii-2 fujii-3 hatano-1 hatano-2 hatano-3 mikami-1 mikami-2 mikami-3 sano-1 sano-2 sano-3 nguyen-1 nguyen-2 nguyen-3 uno-1 uno-2 uno-3 yu-1 yu-2 yu-3 hasegawa-2 hasegawa-3 mizushima-1 mizushima-2 sakaki-1 sakaki-2 sakaki-3 hori-1 hori-2 hori-3 arimura-1 arimura-2 arimura-3 oki-3 x0-1 x0-2 x0-3 hashimoto-1 hashimoto-2 hashimoto-3 ogawa-1 ogawa-2 ogawa-3 x1-1 x1-2 x1-3 x2-1 x2-2 x2-3 nishida-1 nishida-2'.split(' '));
/* 店に来た人の顔。常連さんは、知り合った人の中から。ほかは、まだ名前を知らない人 */
const VSX = { x0: ['#8d7bb0', '#6b3b1c'], x1: ['#5f7d5a', '#4a4456'], x2: ['#8a5a86', '#c9c4cc'] }, VSF = ['arimura', 'miyake', 'hashimoto', 'yu', 'ohno', 'takagi'];
function vsF(G, f, rp) { const met = rlOf(G)?.met || [], on = (f.vis || []).map(v => v.fk), all = [...PPL.map(p => p.k).filter(k => k != 'hina'), 'x0', 'x1', 'x2']; let l = rp && met.length ? met.filter(k => k != 'hina') : all.filter(k => !met.includes(k)); l = l.filter(k => !on.includes(k)); const T = typeof tfWho == 'function' ? tfWho(G, ((f.no || 0) * 37 + 11) % 100 / 100) : null, tl = T ? T.f.filter(k => !on.includes(k) && (!rp || met.includes(k) || k[0] == 'x')) : []; if (tl.length) l = tl; if (!l.length) l = all.filter(k => !on.includes(k)); if (!l.length) return {}; const k = l[((f.no || 0) * 7 + 3) % l.length], p = PPL.find(p => p.k == k); return { fk: k, tf: tl.length ? T.k : 0, kd: tl.length && T.kd && k != 'minato' ? 1 : 0, col: p ? p.c : VSX[k][0], h: p ? p.h : VSX[k][1] } }
