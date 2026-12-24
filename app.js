{
const $ = id => document.getElementById(id);
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const show = (id, on) => { $(id).hidden = !on; };
const pref = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const western = s => String(s ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
const clean = s => western(s).replace(/[\u0000-\u001f\u200e\u200f\ufeff]/g, ' ').trim();
const key = s => clean(s).toUpperCase();
const fold = s => clean(s).toLowerCase().replace(/[\u064b-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

let store, items = [], catalog = new Map(), catCount = 0, cur = null, limit = 60, busy = false;
let wh = pref.get('wh') || 'المستودع المركزي';
const mine = () => items.filter(i => i.wh === wh);

/* ---------- messages ---------- */
let msgT;
function say(s, bad, more) {
  const text = t(s) + (more ? t(more) : ''); clearTimeout(msgT); ($('dSet').open ? $('dSet') : document.body).append($('msg')); $('msg').textContent = text; $('msg').className = bad ? 'bad' : ''; show('msg', true);
  msgT = setTimeout(() => show('msg', false), bad ? 9000 : 2600);
}
function fail(what, e) {
  console.error(e);
  const full = ['quota_exceeded', 'quota_or_state'].includes(e?.code) || e?.name === 'QuotaExceededError';
  say(what, true, full ? ' مساحة التخزين ممتلئة. صدّر الملف ثم احذف مواد قديمة.' : ' تأكد من الإنترنت وحاول مرة ثانية.');
}
function ask(title, text, buttons) {
  $('askT').textContent = t(title); $('askP').textContent = text;
  $('askB').replaceChildren(...buttons.map(([s, f, c]) => el('button', { textContent: t(s), className: c || '', onclick: () => { $('dAsk').close(); f && f(); } })));
  $('dAsk').showModal();
}
async function guard(what, f) {
  if (busy) return; busy = true;
  document.querySelectorAll('#stepItem button,#bExport,#mOk').forEach(b => b.disabled = true);
  try { return await f(); } catch (e) { fail(what, e); }
  finally { busy = false; document.querySelectorAll('#stepItem button,#bExport,#mOk').forEach(b => b.disabled = false); }
}

/* ---------- barcode reading ---------- */
const F = ZXing.BarcodeFormat;
const reader = new ZXing.MultiFormatReader();
reader.setHints(new Map([[ZXing.DecodeHintType.TRY_HARDER, true], [ZXing.DecodeHintType.POSSIBLE_FORMATS,
  [F.CODE_128, F.CODE_39, F.CODE_93, F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.ITF, F.CODABAR, F.QR_CODE, F.DATA_MATRIX]]]));
let native;
const nativeReady = (async () => {
  try {
    if (!('BarcodeDetector' in window)) return;
    const f = await BarcodeDetector.getSupportedFormats();
    if (f.includes('code_128')) native = new BarcodeDetector({ formats: f.filter(x => x !== 'unknown') });
  } catch {}
})();
async function decode(canvas) {
  if (native) { try { const r = await native.detect(canvas); if (r[0]) return r[0].rawValue; } catch { native = null; } }
  try {
    return reader.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(canvas)))).getText();
  } catch { return ''; } finally { reader.reset(); }
}
function draw(src, w, h, max, crop = [0, 0, w, h]) {
  const k = Math.min(1, max / Math.max(crop[2], crop[3]));
  const c = el('canvas', { width: Math.max(1, Math.round(crop[2] * k)), height: Math.max(1, Math.round(crop[3] * k)) });
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(src, ...crop, 0, 0, c.width, c.height); return c;
}
// The part of the video that the screen shows (object-fit: cover), so a photo matches the preview.
function seen(v) {
  const w = v.videoWidth, h = v.videoHeight, k = Math.max(v.clientWidth / w, v.clientHeight / h) || 1;
  const cw = Math.min(w, v.clientWidth / k || w), ch = Math.min(h, v.clientHeight / k || h);
  return [(w - cw) / 2, (h - ch) / 2, cw, ch];
}
const loadImage = async file => { const u = URL.createObjectURL(file); try { const i = new Image(); i.src = u; await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } };
const jpeg = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('jpeg')), 'image/jpeg', .8));

