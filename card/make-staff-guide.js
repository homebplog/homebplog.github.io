/* Makes card/staff-guide.pdf: 4 small cut-out guides on one letter page, for the person handing out cards.
   Run: node card/make-staff-guide.js   (needs the npm package "playwright") */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const font = fs.readFileSync(path.join(__dirname, "../site/fonts/lexend.woff2")).toString("base64");
const steps = ["Ask: <b>“Do you have a smartphone? Can we try it out?”</b>", "Have them tap the card with <b>their</b> phone. No luck? Scan the back.", "Help them sign up. Do not use your own phone.", "Check their blood pressure. Let <b>them</b> type it in.", "Say: <b>“Show me how you would do this at home.”</b> If they get stuck, do it together again."];
const one = `<article><h1>Giving out a card</h1><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join("")}</ol><p>Not interested? That is OK. Take the card back.</p><small>Demo: made-up information only</small></article>`;
const html = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Staff guide</title><style>@font-face{font-family:Lexend;src:url(data:font/woff2;base64,${font});font-weight:100 900}
@page{size:letter;margin:.4in}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Lexend,sans-serif;color:#32103f;-webkit-print-color-adjust:exact;print-color-adjust:exact;display:grid;grid-template-columns:3.7in 3.7in;gap:.2in .3in}
article{width:3.7in;height:4.9in;border:.03in solid #32103f;overflow:hidden;position:relative}h1{background:#32103f;color:#fff;font-size:17pt;padding:.13in .18in}
ol{list-style:none}li{display:flex;gap:.13in;align-items:center;padding:0 .18in;height:.69in;font-size:11pt;line-height:1.28}li:nth-child(1),li:nth-child(4){background:#ffc93c}li:nth-child(2),li:nth-child(5){background:#ffab91}li:nth-child(3){background:#ead6f2}li:nth-child(5){height:.8in}i{font:700 20pt Lexend;width:.24in;flex:none}
p{font-size:11pt;font-weight:600;padding:.13in .18in 0}small{position:absolute;right:.12in;bottom:.08in;font-size:7pt}</style><body>${one.repeat(4)}</body></html>`;
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(__dirname, "staff-guide.pdf"), preferCSSPageSize: true, printBackground: true }); await b.close(); })();
