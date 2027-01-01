/* 絵本の種類。題名から種類が決まる。店に種類がそろうほど、絵本がよく売れ、町の施設に合う種類は、さらに売れる。
   a × b で毎月の新刊の題名、a × z で取り寄せる本の題名をつくる。old は、前の版の題名の見分け方、m は気分、f は合う施設 */
const EK = [
  { k: 'eb', n: '赤ちゃん絵本', s: '赤ちゃん', c: '#e58aa5', m: 1, d: '音とまるい形。はじめての1冊に', a: ['ぽんぽん', 'ころころ', 'ふわふわ', 'にこにこ', 'ぺたぺた'], b: ['おひさま', 'おてて', 'ほっぺ', 'ぼうし'], z: 'たいこ', old: /おふろ|でんわ/, f: ['ns'] },
  { k: 'es', n: 'しかけ絵本', s: 'しかけ', c: '#8a6bb8', m: 1, d: 'めくる、ひっぱる、とび出す', a: ['めくって', 'ひっぱって', 'まわして', 'のぞいて', 'ひらいて'], b: ['もりのいえ', 'まほうのはこ', 'うみのそこ', 'ふしぎなまど'], z: 'おしろのなか', old: /たからばこ|かくれんぼ|ゆうえんち/, f: ['kg', 'jk'] },
  { k: 'eo', n: 'おやすみ絵本', s: 'おやすみ', c: '#4a5a9c', m: 2, d: '寝る前に、ゆっくり読む', a: ['おほしさま', 'もうふ', 'よるのとり', 'こもりうた', 'まくら'], b: ['のおやすみ', 'とねむるもり', 'のゆめ', 'のゆりかご'], z: 'のよるのうた', old: /おひるね|ねむれない|おつきさま/, f: ['ns', 'hp', 'hm'] },
  { k: 'en', n: 'のりもの絵本', s: 'のりもの', c: '#3f8f8a', m: 1, d: '電車、バス、はたらく車', a: ['ちいさなでんしゃ', 'みどりのバス', 'はたらくトラック', 'あかいきかんしゃ', 'そらとぶふね'], b: ['のいちにち', 'のしゅっぱつ', 'のたび', 'とまいご'], z: 'のおきゃくさん', old: /ひっこし|きしゃ/, f: ['kg'] },
  { k: 'et', n: '食べもの絵本', s: '食べもの', c: '#d98a2e', m: 1, d: '読むと、おなかがすく', a: ['ホットケーキ', 'おにぎり', 'まっかなトマト', 'カレー', 'いちご'], b: ['のぎょうれつ', 'のおしろ', 'をどうぞ', 'のひみつ'], z: 'のおとどけもの', old: /パン|おべんとう/, f: ['sm', 'mk', 'hm'] },
  { k: 'ez', n: 'いきもの図鑑', s: 'いきもの', c: '#5f9f63', m: 2, d: '虫、鳥、恐竜。写真と絵で調べる', a: ['むし', 'とり', 'うみのいきもの', 'きょうりゅう', 'どうぶつ'], b: ['のずかん', 'のあしあと', 'のくらし', 'だいしゅうごう'], z: 'をさがそう', old: /うみ$|どんぐり/, f: ['jk', 'es', 'sc', 'pk'] },
  { k: 'ek', n: 'ことば絵本', s: 'ことば', c: '#d9583b', m: 1, d: 'なぞなぞ、しりとり、あいうえお', a: ['あいうえお', 'なぞなぞ', 'しりとり', 'はやくち', 'さかさことば'], b: ['のもり', 'でんしゃ', 'ひろば', 'のおうさま'], z: 'たんけんたい', old: /てがみ|ゆうびん/, f: ['jk', 'es', 'sc'] },
  { k: 'em', n: '昔ばなし', s: '昔ばなし', c: '#9a6b3a', m: 0, d: '読み聞かせで、世代をこえて読む', a: ['さるとかめ', 'やまんば', 'ねずみのちょうじゃ', 'てんぐ', 'かっぱ'], b: ['とまほうのつぼ', 'のおんがえし', 'とみっつのねがい', 'のむかしむかし'], z: 'ととうげのちゃや', old: /おに|おばけ|かさを/, f: ['kg', 'ca', 'lb'] },
  { k: 'ew', n: '世界の絵本', s: '世界', c: '#4d7fc4', m: 2, d: '遠い国の暮らしと、お祭り', a: ['きたのくに', 'みなみのしま', 'さばくのまち', 'たかいやま', 'みなとまち'], b: ['のこどもたち', 'のおまつり', 'のどうぶつ', 'のあさ'], z: 'からのてがみ', old: /ながぐつ/, f: ['ht', 'yd', 'lb'] },
  { k: 'ej', n: '大人の絵本', s: '大人', c: '#6d6478', m: 0, d: '言葉が少なく、余白のある1冊', a: ['月', '古い椅子', '冬の窓', 'ひとりの夜', '海'], b: ['と歩く', 'のための絵本', 'のものがたり', 'のそばで'], z: 'に手紙を書く', old: /^$/, f: ['hp', 'ca', 'of', 'jh'] }];