/* ---------- live camera ---------- */
let stream = null, scanning = false, noCam = !navigator.mediaDevices?.getUserMedia;
async function camera() {
  if (stream?.active) return true;
  if (noCam) return false;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    $('vid').srcObject = stream; await $('vid').play();
    show('torch', !!stream.getVideoTracks()[0].getCapabilities?.().torch); return true;
  } catch (e) { console.warn(e); stopCam(); noCam = true; return false; }
}
function stopCam() { scanning = false; stream?.getTracks().forEach(t => t.stop()); stream = null; $('vid').srcObject = null; show('torch', false); view(); }
let torchOn = false;
$('torch').onclick = () => { torchOn = !torchOn; stream?.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: torchOn }] }).catch(() => {}); };
document.addEventListener('visibilitychange', () => { if (document.hidden) stopCam(); });

async function scan() {
  if (!await camera()) {
    put('hint', 'الكاميرا المباشرة غير متاحة هنا. استخدم "قراءة الباركود من صورة"، أو افتح الصفحة من متصفح الجوال واسمح بالكاميرا.');
    show('bScan', false); return view();
  }
  if (scanning) return; scanning = true; put('hint', 'خلّ الباركود كامل داخل الإطار البرتقالي.'); view(); await nativeReady;
  const v = $('vid'); let last = '';
  while (scanning && stream) {
    if (v.videoWidth) {
      const w = v.videoWidth, h = v.videoHeight, got = await decode(draw(v, w, h, 1100, seen(v)));
      // Two equal reads in a row, since long 1D codes can misread once.
      if (scanning && got && got === last) { scanning = false; navigator.vibrate?.(80); return openCode(got); }
      last = got || last;
    }
    await new Promise(r => setTimeout(r, 90));
  }
}
$('bScan').onclick = scan;
$('fCode').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    await nativeReady; const i = await loadImage(f), w = i.naturalWidth, h = i.naturalHeight; let got = '';
    for (const m of [1200, 2000, 700]) for (const c of [[0, 0, w, h], [w * .15, h * .25, w * .7, h * .5]]) if (!got) got = await decode(draw(i, w, h, m, c));
    got ? openCode(got) : say('ما قدرت أقرأ الباركود. قرّب الصورة وخلّها واضحة، أو اكتب الكود.', true);
  } catch (x) { console.error(x); say('تعذر فتح الصورة.', true); }
};
$('manual').onsubmit = e => { e.preventDefault(); if (clean($('iCode').value)) openCode($('iCode').value); };

/* ---------- one material ---------- */
async function idOf(code) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(wh + '|' + key(code)));
  return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
}
const find = t => catalog.get(key(t)) || catalog.get(key(t).replace(/^0+/, ''));
async function openCode(text) {
  if (!store) return say('لحظة، القائمة لسه تفتح.');
  let hit = find(text), name = '', code = clean(text), label = code;
  if (!hit) { // A label can carry the code and the name in one symbol.
    const p = String(text).split(/[|;\t\r\n]+/).map(clean).filter(Boolean);
    const dash = code.match(/^(\S+)\s+[-–]\s+(.*\p{L}.*)$/u); // "code - name", as on printed QR stickers
    if (p.length > 1) { code = p[0]; name = p[1]; } else if (dash) [, code, name] = dash;
    if (name) { label = code; hit = find(code); }
  }
  if (hit) [code, name] = hit;
  const id = await idOf(code), old = items.find(i => i.id === id);
  edit(old || { id, wh, code, barcode: label, name, qty: null, photo: '', at: 0 }, !!old, !!hit);
}
function edit(it, old, hit) {
  scanning = false; cur = { ...it }; tab('Scan');
  $('oCode').textContent = it.code; $('iName').value = it.name; $('iQty').value = it.qty ?? '';
  put('known', old ? 'هذه المادة مسجلة من قبل، وأي حفظ يحدّث بياناتها.' : hit ? '' : it.name ? '' : catCount ? 'الكود غير موجود في ملف المواد. اكتب الاسم.' : 'ما فيه ملف مواد بعد. اكتب الاسم، أو أضف ملف أونكس من الإعدادات.');
  put('hint', ''); draft(); view();
  if (it.photo) store.photoURL(it.photo).then(u => { if (cur?.photo === it.photo) { $('shot').src = u; view(); } });
}
const qty = () => { const s = clean($('iQty').value).replace(/٫/g, '.').replace(/[,٬]/g, ''); return s === '' ? null : /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };
function draft() {
  if (cur) { cur.name = clean($('iName').value); const q = qty(); if (!Number.isNaN(q)) cur.qty = q; }
  pref.set('draft', cur && JSON.stringify(cur));
}
$('iName').oninput = $('iQty').oninput = draft;
const bump = d => { $('iQty').value = Math.max(0, (qty() || 0) + d); draft(); };
$('plus').onclick = () => bump(1); $('minus').onclick = () => bump(-1);

