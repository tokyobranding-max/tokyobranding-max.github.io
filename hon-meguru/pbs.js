/* 出版社ストーリー「紡の1年」。計算と台本。書店の町とは別に進む。
   状態 P：d 通しの日（1月1日が0）、c 現金、h 1日8時間の使い方 { e 編集, s 書店まわり, w 発信, j ほかの仕事 }、bk つくっている本、lib 出した本、pay お金の予定 */
const PB = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (P, n) => { const x = Math.sin((P.d + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) };
  /* 人物。書店の物語に出る4人は k が同じ */
  const CAST = {
    tsumugi: { n: '佐伯 紡', a: 32, r: 'つむぎ書房の代表。ひとりの出版社', c: '#d8402a' },
    manabe: { n: '真鍋 澄', a: 58, r: '著者。昼は学校の給食をつくる', c: '#5f8f6b', h: '#6d6470', f: 1, qm: [1, 5, 4], d: '10年かけて『灯台守の手紙』を書いた。父は、この町の灯台守だった。', q: ['きょうは、カレーを300人ぶん。書くのは、そのあとです。', '直していただいた所、読み返すたびに息がしやすくて。', '父は、字を書くのが遅い人でした。わたしも、です。'] },
    kuga: { n: '久我 礼', a: 41, r: '装丁家', c: '#4a4a6a', h: '#2b2230', qm: [0, 4, 5], d: '仕事が速く、口数が少ない。紙の見本を、いつも持ち歩く。', q: ['予算の前に、聞かせてください。だれに読んでほしい本ですか。', '紙は、さわればわかります。', '……いい題ですね。'], g: 1 },
    onodera: { n: '小野寺 静', a: 49, r: '校正者', c: '#8a6a9c', h: '#4a3325', f: 1, g: 1, qm: [4, 0, 5], d: '1文字の間違いで、3日悔やむ人。書きこみの最後に、たまに感想を1行そえる。', q: ['42ページ、灯台の光る回数が、18ページとちがいます。', '間違いは、かならずあります。見つけていないだけです。', '……余計なことですが、最後の章、よかったです。'] },
    innami: { n: '印南 鉄男', a: 61, r: '印刷所の2代目', c: '#3b67a5', h: '#c9c4cc', qm: [5, 1, 4], d: '古い機械を、自分で直して使う。町の旧印刷工場で、修業した。', q: ['200部か。うちの機械には、ちょうどいい散歩だ。', 'インキのにおい、好きなら、向いてるよ。', '急ぎは、だめだ。紙も乾かなきゃならん。'] },
    ichihara: { n: '市原 歩', a: 38, r: '小さな出版社の、流通の代行', c: '#c9701c', h: '#4a2c17', qm: [4, 0, 1], d: '注文のあった分だけを、店へ送る。倉庫の棚の場所を、全部おぼえている。', q: ['注文がなければ、1冊も出ません。そのかわり、戻りも少ない。', '書店さんは、案内をちゃんと読んでいますよ。', '箱の角がつぶれない積み方、教えましょうか。'] },
    shiga: { n: '志賀 亮介', a: 45, r: '前の会社の編集長', c: '#5b5566', h: '#4a4456', g: 1, qm: [2, 4, 5], d: '紡の企画を、落とした人。40人の社員の給料を、背負っている。', q: ['数字の話をして、悪かったな。あれも、私の仕事なんだ。', 'おまえの本、会社の近くの本屋には、なかったぞ。', '……売れてるか。いや、答えなくていい。'] },
    narumi: { n: '鳴海 春', a: 56, r: 'ひとり出版社の先輩。12年目', c: '#a02357', h: '#8a8290', f: 1, qm: [0, 5, 1], d: '冬は別の仕事で稼ぎ、本を出しつづけている。', q: ['続けるコツ？　休む月を、先に決めておくこと。', '最初の1年は、本が1冊も出なかったわ。', '電卓は、寝る前に見ちゃだめ。'] },
    shiori: { n: '神谷 栞', a: 28, r: '本屋の店主', c: '#0f7a6b', d: '海辺の町で、小さな本屋を開いている。', q: ['うちに、置かせてください。何冊なら、続けられますか。', '紡さんの本、レジの横に置いています。'] },
    kuroda: { n: '黒田 剛志', a: 48, r: '取次の物流マネージャー', c: '#3b4a6b', d: '町へ来る便の、荷物の少なさに悩んでいる。', q: ['1箱でも、運ぶ手間は同じなんだ。', '荷物がまとまるなら、うちの便に載せられる。'] },
    hina: { n: '美咲 陽菜', a: 17, r: '高校生', c: '#e08a00', d: 'できた本に、最初にさわった読者。', q: ['カバー、ずっとさわっちゃう。', '友だちに貸したら、返ってこないんです。'] },
    hatano: { n: '波多野 灯', a: 64, r: '灯台の案内人', c: '#d8402a', d: 'もと船乗り。真鍋さんの父を、知っていた。', q: ['あの灯台守には、世話になった。', '手紙か。あいつらしいな。'] } };
  /* 原稿 */
  const MS = [
    { t: '灯台守の手紙', a: 'manabe', q: 1, need: 460, d: '嵐の夜、灯台守が娘に書いた、出さなかった手紙の話。', co: '#d8583b' },
    { t: '紙の見本帖', a: 'kuga', q: 1.06, need: 360, d: '40種類の紙と、その紙に似合う言葉。', co: '#4a6a9c' },
    { t: '給食室の一年', a: 'manabe', q: 1.04, need: 400, d: '300人ぶんの昼ごはんと、残された皿の話。', co: '#5f8f6b' },
    { t: '一文字の三日', a: 'onodera', q: 1.1, need: 420, d: '校正者が悔やんだ、30の一文字。', co: '#8a6a9c' },
    { t: '活字のにおい', a: 'innami', q: 1.02, need: 400, d: '閉まった印刷工場で働いた、7人の聞き書き。', co: '#3b67a5' },
    { t: '港の便り', a: 'hatano', q: 1.05, need: 380, d: '船乗りが、寄港地から出した葉書。', co: '#c9701c' },
    { t: '倉庫の朝ごはん', a: 'ichihara', q: 1.03, need: 340, d: '夜明けの倉庫で食べた、24の朝ごはん。', co: '#b98a1c' },
    { t: '休む月の日記', a: 'narumi', q: 1.07, need: 360, d: '12年分の「休んだ月」だけを集めた日記。', co: '#a02357' },
    { t: '落とした企画', a: 'shiga', q: 1.05, need: 420, d: '会議で落とした30の企画と、そのあとの話。', co: '#5b5566' },
    { t: '母の裁縫箱', a: 'manabe', q: 1.08, need: 380, d: 'ボタンひとつずつに、ついていた話。', co: '#7a9c4a' },
    { t: '灯りの消えた夜', a: 'hatano', q: 1.06, need: 400, d: '灯台が止まった夜、町の人がしたこと。', co: '#2f4a7a' },
    { t: '返ってこない本', a: 'hina', q: 1.01, need: 300, d: '友だちに貸した本の、行方を追った記録。', co: '#e08a00' }];
  /* 棚の話題。約2年半で、ひとまわりする */
  const MOO = [['家族', 'face'], ['手仕事', 'pen'], ['食べもの', 'cup'], ['ことば', 'book'], ['町の記憶', 'town'], ['旅', 'walk']], MM = [0, 1, 2, 3, 4, 5, 2, 5, 3, 1, 4, 0];
  const moo = i => MM[i % MM.length], wav = (m, d) => Math.sin((d / 900 + [.05, .42, .7, .22, .55, .88][m]) * Math.PI * 2), tre = (m, d) => 1 + .13 * wav(m, d), moT = (m, d) => { const a = wav(m, d), u = wav(m, d + 30) > a; return a > .5 ? u ? ['平積みで、まだ増えている', 2, 1] : ['平積みだけれど、減ってきた', 2, 0] : a > -.5 ? u ? ['棚に、新しい本が増えはじめた', 1, 1] : ['少しずつ、棚がせまくなっている', 1, 0] : u ? ['まだ1冊。でも、手に取る人がいる', 0, 1] : ['静かな棚。しばらく動いていない', 0, 0] };
  /* ひとり企画会議。w [せまく深く, 広く], y なぜこの人, f 似た本とのちがい */
  const KP = [
    { w: ['返事を出せなかった手紙がある人', '海辺の町が好きな人'], y: '灯台守の娘として、その灯りを見て育った人だから', f: '灯台の本は多い。これは、灯台の「中の人」の話' },
    { w: ['紙をさわって選びたい、つくる人', '贈りものの包み紙を、捨てられない人'], y: '紙の見本を、20年持ち歩いている装丁家だから', f: '紙の図鑑は多い。これは、紙に似合う言葉がある' },
    { w: ['毎日だれかの食事をつくる人', '学校の給食を、おぼえている大人'], y: 'いまも毎朝、300人ぶんをつくっている人だから', f: '献立の本は多い。これは、残された皿まで書いた' },
    { w: ['言葉で失敗して、眠れなかった人', '書く仕事を、はじめたばかりの人'], y: '1文字の間違いで、3日悔やむ校正者だから', f: '文章の本は、正しい書き方を教える。これは、間違えた側の話' },
    { w: ['閉まった工場の前を、通る人', '古い機械や道具が好きな人'], y: 'その工場で、最後まで働いた人だから', f: '印刷の歴史の本は多い。これは、働いた7人の声だけでできている' },
    { w: ['遠くにいる人に、書きたいことがある人', '船や港の写真を、つい見てしまう人'], y: '自分で港をまわり、葉書を出しつづけた船乗りだから', f: '旅の本は、行き先を書く。これは、待っている人に書いた' },
    { w: ['夜に働き、朝に眠る人', '朝ごはんを、ゆっくり食べたい人'], y: '毎朝、夜明けの倉庫で食べている人だから', f: '朝ごはんの本は、台所の話。これは、働く場所の話' },
    { w: ['休むのが、下手な人', 'ひとりで仕事をしている人'], y: '12年、休む月を決めて続けてきた人だから', f: '働き方の本は多い。これは、働かなかった月だけの記録' },
    { w: ['会議で、企画が通らなかった人', '本ができる裏側を知りたい人'], y: '落とす側に、ずっと座っていた人だから', f: '成功の話は多い。これは、出なかった本の話' },
    { w: ['親の持ちものを、片づけている人', '手芸が好きな人'], y: '母の裁縫箱を、そのまま持っている人だから', f: '裁縫の本は、つくり方を書く。これは、ボタンの持ち主を書く' },
    { w: ['災害のあとの町で、暮らす人', '町の昔話が好きな人'], y: 'その夜、船の上にいた人だから', f: '記録の本は、できごとを並べる。これは、その夜の「声」を並べる' },
    { w: ['本を貸して、返ってこなかった人', '学校の図書室が好きだった人'], y: '貸した17冊を、本当に追いかけた高校生だから', f: '読書の本は、読んだ感想を書く。これは、本が動いた道を書く' }];
  const KW = { w: ['本が好きな人、みんな'], y: ['知り合いで、頼みやすいから', '名前が、知られているから'], f: ['似た本は、1冊もない', '似た本より、ページが多い'] }, KQ = { w: 'だれに読んでほしい？', y: 'なぜ、この人が書く？', f: '似た本と、どこがちがう？' }, KN = { w: '『みんな』に向けた本は、だれの顔も浮かばないのよ。', y: 'それなら、ほかの人でもよくない？　この人しか書けないことを、教えて。', f: '似た本がないのは、探していないか、読む人がいないか。もう1回、棚を見て。' };
  /* 選択肢の並びは、原稿ごとに決まる。[言葉, 種類] 0 よい（せまく深く）1 よい（広く）9 弱い */
  const kop = (i, k) => { const K = KP[i % KP.length], a = k == 'w' ? [[K.w[0], 0], [K.w[1], 1], [KW.w[0], 9]] : [[K[k], 0], ...KW[k].map(x => [x, 9])], s = (i * 7 + (k == 'w' ? 1 : k == 'y' ? 2 : 0)) % 3; return [...a.slice(s), ...a.slice(0, s)] };
  /* 年の計画。1年に何冊出すか */
  const YP = [{ n: 1, t: '1冊を、長く売る', d: 'ほかの仕事と、両立しやすい', r: ['小さい書房は、年に1冊ほど', 'https://bookplus.nikkei.com/atcl/column/051500508/090400009/'] }, { n: 2, t: '春と秋に、1冊ずつ', d: '1冊を売りながら、次をつくる', r: ['能美舎は、年に2〜3冊', 'https://www.hanmoto.com/nisshi1065'] }, { n: 3, t: '棚に、名前をおぼえてもらう', d: 'いつも、2冊か3冊が動いている', r: ['能美舎は、年に2〜3冊', 'https://www.hanmoto.com/nisshi1065'] }, { n: 4, t: '季節ごとに、1冊', d: '本だけで暮らす道。お金も時間も、ぎりぎり', r: ['ちとせプレスは、年に約4冊', 'https://note.com/sakurai_takao/n/nbdd42f82a73d'] }], YL = 360, SMN = 10;
  const COV = [{ n: '文字だけの、静かな表紙', c: 60000, q: 0 }, { n: '絵を1枚、描いてもらう', c: 110000, q: .1 }, { n: '布のような紙に、箔押し', c: 150000, q: .17 }], PRF = [{ n: '1回', c: 30000, d: 28, q: 0 }, { n: '2回', c: 60000, d: 42, q: .06 }];
  const PAP = [{ n: 'ふつうの紙', u: 480, q: 0 }, { n: '手ざわりのいい紙', u: 640, q: .06 }], NUM = [100, 200, 300, 500, 1000], PRI = [1800, 2200, 2800], RAT = .65, SETC = 100000, FIX = 170000, JOB = 1800;
  /* 著者への印税。a は刷った分に払うか */
  const ROY = [{ n: '売れた分に、8％', k: .08, d: '半年ごとに払う。売れなければ、払いも少ない' }, { n: '刷った分に、7％', k: .07, a: 1, d: '発売の60日後に払う。著者も本を広めてくれる。読者 ＋8' }];
  /* 売る道。流通の代行は、いつも使う */
  const LBC = 15000, WAY = [{ k: 'd', i: 'post', n: '自分の通販', d: 'その日に、定価の93％が入る。1冊に30分、発送の時間を使う' }, { k: 'l', i: 'book', n: '図書館への案内', d: '案内に1.5万円。発売の30日後に、まとめて注文が来る。返品はない' }, { k: 't', i: 'truck', n: '取次と契約', d: '注文のない店にも並ぶ。入るのは7か月後。返品が多い' }], TOK = 60, tori = P => P.mk >= 1 && P.tot.sold >= TOK, NOD = 35;
  /* 発売日。いまから何日後か */
  const RELS = [90, 120, 150], md = d => { const x = ((d % 360) + 360) % 360; return [Math.floor(x / 30) + 1, x % 30 + 1] }, ds = d => md(d).join('/'), sea = d => { const m = md(d)[0]; return m > 2 && m < 6 ? 0 : m > 5 && m < 9 ? 1 : m > 8 && m < 12 ? 2 : 3 };
  const seaK = d => { const [m, x] = md(d); return m == 12 && x > 10 ? .75 : m == 10 || m == 11 ? 1.2 : m == 8 ? .9 : m == 4 ? 1.1 : 1 }, seaN = d => { const [m, x] = md(d); return m == 12 && x > 10 ? '年末は荷物が混み、店に並びにくい' : m == 10 || m == 11 ? '読書の秋。本を探す人が多い' : m == 8 ? '夏休み。人の出が少ない' : m == 4 ? '新生活。本屋に人が来る' : 'ふつうの時期' };
  /* 行事。日付は、2026年か2027年に実際に開かれる日をもとにした */
  const FEV = [[1, 17, '文学フリマ京都', 1], [5, 23, '文学フリマ東京', 1.5], [6, 27, '文学フリマ札幌', .9], [8, 8, 'BOOK MARKET', 1.3], [9, 12, '文学フリマ大阪', 1.2], [10, 24, '神保町ブックフェスティバル', 1.3], [11, 21, '文学フリマ東京', 1.6]], FEE = 15000;
  const fesN = P => { for (let i = 0; i < 360; i++) { const [m, x] = md(P.d + i), f = FEV.find(f => f[0] == m && f[1] == x); if (f) return { d: P.d + i, l: i, n: f[2], k: f[3] } } };
  const fresh = () => ({ v: 1, d: 5, c: 1200000, h: { e: 4, s: 0, w: 1, j: 3 }, fan: 8, sp: 0, ch: 0, seen: [], bk: null, lib: [], pay: [], fes: 0, job: 0, fi: {}, cs: [1200000], voice: [], tot: { sold: 0, ret: 0, job: 0 }, done: 0, mk: 0, fl: {} });
  const calc = (o, q) => { const Q = q + PAP[o.pp].q, pr = PRI[o.y], n = NUM[o.n], u = PAP[o.pp].u + Math.round(pr * .1), cost = SETC + u * n, pf = cl(1.14 - (pr - 1800) / 1000 * .3 / Q, .5, 1.14); return { q: Q * pf, Q, pr, n, u, cost, one: Math.round(cost / n), be: ROY[o.ry || 0].a ? Math.ceil((cost + n * pr * ROY[1].k) / (pr * RAT)) : Math.ceil(cost / (pr * (RAT - ROY[0].k))) } };
  /* つくっている本。P.bk がいま見ている1冊、P.q がほかの本 */
  const all = P => [P.bk, ...(P.q || [])].filter(Boolean), urg = b => b.st == 'cv' || b.st == 'pt' || b.st == 'no' || b.sm === -1 || b.er == 1;
  const focus = (P, b) => { const A = all(P), k = b || A.find(urg) || P.bk || A.find(b => b.st == 'ed') || A.find(b => b.st == 'gd') || A[0] || null; P.bk = k; P.q = A.filter(x => x != k) };
  const can = P => !!P.pl && !P.pl.end && P.pl.st < P.pl.n && !all(P).some(b => b.st == 'ed' || b.st == 'kp'), offer = P => { const u = new Set([...all(P), ...P.lib].map(b => b.t)), o = []; for (let i = 1; o.length < 3 && i < 400; i++) if (!u.has(ti(i))) o.push(i); return o }, ti = i => MS[i % MS.length].t + (i >= MS.length ? ` ${Math.floor(i / MS.length) + 1}` : '');
  const yplan = (P, n) => { const p = P.pl; if (p) { P.yr = [...(P.yr || []), yres(P)].slice(-12) } P.pl = { d0: P.d, n, out: 0, st: all(P).length, s0: P.tot.sold, c0: P.c, r0: P.tot.ret, y: (p?.y || 1) + 1 }; P.fl.pick = 0 };
  const yres = P => { const p = P.pl; return { y: p.y, n: p.n, out: p.out, sold: P.tot.sold - p.s0, ret: P.tot.ret - p.r0, c: Math.round(P.c - p.c0) } };
  const look = (P, m) => { const s = P.sf ||= { d: P.d, l: [] }; if (s.l.length < 3 && !s.l.includes(m)) { s.l.push(m); if (s.l.length == 1) P.pk = (P.pk || 0) + 3 } };
  const meet = (P, a) => { const b = P.bk; if (b?.st != 'kp') return null; const k = ['w', 'y', 'f'].map(x => [x, kop(b.i, x)[a[x]][1]]), bad = k.find(x => x[1] == 9); if (bad && !b.kt) { b.kt = 1; return bad[0] } b.kp = k.filter(x => x[1] != 9).length; b.q += b.kp * .025; b.kw = k[0][1] == 1 ? 1.15 : 1; if (k[0][1] == 0) b.q += .025; b.st = 'ed'; focus(P); return 1 };
  const SMP = [['s', 'shop', '書店員', '読んだ人が、注文をくれる'], ['r', 'post', '記者、書評を書く人', '書評に載る見込みが上がる'], ['l', 'book', '図書館', '1か月後に、まとめて注文が来る'], ['a', 'face', '著者の知り合い', '読者がふえる']];
  const samp = (P, v) => { const b = P.bk; if (b?.sm !== -1) return 0; b.sm = { ...v }; b.pre = Math.min(b.n - SMN, b.pre + v.s * 1.7 * b.q); P.fan += v.a * 1.3; focus(P); return 1 };
  const start = (P, i) => { if (P.bk) P.q = all(P); const m = MS[i % MS.length], r = Math.floor(i / MS.length); P.bk = { i, t: m.t + (r ? ` ${r + 1}` : ''), a: m.a, q: m.q, need: m.need, ed: 0, st: 'ed', co: m.co, sum: 0 }; if (P.pl) { P.bk.st = 'kp'; P.bk.m = moo(i); P.pl.st++; P.sf = null } };
  const pays = (P, d, a, t) => { P.pay.push({ d, a: Math.round(a), t }); P.pay.sort((x, y) => x.d - y.d) }, mEnd = (d, k = 1) => (Math.floor(d / 30) + 1 + k) * 30 - 1;
  const cover = (P, c, p) => { const b = P.bk; if (b?.st != 'cv') return 0; const y = COV[c].c + PRF[p].c; b.q += COV[c].q + PRF[p].q; b.cv = c; b.pf = p; b.st = 'mk'; b.w = b.W = PRF[p].d; b.sum += y; pays(P, P.d + 30, -y, '装丁と校正'); focus(P); return 1 };
  /* 先に売り方を決めて注文を集め、発売の35日前に、注文を見て部数を決める */
  const plan = (P, o, r) => { const b = P.bk; if (b?.st != 'pt') return 0; const c = calc(o, b.q), w = { ...o.wy }; if (!tori(P)) w.t = 0; Object.assign(b, { st: 'gd', o: { ...o }, pr: c.pr, n: 0, q: c.q, ry: o.ry || 0, wy: w, rel: P.d + RELS[r], from: P.d, pre: 0 }); if (w.l) { b.sum += LBC; pays(P, P.d + 1, -LBC, '図書館への案内') } focus(P); return 1 };
  const more = P => { const b = P.bk; return b ? Math.round((P.h.s * .11 + P.sp * .008 + P.fan * .002) * b.q * seaK(b.rel) * Math.max(0, b.rel - P.d)) : 0 };
  const print = (P, n) => { const b = P.bk; if (b?.st != 'no') return 0; const c = calc({ ...b.o, n, ry: b.ry }, 1), sh = Math.max(0, Math.floor(b.pre) - c.n); Object.assign(b, { st: 'gd', n: c.n, u: c.u, cost: c.cost, pre: Math.min(b.pre, c.n) }); b.sum += c.cost; pays(P, b.rel + 10, -c.cost, '印刷'); if (sh) P.sp = Math.max(0, P.sp - 2); if (P.pl) { b.sm = -1; b.pre = Math.min(b.pre, b.n - SMN) } else focus(P); return { sh, n: b.n } };
  /* 夜の誤植。0 シール、1 紙をはさむ、2 刷り直す */
  const fixC = P => { const b = P.bk, n = b?.n || 200; return [[Math.ceil(n * 15 / 1000) * 1000, Math.ceil(n / 25)], [Math.ceil(n * 8 / 1000) * 1000, Math.ceil(n / 80)], [Math.round((b?.cost || 2e5) * .45 / 1000) * 1000, 0]] };
  const fix = (P, i) => { const b = P.bk, [c, t] = fixC(P)[i]; b.er = 2; b.sum += c; pays(P, P.d + 30, -c, ['訂正のシール', '訂正の紙', '刷り直し'][i]); P.pk = (P.pk || 0) + t; if (i == 1) b.q -= .04; if (i == 2) b.rel += 14; focus(P) };
  /* 返品の本に、新しい帯を巻く。10冊で1時間、1冊80円 */
  const obiC = n => [n * 80, Math.ceil(n / 10)], obi = (P, i) => { const l = P.lib[i], n = l?.dm || 0; if (!n) return 0; const bad = Math.floor(n * .15), [c, t] = obiC(n); l.dm = 0; l.stk += n - bad; l.ob = (l.ob || 0) + n - bad; l.sum += c; P.c -= c; P.pk = (P.pk || 0) + t; P.sp = Math.min(80, P.sp + bad * .5); P.fl.obi = 1; return { n: n - bad, bad } };
  /* 売れたのに、まだ入っていないお金。{ a 合計, d 次に入る日, n その額 } */
  const due = P => { const L = P.pay.filter(p => p.a > 0).map(p => [p.d, p.a]); for (const l of P.lib) { if (l.mo) L.push([mEnd(P.d), l.mo * l.pr * RAT]); if (l.td) L.push([l.rel + 210, l.td * l.pr * .6]) } if (!L.length) return null; const d = Math.min(...L.map(x => x[0])); return { a: L.reduce((s, x) => s + x[1], 0), d, n: L.reduce((s, x) => s + (x[0] == d ? x[1] : 0), 0) } };
  const reprint = (P, i) => { const b = P.lib[i]; if (!b || b.stk > 12 || b.rp) return 0; const n = 100, c = 50000 + b.u * n; b.rp = 14; b.sum += c; b.n += n; pays(P, P.d + 40, -c, `『${b.t}』の重版`); if (ROY[b.ry]?.a) { const y = Math.round(n * b.pr * ROY[b.ry].k); b.sum += y; pays(P, P.d + 60, -y, `『${b.t}』の印税`) } return 1 };
  const decay = a => Math.max(.18, Math.exp(-a / 110));
  /* 1日進める。返すのは、その日の出来事 */
  function day(P) { const o = [], h = { ...P.h }, b = P.bk; P.d++; for (let i = 0; i < 2 && P.pk > .99; i++) { const k = ['j', 'e', 'w', 's'].find(k => h[k] > 0); if (!k) break; h[k]--; P.pk = Math.max(0, P.pk - 1) } const [m, x] = md(P.d); P.fan = Math.max(0, P.fan + h.w * .16 * (P.lib.length ? 1.5 : 1));
    if (h.j) { const own = Math.min(P.job, h.j); P.job -= own; const y = (h.j - own) * JOB; P.c += y; P.tot.job += y }
    if (h.s) P.sp = Math.min(80, P.sp + h.s * .05 * (P.sp > 40 ? .5 : 1));
    const B = all(P), gs = h.s / Math.max(1, B.filter(b => b.st == 'gd').length); for (const b of B) {
      if (b.st == 'ed') { b.ed = Math.min(b.need, b.ed + h.e); if (b.ed >= b.need) { b.st = 'cv'; o.push(['s', `『${b.t}』の原稿が、整いました`]) } }
      else if (b.st == 'mk') { if (--b.w <= 0) { b.st = 'pt'; o.push(['s', '表紙と校正が、できあがりました']) } }
      else if (b.st == 'gd') { const g = (gs * .11 + P.sp * .008 + P.fan * .002) * b.q * (b.kw || 1) * seaK(b.rel) + (P.d == b.from + 5 ? 12 + P.fan * .12 : 0); b.pre = Math.min(b.n ? b.n - (b.sm != null ? SMN : 0) : 2000, b.pre + g); if (!b.n && P.d >= b.rel - NOD) { b.st = 'no'; o.push(['s', `注文が、${Math.floor(b.pre)}冊になりました。部数を決める日です`]) } else if (b.n && !b.er && b.wy && P.d >= b.rel - 7) b.er = !P.mk || rnd(P, 5 + b.i) < (b.pf ? .3 : .75) ? 1 : 2; else if (b.er != 1 && b.sm !== -1 && P.d >= b.rel) { const pre = Math.floor(b.pre); P.lib.unshift({ t: b.t, a: b.a, co: b.co, cv: b.cv, q: b.q, pr: b.pr, n: b.n, u: b.u, pre, stk: b.n - pre, sh: pre, sold: 0, rel: P.d, ret: 0, got: 0, sum: b.sum, f1: 0, f2: 0, mo: 0, wy: b.wy, ry: b.ry, dm: 0 }); { const l = P.lib[0]; if (ROY[l.ry]?.a) { const y = Math.round(l.n * l.pr * ROY[l.ry].k); l.sum += y; pays(P, P.d + 60, -y, `『${l.t}』の印税`); P.fan += 8 } if (l.wy?.t) { l.ts = Math.min(l.stk, Math.round(l.n * .3)); l.stk -= l.ts; l.td = 0 } } if (pre) pays(P, P.d + 90, pre * b.pr * RAT, `『${b.t}』の事前の注文`); b.out = 1; if (P.pl) P.pl.out++; if (b.m != null) { const l = P.lib[0], t = tre(b.m, P.d); l.q *= t; l.tr = t; l.m = b.m } if (b.sm?.s != null) { const l = P.lib[0]; l.sm = b.sm; l.stk = Math.max(0, l.stk - SMN) } P.lib.slice(1, 8).forEach(l => { l.f2 += 2.4 * l.q }); P.mk++; o.push(['rel', `『${b.t}』、発売の日です。${pre}冊が、店に並びました`]) } } }
    P.q = B.filter(x => !x.out); P.bk = P.q.includes(b) ? b : null; focus(P);
    P.lib.forEach((l, i) => { const a = P.d - l.rel; if (l.rp && --l.rp <= 0) { l.rp = 0; l.stk += 100; o.push(['s', `『${l.t}』の重版が、100冊届きました`]) }
      l.f1 += Math.min(l.sh, l.sh * .016 * l.q * decay(a) * seaK(P.d) * (1 + h.w * .05) * (1 + P.fan / 600) + (l.rev > 0 ? 1.2 : 0)); if (l.rev > 0) l.rev--; const s = Math.min(l.sh, Math.floor(l.f1)); l.f1 -= s; l.sh -= s; l.sold += s; P.tot.sold += s; P.fan += s * .14; if (s && P.tot.sold % 9 < s) P.voice = [vo(P, l), ...P.voice].slice(0, 8);
      if (l.wy?.d) { l.f3 = (l.f3 || 0) + (.04 + P.fan * .0035) * l.q * decay(a); const k = Math.min(l.stk, Math.floor(l.f3)); if (l.f3 >= 1) l.f3 -= Math.floor(l.f3); if (k) { const y = k * l.pr * .93; l.stk -= k; l.sold += k; l.dr = (l.dr || 0) + k; P.tot.sold += k; P.c += y; l.got += y; P.pk = (P.pk || 0) + k * .5; P.fan += k * .3 } }
      if ((l.wy?.l || l.sm?.l) && a >= 30 && !l.lb) { const k = Math.min(l.stk + l.sh, Math.round((l.wy?.l ? l.q * 8 + rnd(P, 9) * 8 : 0) + (l.sm?.l || 0) * 1.6 * l.q)), u = Math.min(l.stk, k); l.lb = k || -1; if (k) { l.stk -= u; l.sh -= k - u; l.sold += k; P.tot.sold += k; P.fan += k * .4; pays(P, P.d + 60, k * l.pr * RAT, `『${l.t}』の図書館の注文`); o.push(['fes', `図書館から、『${l.t}』の注文が${k}冊。返品は、ありません`]) } }
      if (l.ts > 0) { l.f4 = (l.f4 || 0) + l.ts * .009 * l.q * decay(a) * seaK(P.d); const k = Math.min(l.ts, Math.floor(l.f4)); l.f4 -= k; l.ts -= k; l.td += k; l.sold += k; P.tot.sold += k; P.fan += k * .14; if (a >= 120) { const q = l.ts; l.ts = 0; l.dm = (l.dm || 0) + q; l.ret += q; P.tot.ret += q; if (q) o.push(['ret', `取次から、返品の箱。『${l.t}』が${q}冊`]) } }
      if (l.td && a >= 210) { pays(P, P.d, l.td * l.pr * .6, `『${l.t}』の取次の代金`); l.td = 0 }
      if (l.ry === 0 && a > 0 && a % 180 == 0) { const k = l.sold - (l.rs || 0); if (k) { const y = Math.round(k * l.pr * ROY[0].k); l.rs = l.sold; l.sum += y; pays(P, P.d + 10, -y, `『${l.t}』の印税`) } }
      l.f2 += s * .55 + h.s * .11 * l.q * decay(a) + P.fan * .0016 * decay(a); const w = Math.min(l.stk, Math.floor(l.f2)); if (l.f2 >= 1) l.f2 -= Math.floor(l.f2); if (w) { l.stk -= w; l.sh += w; l.mo += w }
      if (a > 0 && a % 90 == 0 && l.sh > 3 && a < 400) { const r = Math.round(l.sh * .38); l.sh -= r; l.dm = (l.dm || 0) + r; l.ret += r; P.tot.ret += r; pays(P, mEnd(P.d, 0), -r * l.pr * RAT, `『${l.t}』の返品`); o.push(['ret', `返品の箱が届きました。『${l.t}』が${r}冊`]) }
      if (a == 24 && (l.sm ? rnd(P, 11) < .12 + l.sm.r * .13 + (l.q > 1.2 ? .15 : 0) : l.q > 1.12 || P.fan > 60) && !l.rv) { l.rv = 1; l.rev = 20; P.fan += 12; o.push(['rev', `『${l.t}』が、新聞の書評に載りました`]) } });
    if (x == 30) { for (const l of P.lib) if (l.mo) { pays(P, mEnd(P.d), l.mo * l.pr * RAT, `『${l.t}』の注文`); l.mo = 0 } P.c -= FIX; P.cs = [...P.cs, Math.round(P.c)].slice(-14); o.push(['mon', `${m}月の家賃と暮らしに、17万円。残りは${man(P.c)}円です`]) }
    while (P.pay[0]?.d <= P.d) { const p = P.pay.shift(); P.c += p.a; if (p.a > 0) { P.fl.in = 1; const l = P.lib.find(l => p.t.includes(l.t)); if (l) l.got += p.a } o.push(['pay', `${p.t}：${p.a > 0 ? '＋' : '−'}${man(Math.abs(p.a))}円`]) }
    const f = FEV.find(f => f[0] == m && f[1] == x); if (f) { if (P.fes == P.d) { const l = P.lib.find(l => l.stk > 0), k = Math.round((9 + rnd(P, 3) * 9) * f[3] * (1 + P.fan / 300)); if (l) { const n = Math.min(l.stk, k); l.stk -= n; l.sold += n; P.tot.sold += n; const y = n * l.pr; P.c += y; l.got += y; P.fan += n * .5; o.push(['fes', `${f[2]}で、${n}冊を手渡しました。＋${man(y)}円`]) } else { P.fan += k * .9; P.c += k * 300; o.push(['fes', `${f[2]}で、試し読みの小冊子を${k}部。感想をもらいました`]) } P.fl.fes = 1 } P.fes = 0 }
    if (P.pl && !P.pl.end && P.d >= P.pl.d0 + YL) { P.pl.end = 1; if (P.pl.out >= P.pl.n) { P.fan += P.pl.n * 5; P.sp = Math.min(80, P.sp + P.pl.n * 1.5) } o.push(['yr', `${P.pl.y}年目が、終わりました。この1年を、ふりかえります`]) }
    if (P.c < 0) { P.c += 300000; P.job += 120; P.fl.loan = (P.fl.loan || 0) + 1; o.push(['loan', '鳴海さんが、仕事を回してくれました。先に30万円。あとで120時間はたらきます']) }
    return o }
  const man = v => Math.abs(v) >= 10000 ? (v / 10000).toFixed(Math.abs(v) >= 1e6 ? 0 : 1).replace(/\.0$/, '') + '万' : Math.round(v).toLocaleString();
  const VO = ['最後の手紙を、2回読みました。', '小さい本屋で見つけました。得した気分です。', 'カバーの手ざわりが好きで、鞄に入れています。', '母にも、1冊送りました。', '読みおわるのが惜しくて、残り10ページで止めています。', '奥付に、名前がたくさんあって、うれしくなりました。', '次の本は、いつですか。', '電車を1駅、乗り過ごしました。'], vo = (P, l) => [VO[Math.floor(rnd(P, 7) * VO.length)], l.t];
  /* 章と目標 */
  const L0 = P => P.lib[0], CH = [
    { n: '断りの手紙', s: '冬', g: [['真鍋さんに、会いに行く', P => [P.fl.met ? 1 : 0, 1]], ['8時間の使い方を決める', P => [P.fl.hr ? 1 : 0, 1]], ['原稿を、200時間読む', P => [P.bk?.st == 'ed' ? P.bk.ed : P.mk || P.bk ? 200 : 0, 200]]] },
    { n: 'ひとりの編集部', s: '春', g: [['原稿を整える', P => P.bk?.st == 'ed' ? [P.bk.ed, P.bk.need] : [1, 1]], ['表紙と校正を頼む', P => [P.mk || P.bk?.cv != null ? 1 : 0, 1]], ['定価と、売る道を決める', P => [P.mk || P.bk?.rel ? 1 : 0, 1]]] },
    { n: '注文が来ない', s: '夏', g: [['取り扱う店を、10軒にする', P => [P.sp, 10]], ['事前の注文を、50冊集める', P => [P.mk ? 50 : P.bk?.pre || 0, 50]], ['発売の日をむかえる', P => [P.mk, 1]]] },
    { n: '発売の日', s: '秋', g: [['あわせて、60冊売る', P => [P.tot.sold, 60]], ['読者を、40人にする', P => [P.fan, 40]]] },
    { n: '返品の箱', s: '次の冬', g: [['返品の箱を、開ける', P => [P.tot.ret ? 1 : 0, 1]], ['本の代金を、はじめて受け取る', P => [P.fl.in ? 1 : 0, 1]]] }];
  /* 台本。w 出る条件、l [人, 言葉, 表情]、c 選択肢 [言葉, 効果, 返事, 説明] */
  const fx = i => P => { const [c, t] = fixC(P)[i]; return [`${man(c)}円と、手作業${t}時間。本の出来は、そのまま`, `${man(c)}円と、手作業${t}時間。本の出来が、少し下がる`, `${man(c)}円。発売が14日おくれる`][i] }, FX = () => [['1冊ずつ、訂正のシールを貼る', P => fix(P, 0), [['onodera', '手伝います。ピンセット、2本あります。', 4], ['tsumugi', '……まっすぐ貼れると、ちょっとうれしいですね。', 13]], fx(0)], ['おわびの紙を、1枚はさむ', P => fix(P, 1), [['tsumugi', '間違えました、と書くのは、こわいです。でも、書きます。', 11], ['onodera', '読む人は、正直な紙を、ちゃんと読みます。', 5]], fx(1)], ['刷り直す', P => fix(P, 2), [['innami', '……わかった。朝いちばんで、機械をあけとく。', 4], ['tsumugi', '待っている人に、いちばんいい形で渡します。', 17]], fx(2)]];
  const T = 'tsumugi', SC = [
    { id: 's0', w: P => 1, l: [[0, '1月。会社を辞めて、最初の月曜日。\nワンルームの机が、きょうから会社になる。'], [T, 'つむぎ書房です。……社員は、わたしだけです。', 6], [0, '前の会社の会議で、3回落ちた原稿がある。\n見込みは800部。決まりは、2,000部からだった。'], ['shiga', '悪い原稿じゃない。だが、40人の給料は、これでは出ない。', 4], [T, '断りの手紙を書いたのは、わたしです。', 10], [0, 'その返事が、机の上にある。\n「読んでくれて、ありがとう」。'], [T, '読んだのは、まだ、わたしひとりでした。1人目の読者で、終わらせたくなかったんです。', 18]], e: '机の上の原稿から、始めましょう。' },
    { id: 's1', w: P => P.seen.includes('s0'), l: [[0, '学校の裏門で、白い長靴の人が待っていた。'], ['manabe', '真鍋です。すみません、カレーのにおいがするでしょう。', 1], [T, 'あの原稿を、本にさせてください。前の会社ではなく、わたしの会社で。', 17], ['manabe', '……会社は、何人いらっしゃるんですか。', 3], [T, 'ひとりです。', 14]], c: [['「急がずに、いちばんいい形にします」', P => { start(P, 0); P.bk.q += .06; P.bk.need += 50; P.fl.met = 1 }, [['manabe', '10年かかった原稿です。あと少しくらい、待てます。', 5]], '編集に50時間よけいにかかり、本の出来がよくなる'], ['「秋までに、必ず出します」', P => { start(P, 0); P.fan += 8; P.fl.met = 1 }, [['manabe', '秋。父の命日が、10月なんです。……うれしい。', 1]], '読者が8人ふえる。早く進められる']], e: '1日は8時間。時計のボタンで、何に使うかを決めます。' },
    { id: 's2', w: P => P.ch >= 1, l: [[T, '読みおえました。2回目も、同じところで泣きました。', 15], [T, 'でも、直したいところが、41か所あります。', 17], ['manabe', '41か所。……ていねいに読まれるって、こわくて、うれしいですね。', 5], ['narumi', 'あなたが紡さん？　12年やってる、鳴海です。ひとつだけ言わせて。', 0], ['narumi', 'お金は、売れた月には入らないの。それだけ、紙に書いて壁に貼っておきなさい。', 5]], e: '「お金」を見ると、これから出ていくお金と、入るお金がわかります。' },
    { id: 's3', w: P => P.ch >= 1 && P.bk?.st == 'cv', l: [['kuga', '久我です。だれに読んでほしい本ですか。', 0], [T, '返事を、出せなかったことのある人に。', 17], ['kuga', '……わかりました。3つ考えます。', 4], ['onodera', '校正の小野寺です。42ページの灯台は、4回光っています。18ページでは、3回でした。', 4], [T, '10回は読んだのに。', 8], ['onodera', '好きな人ほど、見落とします。だから、わたしがいます。', 5]], e: '表紙と、校正の回数を決めましょう。' },
    { id: 'n1', w: P => P.bk?.st == 'pt' && !P.mk, l: [[T, '部数は……200部くらい、でしょうか。', 14], ['narumi', '待って。数は、まだ決めないの。', 3], ['narumi', '先に、値段と発売日を決めて、本屋さんに案内を出す。集まった注文を見てから、刷る数を決めるのよ。', 0], [T, '順番が、逆だったんですね。', 7], ['narumi', '逆にして、押し入れを本で埋めた人を、わたしは1人知ってる。……鏡で、毎朝見るわ。', 1], ['manabe', 'あの……わたしは、お金はいりません。本になるだけで。', 2], [T, 'いただいてください。印税は、書いた人の仕事に払うお金です。', 17]], e: '定価、発売日、印税、売る道を決めます。部数は、まだです。' },
    { id: 's4', w: P => P.ch >= 1 && P.bk?.st == 'no', l: [['innami', '1,000部刷れば、1冊は安くなるよ。200部だと、ほれ、この値段だ。', 4], [T, '1,000部は、わたしの部屋に入りません。', 14], ['innami', 'はは。うちにも、入らん時期があった。町の工場が閉まった年だ。', 5], ['innami', '好きな数を言いな。機械は、文句を言わんよ。', 0]], e: '集まった注文を見て、刷る数を決めます。' },
    { id: 's5', w: P => P.ch >= 2 && P.bk?.st == 'gd' && P.d >= P.bk.from + 6, l: [['ichihara', '流通を代行している、市原です。案内を、2,000軒の書店に送りました。', 0], [T, '2,000軒！　それで、注文は。', 3], ['ichihara', `いまのところ、少しだけです。`, 2], ['ichihara', 'うちは、注文がなければ1冊も出しません。勝手に送らないから、戻りも少ない。でも、待っているだけでは、ゼロです。', 4], [T, '……歩いてきます。', 18]], e: '「書店まわり」に時間を使うと、注文がふえます。' },
    { id: 's6', w: P => P.ch >= 2 && P.sp >= 5, l: [[0, '海沿いの町の、小さな本屋。\n開いて、まだ数か月だという。'], ['shiori', 'いらっしゃいませ！　……あ、出版社の方。', 1], [T, 'ひとりだけの出版社です。1冊目が、秋に出ます。', 9], ['shiori', 'うちに置きますよ。何冊なら、続けられますか。', 1], [T, '売れる数じゃなくて、続けられる数を聞かれたのは、はじめてです。', 15]], c: [['5冊、置いてもらう', P => { if (P.bk) P.bk.pre += 5; P.sp += 2 }, [['shiori', '5冊なら、わたしが全部、お客さんに話せます。', 1]], '注文 ＋5、店 ＋2'], ['店で、話をさせてもらう', P => { P.fan += 12 }, [['shiori', '椅子、8つしかないんです。ちょうどいいですよね。', 1]], '読者 ＋12']] },
    { id: 's7', w: P => P.ch >= 2 && P.seen.includes('s6') && P.bk?.st == 'gd' && P.d > P.bk.rel - 25, l: [['kuroda', '大河取次の黒田だ。あの町へは、1便ごとに赤字でね。', 2], [T, 'わたしの荷物は、1箱だけです。', 9], ['kuroda', '1箱でも、100箱でも、走る道は同じだ。……だが、空の荷台よりは、いい。', 0], [T, '1箱から、お願いします。', 17]] },
    { id: 's8', w: P => P.mk >= 1, l: [[0, '刷り上がった箱を、開ける。\nインキのにおいが、ワンルームに広がった。'], [T, '……本だ。', 15], [0, '奥付に、名前が並んでいる。\n著者、装丁、校正、印刷、流通。発行、佐伯紡。'], [T, 'ひとり出版社って、ひとりじゃ、なかったんですね。', 13], ['hina', 'これ……カバー、さわってもいいですか。', 1], ['hina', 'スマホで読むのと、ぜんぜん違う。', 1]], e: '本が、店に並びました。' },
    { id: 's9', w: P => P.ch >= 3 && P.tot.sold >= 15, l: [['hatano', 'この灯台守、わしは知っとるよ。嵐の晩、無線で、ずっと話しかけてくれた。', 0], ['manabe', '……父が、ですか。', 3], ['hatano', '「ゆっくりで、いい。明かりは、ここにある」とな。', 1], ['manabe', '父の声を、はじめて人から聞きました。', 5], [0, '本は、ときどき、書いた人のところへ戻ってくる。\n箱ではなく、だれかの言葉になって。']], f: P => { P.fan += 6 } },
    { id: 's10', w: P => P.ch >= 3 && P.tot.sold >= 40, l: [[0, '注文の中に、1冊だけ、知っている名前があった。'], [T, '志賀……亮介。', 7], ['shiga', '社の近くの本屋には、なかった。取り寄せたよ。', 0], ['shiga', '800部という見込みは、間違っていなかったと思う。', 4], ['shiga', '間違っていたのは、800人では足りないと、言ったことだ。', 2], [T, '……ありがとうございます。編集長。', 12]] },
    { id: 's11', w: P => P.ch >= 4, l: [[0, 'ドアの前に、箱が積まれていた。\n送り状には「返品」とある。'], [T, '……開けますね。', 11], [0, '角のつぶれた本。帯の切れた本。\n1冊だけ、しおりが、はさまったままだった。'], [T, 'だれかが、途中まで読んでくれた本です。', 21], ['ichihara', '傷のないものは、磨いて、また出せます。返品は、終わりじゃありません。', 5]], e: '「本」を開くと、返品の帯を巻き直せます。' },
    { id: 's12', w: P => P.done == 0 && P.ch >= 5, l: [[0, '1年が、終わろうとしている。\n壁の紙には「売れた月には、入らない」。'], ['narumi', 'どう？　続けられそう？', 4], [T, '最初の本の代金が、やっと入りました。', 13], ['narumi', '続ける人は、休む月を決めている人。次をつくるのも、休むのも、どっちも仕事よ。', 5]], c: [['次の本を、つくる', P => { P.done = 1 }, [[T, '読んでほしい原稿が、もう机の上にあります。', 18], [0, 'つむぎ書房の、2年目が始まる。']], '1年に何冊出すかを、決める'], ['ひと月、休む', P => { P.done = 2; for (let i = 0; i < 30; i++) { P.d++; } P.c -= FIX; P.cs.push(Math.round(P.c)); P.fan += 15; P.fl.idea = 1; P.pay.forEach(p => { if (p.d < P.d) p.d = P.d + 1 }); if (P.fes && P.fes <= P.d) P.fes = 0; P.lib.forEach(l => { l.rel += 30 }) }, [[T, '海を見に行きました。灯台の光は、4回でした。', 13], ['manabe', '……もう1つ、書いてみようと思うんです。', 5]], 'ひと月すすむ。次の本の出来が、少しよくなる']], e: '物語は、ここでひと区切り。本づくりは、このまま続けられます。' },
    { id: 't1', w: P => P.fl.loan >= 1, l: [['narumi', '口座、空っぽでしょう。声でわかる。', 4], [T, '印刷代の払いのほうが、先に来るなんて。', 10], ['narumi', '校正の仕事、回すわ。先に30万円。12年前に、わたしも同じことをしてもらったの。', 1], [T, '必ず、お返しします。', 11], ['narumi', 'わたしにじゃなくて、次のひとにね。', 5]], e: '「ほかの仕事」の時間が、しばらく返済に使われます。' },
    { id: 't2', w: P => P.fl.fes, l: [[0, '長机、半分。\nそれが、きょうの本屋だ。'], [T, '目の前で、ページをめくってもらうの、はじめてです。', 8], [0, '「これ、次はいつ出ますか」'], [T, '……つくります。つくりますね。', 15]] },
    { id: 't3', w: P => P.lib.some(l => l.rv), l: [[T, '新聞に、載っています。小さい記事。でも、書いた人、最後まで読んでくれてる。', 15], ['ichihara', '朝から、注文の紙が止まりません。', 3]] },
    { id: 't4', w: P => P.lib.some(l => l.rp), l: [['innami', '重版か。よし、版は取ってあるぞ。', 1], [T, '捨てないで、いてくれたんですか。', 7], ['innami', 'わしは、最初の客の版は捨てんのだ。', 5]] }];
  SC.push(
    { id: 'p1', w: P => P.done > 0 && !P.pl && !P.bk, l: [['narumi', 'で、1年に何冊、出すつもり？', 0], [T, '……何冊、と聞かれると。出せるだけ、でしょうか。', 14], ['narumi', '『出せるだけ』は、いちばん危ない数よ。数を決めると、時間も、お金も、逆から数えられる。', 4], ['narumi', '1冊なら、別の仕事と半分ずつ。4冊なら、いつも3冊が机の上。どっちが偉いって話じゃないの。', 5], [T, '自分の数を、決めるんですね。', 17]], e: '1年に何冊出すかを、決めましょう。あとで変えられます。' },
    { id: 'p2', w: P => all(P).length >= 2, l: [[0, '机の上に、2冊ぶんの紙が並んだ。\n1冊は書店へ。もう1冊は、まだ赤い字だらけ。'], [T, 'こっちの発売日が、あっちの校正で……。', 14], ['onodera', '付箋の色を、本ごとに分けてください。わたしが迷うので。', 0]], e: '「本」の上に、つくっている本が並びます。押すと切り替わります。' },
    { id: 'p3', w: P => P.pl && P.lib.length >= 2 && P.d - P.lib[0].rel >= 6, l: [[T, '新しい本を出したら、前の本にも注文が来ました。', 15], ['ichihara', '新刊は、前の本も連れていくんです。棚に、名前がつくというか。', 1]], e: '本を出すたびに、前の本の注文もふえます。' },
    { id: 'e1', w: P => P.bk?.er == 1 && !P.mk, l: [[0, '夜の10時。発売まで、あと7日。\n印刷所から、見本が1冊届いた。'], [T, '……きれい。もう1回だけ、最初から読もう。', 15], [0, '118ページ。\n「灯台」の灯が、「燈」になっているところが、1つ。'], [T, 'うそ。……うそでしょう。', 8], ['onodera', 'もしもし。……はい。118ページ。見落としたのは、わたしです。', 2], [T, 'わたしも、12回読みました。どうするか、いま決めます。', 17]], c: FX(), e: '間違いのない本は、なかなかありません。直す方法は、あります。' },
    { id: 'e2', rep: 1, w: P => P.bk?.er == 1 && P.mk > 0, l: [[0, '見本が届いた夜。\nページをめくる手が、止まった。'], [T, '……また、ひとつ。', 8], ['onodera', '電話の声で、わかりました。何ページですか。', 2]], c: FX() },
    { id: 'y1', w: P => P.lib[0] && P.d - P.lib[0].rel >= 15 && P.lib[0].sold >= 8, l: [[0, '通帳を開く。\n本は売れている。残高は、減っている。'], [T, '売れたのに、減るんですね。', 10], ['narumi', '壁の紙、読んでごらん。', 4], [T, '「売れた月には、入らない」。', 12], ['narumi', '入る日を、暦に書いておくの。待つ日が数えられると、夜、眠れるから。', 5]], e: '画面の下に、次にお金が入る日が出ます。' },
    { id: 'o1', w: P => P.fl.obi, l: [[0, 'カバーを外し、よごれを拭いて、新しい帯を巻く。\n1冊ずつ、手の中で、本が新品の顔に戻っていく。'], [T, 'おかえり。もう1回、行ってらっしゃい。', 13], ['ichihara', 'いい巻き方です。端を、2ミリ残すのがコツです。', 1]] });
  const REAL = [
    ['ひとり出版社の1年目', '学術書を出すひとり出版社、ちとせプレスは、10年で42冊を刊行しています。ただし、最初の1年は0冊でした。', 'https://note.com/sakurai_takao/n/nbdd42f82a73d', '代表 櫻井堂雄さんのnote'],
    ['1冊ができるまで', '月と文社の1冊目は、会社の設立から発売まで、およそ7か月かかっています。書店への告知は、発売の約2か月半前でした。', 'https://prtimes.com/story/detail/bDze0JsLWlx', '月と文社のストーリー（PR TIMES）'],
    ['注文があった分だけ送る', '小さな出版社の流通を代行するトランスビューでは、書店から注文のあった分だけを送ります。自動で本が届くしくみは、ありません。', 'https://note.com/books_lighthouse/n/nc89d7ccedb5e', '本屋lighthouseの説明'],
    ['本を届けるほうが、長い', '滋賀のひとり出版社、能美舎の代表は、つくるより、そのあとの流通と販売の仕事のほうが多かったと書いています。', 'https://www.hanmoto.com/nisshi1065', '版元ドットコム「版元日誌」'],
    ['お金は、あとから来る', '月と文社は、続けて2冊を出したとき、2冊目の印刷費を払う月に口座のお金が足りなくなり、自分のお金を入れています。', 'https://prtimes.com/story/detail/bDze0JsLWlx', '月と文社のストーリー（PR TIMES）']];
  const next = P => SC.find(s => (s.rep || !P.seen.includes(s.id)) && s.w(P)), clear = P => P.ch < 5 && CH[P.ch].g.every(g => { const [a, b] = g[1](P); return a >= b });
  /* 選ぶことが残っていて、時間を止めるとき */
  const wait = P => P.bk?.st == 'cv' || P.bk?.st == 'pt' || P.bk?.st == 'no' || P.bk?.st == 'kp' || P.bk?.sm === -1 || P.done > 0 && !P.pl && !P.bk || !!P.pl?.end || !!P.fl.pick && !P.pl && P.done > 0, sum = P => P ? `${P.pl ? `${P.pl.y}年目（今年${P.pl.out}／${P.pl.n}冊）` : P.done ? '2年目から' : `第${P.ch + 1}章`}　${md(P.d)[0]}月${md(P.d)[1]}日` : '';
  return { MOO, moo, moT, KQ, KN, kop, meet, YP, YL, yplan, yres, look, SMP, SMN, samp, all, urg, focus, can, offer, ti, CAST, MS, COV, PRF, PAP, NUM, PRI, RAT, FIX, JOB, RELS, FEV, FEE, CH, SC, REAL, fresh, calc, start, cover, plan, print, more, fixC, obi, obiC, due, tori, TOK, ROY, WAY, LBC, reprint, day, md, ds, sea, seaN, fesN, man, next, clear, wait, sum, cl }
})();