const EKJ = k => k == 'eb' || k == 'es' ? ' ' : '', ekBy = k => EK.find(e => e.k == k), EKN = 12, EKQ = [0, 5, 2, 7, 4, 1, 6, 3, 8, 9];
/* 毎月の新刊。10の種類が、順番にめぐる */
const ehNm = n => { const e = EK[EKQ[n % 10]], i = Math.floor(n / 10), j = i * 7 % 20, k = Math.floor(i / 20); return e.a[j % 5] + EKJ(e.k) + e.b[Math.floor(j / 5)] + (k ? ` ${k + 1}` : '') };
const ekM = new Map(); for (const e of EK) for (const a of e.a) for (const b of [...e.b, e.z]) ekM.set(a + EKJ(e.k) + b, e);
/* 本の種類。実際の本（rl）は、題名をそのまま見せるので、種類をつけない */
const ekOf = b => { if (!b || b.g != 3 || b.rl) return null; const t = b.title; let e = ekM.get(t); if (e) return e; e = ekM.get(t.replace(/ \d+$/, '')) || EK.find(e => e.old.test(t.replace(/ \d+$/, ''))) || EK[[...t].reduce((a, c) => a + c.charCodeAt(0), 0) % 8]; ekM.set(t, e); return e };
const ekL = b => ekOf(b)?.s || GEN[b.g], ekN = b => ekOf(b)?.n || GEN[b.g], ekIc = b => ekOf(b)?.k || 'g' + b.g;
/* 店にある種類と、冊数 */
const ekHas = G => { const o = {}; for (const b of G.books) if (b.g == 3 && b.st[0].n > 0) { const e = ekOf(b); if (e) o[e.k] = (o[e.k] || 0) + b.st[0].n } return o }, ekV = n => 1 + Math.min(.18, .02 * Math.max(0, n - 1));
/* いまの町で、その種類をさがしている施設の名前 */
const ekWho = (G, k) => { if (!G.sy) return []; const f = ekBy(k).f, o = []; for (const q of Object.values(tfR(G))) if (f.includes(q.k)) o.push(tfaOf(q.k).n); if (f.includes('es') && mpOn(G, 'n')) o.push('小学校'); if (f.includes('lb') && mpOn(G, 'w')) o.push('図書館'); for (const p of new Set(Object.values(G.sy.ar?.o || {}))) if (f.includes(p) && TILE.F[p]) o.push(TILE.F[p][0]); return [...new Set(o)] };
let ekMm = {}; const ekUp = (G, b) => { const e = ekOf(b); if (!e || !G.sy) return 1; const id = JSON.stringify([G.sy.tf, G.sy.map, G.sy.ar?.o]); if (ekMm.id != id) ekMm = { id, w: Object.fromEntries(EK.map(e => [e.k, 1 + .12 * Math.min(2, ekWho(G, e.k).length)])) }; return ekMm.w[e.k] * ekV(Object.keys(ekHas(G)).length) };
/* 取り寄せ。同じ種類の本を前に取り寄せていれば、その本を足す */
const ekC = Math.round(EKN * 1800 * (1 - K.shop) / 100) * 100;
const ekFind = (G, k) => G.books.find(b => b.ek == k && b.wh >= EKN && age(G, b) < 12);
const ekName = (G, k) => { const e = ekBy(k), T = new Set(G.books.map(b => b.title)); for (let i = 0; i < 200; i++) { const t = e.a[i % 5] + EKJ(k) + e.z + (i > 4 ? ` ${Math.floor(i / 5) + 1}` : ''); if (!T.has(t)) return t } };
const ekPut = (G, k, t, id) => { let b = G.books.find(b => b.title == t); if (!b) { const e = ekBy(k), kp = G.bn, rp = G.rep; G.rep = null; b = addBook(G, { title: t, g: 3, author: AUTH[id % AUTH.length], life: 1300, lo: 1300, hi: 1300, lead: 6, ad: 1, mood: e.m, short: true, hue: id % 4, m: G.m }, { price: 1800, print: 2000 }); G.rep = rp; G.bn = kp; b.id = id; b.ek = k } b.st[0].n += EKN; b.wh -= EKN; return b };
/* 月の変わり目。一度取り寄せた種類が少なくなったら、おぎなう。お金が少ない月は、休む */
const ekMon = G => { const y = G.sy; if (!y?.ekr || y.eka === 0) return 0; let n = 0; const h = ekHas(G); for (const k in y.ekr) { if ((h[k] || 0) >= 6 || G.cash.shop < 150000 + ekC) continue; const o = ekFind(G, k), t = o ? o.title : ekName(G, k); if (!o) G.ekn = (G.ekn || 0) + 1; ekPut(G, k, t, o ? o.id : 8e5 + G.ekn); G.cash.shop -= ekC; n++ } return n };
