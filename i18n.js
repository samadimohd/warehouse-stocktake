// Interface languages. Arabic is the source text; EN maps each Arabic string to English. {0}, {1} are values.
{
const EN = {
  'جرد المستودع بالصور': 'Photo stocktake', 'جرد المستودع': 'Stocktake', 'الإعدادات': 'Settings', 'تسجيل مادة': 'Add item', 'المواد (': 'Items (',
  'الباركود': 'Barcode', 'صورة المادة': 'Photo', 'العدد': 'Quantity', 'الفلاش': 'Flash',
  'مسح الباركود': 'Scan barcode', 'قراءة الباركود من صورة': 'Read barcode from a photo', 'أو اكتب الكود يدويًا': 'Or type the code', 'متابعة': 'Continue',
  'بعد قراءة الباركود أو كتابة الكود، تفتح لك خانة التصوير والعدد.': 'After you scan or type the code, the photo and quantity fields open.',
  'الكود': 'Code', 'اسم المادة': 'Item name', 'العدد الموجود': 'Quantity in stock', 'نقص واحد': 'Decrease by one', 'زيادة واحد': 'Increase by one',
  'حفظ والمادة التالية': 'Save and go to next item', 'رجوع بدون حفظ التعديل': 'Go back without saving changes',
  'تصدير Excel مع الصور': 'Export Excel with photos', 'ابحث بالاسم أو الكود': 'Search by name or code', 'عرض المزيد': 'Show more',
  'اسم المستودع': 'Warehouse name', 'كل مستودع له قائمته وملفه.': 'Each warehouse has its own list and file.', 'ملف المواد من أونكس': 'Materials file from Onyx',
  'اختيار ملف Excel أو CSV': 'Choose an Excel or CSV file', 'عمود الكود': 'Code column', 'عمود الاسم': 'Name column', 'عمود الباركود، إذا كان رقمه غير الكود': 'Barcode column, if it differs from the code',
  'اعتماد الملف': 'Use this file', 'تم': 'Done',
  'التقط الصورة': 'Take photo', 'إعادة التصوير': 'Retake photo', 'افتح الكاميرا للتصوير': 'Open camera to take a photo', 'صوّر المادة': 'Photograph the item', 'أو صوّر بكاميرا الجوال': "Or use the phone's camera app", 'صوّر بكاميرا الجوال': "Use the phone's camera app",
  'وجّه الكاميرا على باركود المادة': "Point the camera at the item's barcode", 'خلّ الباركود كامل داخل الإطار البرتقالي.': 'Keep the whole barcode inside the orange frame.',
  'الكاميرا المباشرة غير متاحة هنا. استخدم "قراءة الباركود من صورة"، أو افتح الصفحة من متصفح الجوال واسمح بالكاميرا.': 'The live camera is not available here. Use "Read barcode from a photo", or open this page in your phone\'s browser and allow the camera.',
  'الكاميرا المباشرة غير متاحة هنا. استخدم الزر التالي.': 'The live camera is not available here. Use the next button.',
  ' مساحة التخزين ممتلئة. صدّر الملف ثم احذف مواد قديمة.': ' Storage is full. Export the file, then delete old items.', ' تأكد من الإنترنت وحاول مرة ثانية.': ' Check your connection and try again.',
  'ما قدرت أقرأ الباركود. قرّب الصورة وخلّها واضحة، أو اكتب الكود.': 'Could not read the barcode. Take a closer, sharper photo, or type the code.', 'تعذر فتح الصورة.': 'Could not open the photo.',
  'لحظة، القائمة لسه تفتح.': 'One moment, the list is still loading.', 'هذه المادة مسجلة من قبل، وأي حفظ يحدّث بياناتها.': 'This item is already recorded. Saving updates it.',
  'الكود غير موجود في ملف المواد. اكتب الاسم.': 'This code is not in the materials file. Type the name.', 'ما فيه ملف مواد بعد. اكتب الاسم، أو أضف ملف أونكس من الإعدادات.': 'No materials file yet. Type the name, or add the Onyx file in Settings.',
  'امسح الباركود أول، أو اكتب الكود، وبعدها تصوّر المادة.': 'Scan the barcode or type the code first, then photograph the item.',
  'ما انحفظت الصورة.': 'The photo was not saved.', 'انحفظت الصورة. اكتب العدد.': 'Photo saved. Enter the quantity.', 'اكتب اسم المادة.': 'Type the item name.', 'اكتب العدد بالأرقام.': 'Enter the quantity as a number.',
  'ما انحفظت المادة.': 'The item was not saved.', 'انحفظت المادة بدون صورة.': 'Item saved without a photo.', 'انحفظت المادة.': 'Item saved.',
  'بدون صورة': 'No photo', 'بدون اسم': 'No name', 'بدون عدد': 'No quantity', 'حذف': 'Delete', 'إلغاء': 'Cancel', 'حذف المادة؟': 'Delete this item?',
  '{0}، مع صورتها. ما يمكن استرجاعها.': '{0} and its photo. This cannot be undone.', 'ما انحذفت المادة.': 'The item was not deleted.',
  'ما فيه مادة بهذا البحث.': 'No items match this search.', 'ما سجلت مواد بعد. امسح أول باركود وتظهر المادة هنا مع صورتها.': 'No items yet. Scan the first barcode and the item appears here with its photo.',
  'الجرد': 'Stocktake', 'تعذر تحميل الصورة': 'Photo could not be loaded', 'ما اكتمل ملف Excel.': 'The Excel file was not completed.', 'جاري التجهيز {0} من {1}': 'Preparing {0} of {1}', 'جرد {0} {1}': 'Stocktake {0} {1}',
  'حفظ الملف': 'Save file', 'مشاركة': 'Share', 'إغلاق': 'Close', 'الملف جاهز': 'File ready', 'عدد المواد: {0}.': 'Items: {0}.', 'بدون عدد: {0}.': 'No quantity: {0}.', 'بدون صورة: {0}.': 'No photo: {0}.',
  'صور تعذر تحميلها: {0}. صدّر مرة ثانية قبل ما تعتمد الملف.': 'Photos that could not be loaded: {0}. Export again before relying on this file.',
  'الحفظ غير متاح هنا. افتح الصفحة من متصفح الجوال أو الكمبيوتر.': 'Saving is not available here. Open this page in a phone or computer browser.', 'انحفظ الملف.': 'File saved.', 'ما انحفظ الملف. افتح الصفحة من المتصفح وحاول مرة ثانية.': 'The file was not saved. Open this page in a browser and try again.',
  'الملف الحالي فيه {0} مادة. الاسم يظهر تلقائيًا بعد المسح.': 'The current file has {0} items. The name appears automatically after a scan.', 'أضف الملف مرة واحدة، ويظهر اسم المادة تلقائيًا بعد المسح.': 'Add the file once, and the item name appears automatically after each scan.',
  'الملف فاضي أو شكله غير مفهوم.': 'The file is empty or its layout was not recognized.', 'بدون': 'None', 'عمود {0}': 'Column {0}', 'تعذر فتح الملف. جرّب تصديره بصيغة xlsx.': 'Could not open the file. Try exporting it as xlsx.',
  '{0} مادة. مثال: {1}': '{0} items. Example: {1}', 'ما فيه مواد بهذا الاختيار. غيّر الأعمدة.': 'No items with these columns. Choose others.', 'ما انحفظ ملف المواد.': 'The materials file was not saved.', 'جاري الحفظ': 'Saving',
  'جاري الفتح': 'Loading', 'التخزين غير متاح في هذا المتصفح، وما راح ينحفظ شيء. جرّب متصفح ثاني أو أطفئ التصفح الخاص.': 'Storage is not available in this browser, so nothing will be saved. Try another browser or turn off private browsing.',
  'محفوظ في حسابك': 'Saved to your account', 'محفوظ على هذا الجهاز فقط': 'Saved on this device only', 'البيانات تأخرت في التحميل. تأكد من الإنترنت.': 'The data is slow to load. Check your connection.',
  'انقطع الاتصال': 'Disconnected', 'انقطع الاتصال بالبيانات. أعد فتح الصفحة قبل ما تكمل.': 'The connection to the data was lost. Reopen the page before you continue.', 'ما انفتح ملف المواد.': 'The materials file did not load.',
  'مواد محفوظة على هذا الجهاز': 'Items saved on this device', 'فيه {0} مادة انحفظت هنا وقت ما كان الاتصال غير متاح. ننقلها لقائمتك؟': '{0} items were saved here while the connection was unavailable. Move them to your list?',
  'نقل المواد': 'Move items', 'لاحقًا': 'Later', 'انتقلت المواد.': 'Items moved.', 'ما اكتمل النقل، والباقي محفوظ على الجهاز.': 'The move did not finish. The rest are still on this device.',
};
let lang = 'ar'; try { if (localStorage.getItem('lang') === 'en') lang = 'en'; } catch {}
const live = new Map(), fixed = [];
window.t = (s, ...v) => {
  if (lang === 'en' && s && !(s in EN)) console.error('No English text for: ' + s);
  return (lang === 'en' && EN[s] || s).replace(/\{(\d)\}/g, (_, i) => v[i]);
};
// Text that the code changes: remembered, so a language switch rewrites it.
window.put = (id, s, ...v) => { live.set(id, [s, v]); document.getElementById(id).textContent = t(s, ...v); };
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) { const n = walk.currentNode, s = n.data.trim(); if (s in EN) fixed.push([x => { n.data = n.data.replace(n.data.trim(), x); }, s]); }
for (const a of ['placeholder', 'aria-label', 'alt']) document.querySelectorAll(`[${a}]`).forEach(e => { const s = e.getAttribute(a); if (s in EN) fixed.push([x => e.setAttribute(a, x), s]); });
window.applyLang = to => {
  if (to) { lang = to; try { localStorage.setItem('lang', to); } catch {} }
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  fixed.forEach(([f, s]) => f(t(s))); live.forEach(([s, v], id) => put(id, s, ...v));
  const b = document.getElementById('langBtn'); b.textContent = lang === 'en' ? 'العربية' : 'English'; b.lang = lang === 'en' ? 'ar' : 'en';
};
window.getLang = () => lang;
}