let retake = false;
function view() {
  const live = !!stream, hasShot = !!cur?.photo && !retake;
  $('cam').classList.toggle('tall', !!cur); show('stepScan', !cur); show('stepItem', !!cur);
  const now = !cur ? 1 : !hasShot ? 2 : 3;
  for (const n of [1, 2, 3]) { $('s' + n).className = n === now ? 'now' : n < now ? 'ok' : ''; n === now ? $('s' + n).setAttribute('aria-current', 'step') : $('s' + n).removeAttribute('aria-current'); }
  show('vid', live && !hasShot); show('frame', live && !cur); show('shot', hasShot);
  show('idle', !hasShot && !live); put('idleTxt', cur ? 'صوّر المادة' : 'وجّه الكاميرا على باركود المادة');
  show('bScan', !noCam && !scanning); show('bShot', !noCam);
  put('bShot', hasShot ? 'إعادة التصوير' : live ? 'التقط الصورة' : 'افتح الكاميرا للتصوير');
  put('tPhoto', noCam && !hasShot ? 'صوّر المادة' : noCam ? 'إعادة التصوير' : 'أو صوّر بكاميرا الجوال');
  $('lPhoto').className = 'btn ' + (noCam ? 'o big' : 'g');
}
const needCode = () => { say('امسح الباركود أول، أو اكتب الكود، وبعدها تصوّر المادة.'); $('iCode').focus(); };
$('s1').onclick = () => cur ? $('cam').scrollIntoView({ block: 'center' }) : $('iCode').focus();
$('s2').onclick = () => cur ? $('lPhoto').scrollIntoView({ block: 'center' }) : needCode();
$('s3').onclick = () => cur ? $('iQty').focus() : needCode();
async function savePhoto(canvas) {
  const target = cur; draft();
  await guard('ما انحفظت الصورة.', async () => {
    const old = target.photo, ref = await store.addPhoto(await jpeg(canvas));
    const next = { ...target, photo: ref, at: Date.now() };
    try { await store.put(next); } catch (e) { store.dropPhoto(ref); throw e; }
    if (old) store.dropPhoto(old);
    if (cur === target) { cur.photo = ref; cur.at = next.at; retake = false; $('shot').src = await store.photoURL(ref); draft(); view(); }
    say('انحفظت الصورة. اكتب العدد.');
  });
}
$('bShot').onclick = async () => {
  if (cur.photo && !retake) { retake = true; await camera(); return view(); }
  if (!stream) { if (!await camera()) put('hint', 'الكاميرا المباشرة غير متاحة هنا. استخدم الزر التالي.'); return view(); }
  const v = $('vid'); if (v.videoWidth) savePhoto(draw(v, v.videoWidth, v.videoHeight, 900, seen(v)));
};
$('fPhoto').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !cur) return;
  let i; try { i = await loadImage(f); } catch { return say('تعذر فتح الصورة.', true); }
  savePhoto(draw(i, i.naturalWidth, i.naturalHeight, 900));
};
function done() { cur = null; retake = false; $('iCode').value = ''; put('hint', ''); draft(); view(); }
$('stepItem').onsubmit = e => {
  e.preventDefault(); draft();
  if (!cur.name) { $('iName').focus(); return say('اكتب اسم المادة.', true); }
  if (qty() === null || Number.isNaN(qty())) { $('iQty').focus(); return say('اكتب العدد بالأرقام.', true); }
  guard('ما انحفظت المادة.', async () => {
    await store.put({ ...cur, at: Date.now() }); const noPic = !cur.photo;
    done(); say(noPic ? 'انحفظت المادة بدون صورة.' : 'انحفظت المادة.'); if (stream) scan();
  });
};
$('bCancel').onclick = () => { done(); if (stream) scan(); };

