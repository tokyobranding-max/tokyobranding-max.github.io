/* 採用。ボランティア（無料）、アルバイト（時給・毎日はらう）、正職員（月給・30日ごとにはらう）。店のレベルで開く。
   正職員は G.sy.cw.st = { 人: { r: [受け持つ仕事], d: 入ってからの日数, q: 腕前 } }。1人で2つまで受け持ち、週に2日休む */
const HRL = { vo: 2, pt: 3, st: 5 };
const STFF = {
  hori: { m: 185000, q: 1, t: 'わたしの言葉で、志望動機を書きました。1社目のつもりで、読んでください。', y: '24社に落ちて、「あなたらしさ」がわからなくなっていました。ここで日記を並べてもらった日から、少しずつ、わかってきた気がします。', b: '……ありがとうございます。母に、電話してきていいですか。' },
  arimura: { m: 220000, q: 2, t: '月に1度じゃなくて、毎日、あの看板の下に来たいんです。', y: 'いまの仕事を辞めるのは、こわいです。でも、帰りの電車で泣くのは、もう終わりにしたい。', b: '引っ越し先、もう見てあるんです。……気が早いですよね。' },
  yu: { m: 270000, q: 3, t: '結論から言います。……いえ、やめます。ここで働きたい理由を、ゆっくり話させてください。', y: '給料は下がります。家族には、3回話しました。「お父さん、最近よく笑うね」と言われて、決めました。', b: '長く、急がず、お世話になります。' } };
const hrMx = G => slv(G) >= 8 ? 2 : slv(G) >= HRL.st ? 1 : 0, hrSt = G => cwOf(G)?.st || {};
const hrOn = (G, k) => (lxOf(G).day + k.length * 2) % 7 < 5;
const hrOf = (G, r) => Object.keys(hrSt(G)).find(k => hrSt(G)[k].r.includes(r));
/* 1日ぶん。30日ごとに月給をはらう。はらえないと、辞めてしまう */
function hrDay(G, o) { const T = hrSt(G); for (const k in T) { const t = T[k], H = STFF[k]; t.d++; const l = 30 - t.d % 30; if (l == 5 && G.cash.shop < H.m) o.push({ k: 'stw', n: plN(k), m: H.m }); if (l < 30) continue; if (G.cash.shop < H.m) { delete T[k]; o.push({ k: 'stq', n: plN(k) }); continue } lvPay(G, -H.m); cwOf(G).wg += H.m; if (G.sy.sn) G.sy.sn.rp = Math.min(200, G.sy.sn.rp + 2); const up = t.d % 60 == 0 && t.q < 3; if (up) t.q++; o.push({ k: 'stp', n: plN(k), m: H.m, up }) } }
