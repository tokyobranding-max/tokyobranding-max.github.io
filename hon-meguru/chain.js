/* 流通マップ。1か月の帳簿（rep.led）から、すべての荷の動きを作る。
   どの荷も「どこから・どこへ・いつ・何冊」を1回だけ持つので、足し引きが必ず合う */
const Chain = (() => {
  const PL = ['pub', 'pile', 's0', 's1', 's2', 's3', 'tori', 'read', 'cut'], KD = {
    print: { n: '印刷', c: '#e2432a' }, ship: { n: '送品', c: '#00906f' }, sale: { n: '購入', c: '#f08c00' }, ret: { n: '返品', c: '#7a4fc9' }, cut: { n: '断裁', c: '#3a3442' }, fix: { n: '改装', c: '#2b78d0' } };
  const NM = { press: '印刷所', pub: '出版社の倉庫', pile: '出版社に戻った返本', tori: '取次工場', get s0() { return STORES[0].name }, get s1() { return STORES[1].name }, get s2() { return STORES[2].name }, get s3() { return STORES[3].name }, read: '読者', cut: '断裁' }, tot = o => Object.values(o).reduce((a, b) => a + b, 0), add = (o, i, n) => { if (n) o[i] = (o[i] || 0) + n };
  /* 道のり。町の道路に沿う */
  const PB = { at: [2.3, 9.5], j: [2] }, RD = { at: [11.5, 12.6], j: [3] }, AT = { pub: PB.at, tori: HUB.at, s0: STORES[0].at, s1: STORES[1].at, s2: STORES[2].at, s3: STORES[3].at, read: RD.at, cut: [.4, 9.5], press: [2.3, 6.2] };
  const seg = (a, b) => a == PB || b == PB ? (p => p.filter((q, i) => !i || q[0] != p[i - 1][0] || q[1] != p[i - 1][1]))(road(a, b).p) : road(a, b).p, len = p => p.slice(1).reduce((t, q, i) => t + hop(p[i], q), 0);
  /* 時刻は「月初からの日数」。t=2.4 は3日の途中 */
  function build(r) { const L = r.led; if (!L) return null; const E = [], T = [], ev = (k, a, b, d, e, m, p, x) => { if (tot(m)) E.push({ k, a, b, d, e, m, p, i: E.length, ...x }) };
    ev('cut', 'pile', 'cut', .02, .3, L.pu, [AT.pub, AT.cut]); ev('fix', 'pile', 'pub', .02, .12, L.rf, [AT.pub]); ev('print', 'press', 'pub', .02, .22, L.pr, [AT.press, AT.pub]);
    L.tr.forEach((v, i) => { const d = i, all = {}, back = {}; v.to.forEach(o => { for (const b in o) add(all, b, o[b]) }); v.bk.forEach(o => { for (const b in o) add(back, b, o[b]) }); ev('ship', 'pub', 'tori', d + .24, d + .42, all, seg(PB, HUB), { run: i });
      const st = [HUB, ...v.r.map(s => STORES[s]), HUB], ps = st.slice(1).map((s, j) => seg(st[j], s)), tl = ps.reduce((a, p) => a + len(p), 0); let c = 0, path = []; const at = []; ps.forEach((p, j) => { path = path.concat(j ? p.slice(1) : p); c += len(p); at.push(d + .46 + .48 * c / tl) });
      const pre = j => ps.slice(0, j + 1).reduce((a, p) => a.concat(p), []), post = j => ps.slice(j + 1).reduce((a, p) => a.concat(p), []);
      v.r.forEach((s, j) => { ev('ship', 'tori', 's' + s, d + .46, at[j], v.to[j], pre(j), { run: i, tk: 1 }); ev('ret', 's' + s, 'tori', at[j], d + .94, v.bk[j], post(j), { run: i, tk: 1 }) });
      T.push({ i, d: d + .46, e: d + .94, p: path, at, r: v.r, to: v.to, bk: v.bk }); ev('ret', 'tori', 'pile', d + 1.1, d + 1.38, back, seg(HUB, PB), { run: i }) });
    const ar = [0, 0, 0, 0]; L.tr.forEach((v, i) => v.r.forEach(s => ar[s] = i + 1));
    for (let k = 0; k < 30; k++) for (let s = 0; s < 4; s++) { const m = {}; for (const b in L.sl) add(m, b, L.sl[b][s][k]); const late = ar[s] == k + 1, d = k + (late ? .945 : .16 + s * .1); ev('sale', 's' + s, 'read', d, k + (late ? .999 : .62 + s * .1), m, seg(STORES[s], RD)) }
    if (L.rt?.length) { const o = {}, w = [{}, {}, {}, {}, {}, {}]; L.rt.forEach(b => L.s1[b].forEach((n, i) => add(w[i], b, n))); w.forEach((m, i) => ev('cut', PL[i], 'cut', 29.9995, 30, m, [AT[i == 1 ? 'pub' : PL[i]], AT.cut])) }
    E.sort((a, b) => a.d - b.d || a.i - b.i); E.forEach((e, i) => e.i = i); return { E, T, L, r } }
  /* t の時点で、どこに何冊あるか。in は輸送中 */
  function state(C, t, f = () => 1) { const o = { open: 0, made: 0, move: 0 }; PL.forEach(p => o[p] = 0); for (const b in C.L.s0) if (f(b)) C.L.s0[b].forEach((n, i) => { o[PL[i]] += n; o.open += n });
    for (const e of C.E) { if (e.d > t) break; let n = 0; for (const b in e.m) if (f(b)) n += e.m[b]; if (e.k == 'print') o.made += n; else o[e.a] -= n; if (e.e <= t) o[e.b] += n; else o.move += n } return o }
  /* 帳尻。合計と、月末の実際の在庫との差、途中で在庫がマイナスにならないかを確かめる */
  function check(C) { let gap = 0, neg = 0; const x = {}; for (const b in C.L.t) x[b] = (C.L.s0[b] || [0, 0, 0, 0, 0, 0]).slice(); const mv = [...C.E.filter(e => e.e < 30 || e.k != 'cut').flatMap(e => [[e.d, e, 0], [e.e, e, 1]])].sort((a, b) => a[0] - b[0] || b[2] - a[2]); for (const [, e, z] of mv) { const i = PL.indexOf(z ? e.b : e.a); if (i < 0 || i > 5) continue; for (const b in e.m) { x[b][i] += z ? e.m[b] : -e.m[b]; if (x[b][i] < 0) neg++ } }
    if (C.L.s1) for (const b in C.L.s1) C.L.s1[b].forEach((n, i) => gap += Math.abs(n - (x[b]?.[i] ?? 0))); const o = state(C, 30); return { gap, neg, sum: o.open + o.made - o.pub - o.pile - o.tori - o.s0 - o.s1 - o.s2 - o.s3 - o.read - o.cut - o.move } }
  return { build, state, check, PL, KD, NM, AT, tot, len };
})();
if (typeof module != 'undefined') module.exports = Chain;