/* ---------- list ---------- */
function tab(n) { for (const t of ['Scan', 'List']) { $('p' + t).classList.toggle('off', t !== n); $('tab' + t).classList.toggle('on', t === n); } if (n === 'List' && innerWidth < 900) stopCam(); }
$('tabScan').onclick = () => tab('Scan'); $('tabList').onclick = () => tab('List');
function render() {
  const all = mine().sort((a, b) => b.at - a.at), q = fold($('iFind').value).split(/\s+/).filter(Boolean);
  const hit = all.filter(i => { const s = fold(i.name + ' ' + i.code + ' ' + i.barcode); return q.every(w => s.includes(w)); });
  $('cnt').textContent = all.length; $('whName').textContent = wh; show('bExport', all.length); show('iFind', all.length > 0);
  $('list').replaceChildren(...(hit.length ? hit.slice(0, limit).map(i => {
    let pic = el('i', { textContent: t('بدون صورة') });
    if (i.photo) { pic = el('img', { alt: '', loading: 'lazy' }); store.photoURL(i.photo).then(u => { pic.src = u; }); }
    return el('div', { className: 'wrap' },
      el('button', { className: 'it', onclick: () => { retake = false; edit(i, true); } }, pic,
        el('span', {}, el('b', { textContent: i.name || t('بدون اسم'), dir: 'auto' }), el('span', { className: 'sub', dir: 'ltr', textContent: i.code })),
        el('span', { className: i.qty == null ? 'n no' : 'n', textContent: i.qty ?? t('بدون عدد') })),
      el('button', { className: 'ghost del', textContent: t('حذف'), onclick: () => ask('حذف المادة؟', t('{0}، مع صورتها. ما يمكن استرجاعها.', i.name || i.code), [
        ['حذف', () => store.remove(i).then(() => { if (cur?.id === i.id) done(); }).catch(e => fail('ما انحذفت المادة.', e)), 'o'], ['إلغاء', null, 'g']]) }));
  }) : [el('p', { className: 'empty', textContent: t(all.length ? 'ما فيه مادة بهذا البحث.' : 'ما سجلت مواد بعد. امسح أول باركود وتظهر المادة هنا مع صورتها.') })]));
  show('bMore', hit.length > limit);
  $('whs').replaceChildren(...[...new Set(items.map(i => i.wh))].map(value => el('option', { value })));
}
$('iFind').oninput = () => { limit = 60; render(); }; $('bMore').onclick = () => { limit += 60; render(); };

/* ---------- Excel ---------- */
const libs = {};
const lib = n => libs[n] ||= new Promise((ok, no) => document.head.append(el('script', { src: `vendor/${n}.min.js`, onload: ok, onerror: () => { delete libs[n]; no(new Error(n)); } })));
async function workbook(rows, progress) {
  await lib('exceljs');
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet(t('الجرد'), { views: [{ rightToLeft: getLang() === 'ar', state: 'frozen', ySplit: 1 }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:1' } });
  ws.columns = [['م / No.', 7], ['الكود / Code', 22], ['اسم المادة / Material', 42], ['العدد / Qty', 13], ['الصورة / Photo', 21], ['الباركود / Barcode', 24], ['المستودع / Warehouse', 24], ['التاريخ / Date', 18]].map(([header, width]) => ({ header, width }));
  const mid = { vertical: 'middle', horizontal: 'center', wrapText: true }, line = { style: 'thin', color: { argb: 'FFB9C2D4' } };
  let lost = 0;
  for (const [n, i] of rows.entries()) {
    const d = new Date(i.at), r = ws.addRow([n + 1, i.code, i.name, i.qty, '', i.barcode, i.wh, new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()))]);
    r.height = 96; r.getCell(2).numFmt = r.getCell(6).numFmt = '@'; r.getCell(8).numFmt = 'yyyy-mm-dd hh:mm';
    if (i.photo) try {
      const img = await loadImage(await store.photoBlob(i.photo)), c = draw(img, img.naturalWidth, img.naturalHeight, 480);
      const k = Math.min(140 / c.width, 118 / c.height);
      ws.addImage(wb.addImage({ buffer: await (await jpeg(c)).arrayBuffer(), extension: 'jpeg' }), { tl: { col: 4.04, row: n + 1.04 }, ext: { width: c.width * k, height: c.height * k }, editAs: 'oneCell' });
    } catch (e) { console.error(e); lost++; r.getCell(5).value = t('تعذر تحميل الصورة'); }
    progress(n + 1);
  }
  ws.eachRow((r, n) => r.eachCell({ includeEmpty: true }, c => {
    c.alignment = mid; c.border = { top: line, bottom: line, left: line, right: line };
    if (n === 1) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1746A2' } }; }
  }));
  ws.getRow(1).height = 30; ws.autoFilter = 'A1:H1';
  return { lost, blob: new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) };
}
$('bExport').onclick = () => guard('ما اكتمل ملف Excel.', async () => {
  const rows = mine().sort((a, b) => a.at - b.at);
  try {
    const { blob, lost } = await workbook(rows, n => { put('bExport', 'جاري التجهيز {0} من {1}', n, rows.length); });
    const d = new Date(), p = x => String(x).padStart(2, '0');
    const filename = (t('جرد {0} {1}', wh, `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`) + '.xlsx').replace(/[\\/:*?"<>|]/g, '-');
    const no = rows.filter(i => i.qty == null).length, pics = rows.filter(i => !i.photo).length;
    const file = new File([blob], filename, { type: blob.type });
    const btns = [['حفظ الملف', () => saveFile(blob, filename), 'o']];
    if (!window.claude?.use && navigator.canShare?.({ files: [file] })) btns.push(['مشاركة', () => navigator.share({ files: [file] }).catch(() => {}), '']);
    ask('الملف جاهز', [t('عدد المواد: {0}.', rows.length), no && t('بدون عدد: {0}.', no), pics && t('بدون صورة: {0}.', pics), lost && t('صور تعذر تحميلها: {0}. صدّر مرة ثانية قبل ما تعتمد الملف.', lost)].filter(Boolean).join(' '), [...btns, ['إغلاق', null, 'g']]);
  } finally { put('bExport', 'تصدير Excel مع الصور'); }
});
async function saveFile(blob, filename) {
  if (window.claude?.use) {
    const d = await window.claude.use('downloads').catch(() => null);
    if (!d) return say('الحفظ غير متاح هنا. افتح الصفحة من متصفح الجوال أو الكمبيوتر.', true);
    try { await d.save({ filename, data: blob }); say('انحفظ الملف.'); }
    catch (e) { if (e.code !== 'declined') { console.error(e); say('ما انحفظ الملف. افتح الصفحة من المتصفح وحاول مرة ثانية.', true); } }
    return;
  }
  const a = el('a', { href: URL.createObjectURL(blob), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/* ---------- settings and the Onyx list ---------- */
$('openSet').onclick = () => { $('iWh').value = wh; $('dSet').showModal(); };
$('dSetX').onclick = () => $('dSet').close();
$('dSet').onclose = () => { const w = clean($('iWh').value); if (w && w !== wh) { wh = w; pref.set('wh', wh); if (cur) done(); render(); } };
function useCatalog(rows) {
  catalog = new Map(); catCount = rows.length;
  for (const r of rows) for (const k of [r[2], r[0]]) if (k && !catalog.has(key(k))) catalog.set(key(k), r);
  for (const [k, r] of [...catalog]) { const s = k.replace(/^0+/, ''); if (s && !catalog.has(s)) catalog.set(s, r); }
  put('catInfo', catCount ? 'الملف الحالي فيه {0} مادة. الاسم يظهر تلقائيًا بعد المسح.' : 'أضف الملف مرة واحدة، ويظهر اسم المادة تلقائيًا بعد المسح.', catCount);
}
let sheet = null;
const cell = c => !c || c.v == null ? '' : clean(typeof c.v === 'number' ? (/^0\d+$/.test(c.w || '') ? c.w : String(c.v)) : c.v);
$('fCat').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    await lib('xlsx');
    const wb = XLSX.read(await f.arrayBuffer(), { cellNF: true, cellText: true });
    let best = [];
    for (const n of wb.SheetNames) { const s = wb.Sheets[n]; if (!s['!ref']) continue; const g = XLSX.utils.decode_range(s['!ref']); const rows = [];
      for (let r = g.s.r; r <= g.e.r; r++) { const a = []; for (let c = g.s.c; c <= Math.min(g.e.c, 80); c++) a.push(cell(s[XLSX.utils.encode_cell({ r, c })])); if (a.some(Boolean)) rows.push(a); }
      if (rows.length > best.length) best = rows; }
    const re = { mBar: /باركود|barcode|ean/i, mCode: /كود|رمز|رقم الصنف|رقم الماد|code|item ?(no|num)/i, mName: /اسم|وصف|البيان|name|desc/i };
    const at = best.slice(0, 25).findIndex(r => r.some(x => re.mCode.test(x)) && r.some(x => re.mName.test(x)));
    const h = Math.max(0, at), head = best[h]; if (!head || best.length < 2) return say('الملف فاضي أو شكله غير مفهوم.', true);
    sheet = { rows: best.slice(h + 1), head };
    const used = [], pick = (k, no) => { const i = head.findIndex((x, i) => re[k].test(x) && !(no && no.test(x)) && !used.includes(i)); if (i >= 0) used.push(i); return i; };
    const g = { mBar: pick('mBar'), mCode: pick('mCode', /مخزن|مستودع|مجموعة|وحدة|اسم|warehouse|group|unit/i), mName: pick('mName', /مخزن|مستودع|مجموعة|وحدة|warehouse|group|unit/i) };
    for (const k in g) { $(k).replaceChildren(...(k === 'mBar' ? [el('option', { value: -1, textContent: t('بدون') })] : []), ...head.map((x, i) => el('option', { value: i, textContent: x || t('عمود {0}', i + 1) }))); $(k).value = k === 'mBar' ? g[k] : Math.max(0, g[k]); }
    show('map', true); sample(); $('map').scrollIntoView({ block: 'nearest' });
  } catch (x) { console.error(x); say('تعذر فتح الملف. جرّب تصديره بصيغة xlsx.', true); }
};
const picked = () => { const [c, n, b] = ['mCode', 'mName', 'mBar'].map(k => +$(k).value); return sheet.rows.map(r => [r[c], r[n], b < 0 ? '' : r[b]]).filter(r => r[0] && r[1]); };
function sample() { const r = picked(); put('mEx', r[0] ? '{0} مادة. مثال: {1}' : 'ما فيه مواد بهذا الاختيار. غيّر الأعمدة.', r.length, r[0]?.filter(Boolean).join(' | ')); }
for (const k of ['mCode', 'mName', 'mBar']) $(k).onchange = sample;
$('mOk').onclick = () => guard('ما انحفظ ملف المواد.', async () => {
  const r = picked(); if (!r.length) return; put('mOk', 'جاري الحفظ');
  try { await store.saveCatalog(r); useCatalog(r); sheet = null; show('map', false); } finally { put('mOk', 'اعتماد الملف'); }
});

/* ---------- start ---------- */
if (!window.claude && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
$('langBtn').onclick = () => { applyLang(getLang() === 'en' ? 'ar' : 'en'); render(); };
applyLang(); view(); render(); useCatalog([]); put('mode', 'جاري الفتح'); tab('Scan');
(async () => {
  try { store = await openStore(); } catch (e) { console.error(e); put('mode', ''); return say('التخزين غير متاح في هذا المتصفح، وما راح ينحفظ شيء. جرّب متصفح ثاني أو أطفئ التصفح الخاص.', true); }
  const cloud = store.kind === 'cloud';
  put('mode', cloud ? 'محفوظ في حسابك' : 'محفوظ على هذا الجهاز فقط');
  if (!cloud) navigator.storage?.persist?.().catch(() => {});
  store.watch(a => { items = a; render(); }, () => say('البيانات تأخرت في التحميل. تأكد من الإنترنت.', true), e => { console.error(e); put('mode', 'انقطع الاتصال'); say('انقطع الاتصال بالبيانات. أعد فتح الصفحة قبل ما تكمل.', true); });
  store.loadCatalog().then(useCatalog).catch(e => fail('ما انفتح ملف المواد.', e));
  try { const d = JSON.parse(pref.get('draft')); if (d?.id && d.wh === wh && !cur) edit(d, false, true); } catch {}
  if (cloud) try {
    const l = await openLocalStore(), left = await l.all();
    if (left.length) ask('مواد محفوظة على هذا الجهاز', t('فيه {0} مادة انحفظت هنا وقت ما كان الاتصال غير متاح. ننقلها لقائمتك؟', left.length), [['نقل المواد', async () => {
      try { for (const i of left) {
        const have = items.find(x => x.id === i.id);
        if (!have || have.at < i.at) { const b = i.photo && await l.photoBlob(i.photo); await store.put({ ...i, photo: b ? await store.addPhoto(b) : '' }); if (have?.photo) store.dropPhoto(have.photo); }
        await l.remove(i);
      } say('انتقلت المواد.'); } catch (e) { fail('ما اكتمل النقل، والباقي محفوظ على الجهاز.', e); } }, 'o'], ['لاحقًا', null, 'g']]);
  } catch {}
})();
}
