// This file follows the shared engine and DEMO in the generated inline module.
const $ = (id) => document.getElementById(id);
const strings = {
  en: {
    title: 'Log redactor',
    subtitle: 'Mask secrets and personal data before sharing a bug report.',
    local: 'Processed locally',
    theme: 'Switch color theme',
    help: 'How it works',
    close: 'Close',
    input: 'Original log',
    output: 'Redacted log',
    sample: 'Sample',
    load: 'Load sample',
    another: 'Next sample',
    upload: 'Open file',
    clear: 'Clear log and custom masks',
    drop: 'Drop one text file here',
    inputHint: 'Paste a log here or drop a text file…',
    outputHint: 'Your redacted log will appear here.',
    download: 'Download redacted text',
    md: 'Copy Markdown',
    mdTip: 'Copy a fenced code block for GitHub',
    copy: 'Copy result',
    copied: 'Redacted text copied',
    mdCopied: 'Markdown copied',
    cleared: 'Log and masks cleared',
    failed: 'Could not copy automatically',
    manual: 'Copy manually',
    manualHelp: 'Select all the text below, then copy it.',
    summary: 'Detected',
    noMatches: 'No known patterns matched',
    empty: 'Waiting for input',
    review: 'Review the result before sharing. Automated checks can miss sensitive data.',
    normalized: 'Removed some invisible formatting. ',
    count: (n) => n + ' masked',
    sizeText: (n, k) => n + (n === 1 ? ' line' : ' lines') + ' · ' + k + ' KiB',
    custom: 'Custom masks',
    mask: 'Mask a word',
    maskSelected: 'Mask selection',
    add: 'Add',
    done: 'Done',
    remove: 'Remove',
    termHint: 'e.g. internal project name',
    termsHint:
      'Hide every exact occurrence, including parts of words. Matching is case-sensitive. Up to 24 entries, 120 characters each. Clear the log to remove all.',
    duplicate: 'This entry is already on the list.',
    noTerm: 'Use a non-empty, single-line value up to 120 characters.',
    term: 'At most 24 entries, up to 120 characters each.',
    hiddenWord: (n) => 'Custom masks (' + n + ')',
    KEY: 'Private key',
    SECRET: 'Secret',
    EMAIL: 'Email',
    USER: 'User path',
    IP: 'IP',
    PHONE: 'Phone',
    COOKIE: 'Cookie',
    CUSTOM: 'Custom',
    size: 'Too large. Use up to 512 KiB of UTF-8 text.',
    lines: 'Use at most 12,000 lines per log.',
    binary: 'Open plain UTF-8 text with no null bytes.',
    read: 'Could not read this file as UTF-8 text.',
    complexity: 'Too many matches to display. Split the log or remove a broad custom mask.',
    inputError: 'Could not process this input. Output is disabled.',
    tooMany: 'Open one file at a time.',
    replace: 'Replace the current log with the sample?',
    replaceFile: 'Replace the current log with this file?',
    guide: [
      [
        '1. Add a log',
        'Paste over the example or open a plain UTF-8 file up to 512 KiB and 12,000 lines. The preview updates automatically. The example uses made-up data.',
      ],
      [
        '2. Check what changed',
        'Colors show common credentials, emails, network addresses, phone numbers and user paths. Identical matches of one type share a label within a log. Select text in the original and choose Mask selection to add an exact custom mask.',
      ],
      [
        '3. Review every line',
        'Names, addresses, unusual formats and encoded secrets can be missed. Labels can reveal patterns. Check the entire result before copying, saving or pasting it elsewhere. Markdown wraps the result in a code block.',
      ],
      [
        'What stays on this device',
        'This page does not upload logs, save history or contact any API. For private work, use the downloaded page offline in a trusted browser. Clipboard sync, extensions, downloads and browser recovery are outside this page’s control. Clear removes the visible log and custom masks.',
      ],
    ],
  },
  ar: {
    title: 'تنقيح سجلات الأخطاء',
    subtitle: 'أخفِ مفاتيح الوصول والبيانات الشخصية على جهازك قبل مشاركة بلاغ الخطأ.',
    local: 'المعالجة على جهازك',
    theme: 'تبديل المظهر',
    help: 'طريقة الاستخدام',
    close: 'إغلاق',
    input: 'السجل الأصلي',
    output: 'السجل المنقّح',
    sample: 'مثال',
    load: 'تحميل المثال',
    another: 'مثال آخر',
    upload: 'فتح ملف',
    clear: 'مسح السجل والكلمات المخصّصة',
    drop: 'أفلت ملفًا نصيًا واحدًا هنا',
    inputHint: 'الصق السجل هنا أو اسحب ملفًا نصيًا…',
    outputHint: 'ستظهر النتيجة المنقّحة هنا.',
    download: 'تنزيل النص المنقّح',
    md: 'نسخ Markdown',
    mdTip: 'نسخ النتيجة بتنسيق مناسب لبلاغ GitHub',
    copy: 'نسخ النتيجة',
    copied: 'تم نسخ النص المنقّح',
    mdCopied: 'تم نسخ النص بتنسيق Markdown',
    cleared: 'تم مسح السجل والكلمات',
    failed: 'تعذّر النسخ التلقائي',
    manual: 'نسخ يدوي',
    manualHelp: 'حدّد النص أدناه بالكامل ثم انسخه.',
    summary: 'البيانات المخفية',
    noMatches: 'لم يُكتشف نمط معروف',
    empty: 'بانتظار السجل',
    review: 'راجع النتيجة قبل مشاركتها. قد يفوت الفحص بعض البيانات الحساسة.',
    normalized: 'أُزيلت بعض علامات التنسيق غير المرئية. ',
    count: (n) => 'تم إخفاء ' + n,
    sizeText: (n, k) => n + ' سطر · ' + k + ' KiB',
    custom: 'إخفاء كلمات مخصّصة',
    mask: 'إخفاء كلمة',
    maskSelected: 'إخفاء التحديد',
    add: 'إضافة',
    done: 'تم',
    remove: 'إزالة',
    termHint: 'مثل اسم مشروع داخلي',
    termsHint:
      'ستُخفى كل مطابقة حرفية حتى داخل الكلمات، مع مراعاة حالة الأحرف. يمكنك إضافة 24 عبارة، بحد أقصى 120 حرفًا للعبارة. يمسح زر الحذف السجل والعبارات معًا.',
    duplicate: 'هذه العبارة موجودة بالفعل.',
    noTerm: 'أدخل عبارة من سطر واحد لا تتجاوز 120 حرفًا.',
    term: 'الحد 24 عبارة، حتى 120 حرفًا لكل عبارة.',
    hiddenWord: (n) => 'كلمات مخصّصة (' + n + ')',
    KEY: 'مفتاح خاص',
    SECRET: 'بيانات دخول',
    EMAIL: 'بريد',
    USER: 'مسار مستخدم',
    IP: 'عنوان IP',
    PHONE: 'هاتف',
    COOKIE: 'ملفات ارتباط',
    CUSTOM: 'مخصّص',
    size: 'حجم النص أكبر من 512 كيلوبايت بترميز UTF-8.',
    lines: 'الحد الأقصى 12 ألف سطر لكل سجل.',
    binary: 'اختر ملفًا نصيًا بترميز UTF-8 لا يتضمن محارف فارغة.',
    read: 'تعذّرت قراءة الملف كنص بترميز UTF-8.',
    complexity: 'عدد المطابقات كبير جدًا. قسّم السجل أو أزل الكلمة التي تتكرّر كثيرًا.',
    inputError: 'تعذّرت المعالجة. تم إيقاف تصدير النتيجة.',
    tooMany: 'اختر ملفًا واحدًا كل مرة.',
    replace: 'تريد استبدال السجل الحالي بالمثال؟',
    replaceFile: 'تريد استبدال السجل الحالي بمحتوى الملف؟',
    guide: [
      [
        '١. أدخل السجل',
        'الصق النص مكان المثال أو افتح ملفًا نصيًا بترميز UTF-8 حتى 512 كيلوبايت و12 ألف سطر. تتحدّث النتيجة تلقائيًا. بيانات المثال وهمية.',
      ],
      [
        '٢. راجع ما تغيّر',
        'تميّز الألوان بيانات الدخول والبريد وعناوين الشبكة وأرقام الهواتف ومسارات المستخدمين. يتكرر الرمز نفسه عند تكرار نفس القيمة من نفس النوع في السجل. لإخفاء اسم إضافي، حدّده في النص الأصلي واضغط على إخفاء التحديد.',
      ],
      [
        '٣. تحقّق من كل سطر',
        'قد تبقى أسماء أو عناوين أو أسرار مشفّرة أو مكتوبة بصيغ غير معتادة. قد تدل الرموز المتكرّرة على علاقات بين البيانات. راجع النتيجة قبل نسخها أو حفظها. خيار Markdown ينسّق النص ككتلة كود لبلاغات GitHub.',
      ],
      [
        'الخصوصية',
        'تعالج الصفحة النص على جهازك دون رفع السجل أو حفظ سجل استخدام. للبيانات الخاصة، افتح النسخة المحمّلة دون اتصال في متصفّح موثوق. مزامنة الحافظة وإضافات المتصفّح والملفات المحمّلة واستعادة الجلسات خارج تحكّم الأداة. زر الحذف يمسح السجل الظاهر والكلمات المخصّصة.',
      ],
    ],
  },
};
let lang =
  location.hash === '#ar' || (location.hash !== '#en' && navigator.language.startsWith('ar'))
    ? 'ar'
    : 'en';
let t = strings[lang];
const input = $('input');
const output = $('output');
const terms = [];
let result = null;
let toastTimeout;
let exampleIndex = 0;
let isExample = true;
let revision = 0;
let pending = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function notify(message) {
  clearTimeout(toastTimeout);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimeout = setTimeout(() => {
    $('toast').hidden = true;
  }, 2400);
}
function errorMessage(code) {
  $('error').textContent = t[code] || t.inputError;
  $('error').hidden = false;
}
function applyLanguage() {
  t = strings[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = 'XeeShield · ' + t.title;
  document.querySelectorAll('[data-t]').forEach((el) => {
    el.textContent = t[el.dataset.t];
  });
  document.querySelectorAll('[data-tip]').forEach((el) => {
    el.title = t[el.dataset.tip];
    el.setAttribute('aria-label', el.title);
  });
  const language = $('lang').querySelector('span');
  language.lang = lang === 'ar' ? 'en' : 'ar';
  language.textContent = lang === 'ar' ? 'English' : 'العربية';
  input.placeholder = t.inputHint;
  $('term').placeholder = t.termHint;
  $('guide').replaceChildren(...t.guide.flatMap(([h, p]) => [element('h3', h), element('p', p)]));
  refresh();
}
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  $('theme')
    .querySelector('use')
    .setAttribute('href', dark ? '#i-sun' : '#i-moon');
}
function maskLabel() {
  const n = input.selectionEnd - input.selectionStart;
  $('maskText').textContent =
    n && n <= MAX_TERM_LENGTH && document.activeElement === input
      ? t.maskSelected
      : terms.length
        ? t.hiddenWord(terms.length)
        : t.mask;
}
function invalidate() {
  result = null;
  for (const id of ['copy', 'markdown', 'download']) $(id).disabled = true;
  $('error').hidden = true;
  $('toast').hidden = true;
  $('manualOutput').value = '';
  $('counts').replaceChildren();
  $('size').textContent = '';
  $('total').hidden = true;
  $('notice').textContent = t.review;
  output.replaceChildren(element('span', t.outputHint, 'empty'));
}
function refresh() {
  cancelAnimationFrame(pending);
  invalidate();
  maskLabel();
  $('sample').hidden = !isExample;
  $('example').querySelector('span').textContent = isExample ? t.another : t.load;
  $('clear').disabled = false;
  if (!input.value) {
    $('counts').textContent = t.empty;
    return;
  }
  try {
    const next = redact(input.value, { terms });
    const frag = document.createDocumentFragment();
    let prev = 0;
    for (const { start, end, kind } of next.marks) {
      frag.append(next.text.slice(prev, start));
      const label = element('mark', next.text.slice(start, end), kind);
      label.dir = 'ltr';
      label.title = t[kind];
      frag.append(label);
      prev = end;
    }
    frag.append(next.text.slice(prev));
    output.replaceChildren(frag);
    $('total').hidden = false;
    $('total').textContent = t.count(next.marks.length);
    $('total').classList.toggle('idle', !next.marks.length);
    $('notice').textContent = (next.normalized ? t.normalized : '') + t.review;
    $('size').textContent = t.sizeText(
      input.value.split('\n').length,
      (encoder.encode(input.value).length / 1024).toFixed(1),
    );
    for (const [kind, count] of Object.entries(next.counts)) {
      const chip = element('span', t[kind], 'chip ' + kind);
      chip.append(element('b', count));
      $('counts').append(chip);
    }
    if (!next.marks.length) $('counts').textContent = t.noMatches;
    result = next;
    for (const id of ['copy', 'markdown', 'download']) $(id).disabled = !next.text;
  } catch (e) {
    invalidate();
    errorMessage(e instanceof RedactionError ? e.code : 'inputError');
  }
}

function setLog(value, demo = false) {
  revision++;
  input.value = value;
  input.scrollTop = output.scrollTop = 0;
  isExample = demo;
  refresh();
}
function clearMasks() {
  terms.length = 0;
  $('terms').replaceChildren();
  $('term').value = '';
}
function showMasks() {
  $('terms').replaceChildren();
  for (const value of terms) {
    const row = element('div', '', 'word');
    const button = element('button', t.remove, 'compact');
    button.onclick = () => {
      terms.splice(terms.indexOf(value), 1);
      $('termError').textContent = '';
      showMasks();
      refresh();
    };
    row.append(element('bdi', value), button);
    $('terms').append(row);
  }
}
function addMask() {
  const term = $('term').value;
  let error = '';
  if (!term.trim() || term.length > MAX_TERM_LENGTH || /[\r\n]/.test(term)) error = t.noTerm;
  else if (terms.length >= MAX_TERMS) error = t.term;
  else if (terms.includes(term)) error = t.duplicate;
  $('termError').textContent = error;
  if (error) return;
  terms.push(term);
  $('term').value = '';
  input.setSelectionRange(0, 0);
  showMasks();
  refresh();
  $('term').focus();
}
$('mask').onclick = () => {
  const selected = input.value.slice(input.selectionStart, input.selectionEnd);
  $('term').value = selected.length <= MAX_TERM_LENGTH && !selected.includes('\n') ? selected : '';
  $('termError').textContent = selected && !$('term').value ? t.noTerm : '';
  showMasks();
  $('customBox').showModal();
  $('term').focus();
};
$('term').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) addMask();
};
$('addTerm').onclick = addMask;
$('customBox').onclose = () => {
  $('terms').replaceChildren();
  $('term').value = '';
};
$('helpBtn').onclick = $('more').onclick = () => $('helpBox').showModal();
$('manualBox').onclose = () => {
  $('manualOutput').value = '';
};
document.querySelectorAll('.close').forEach((el) => {
  el.onclick = () => el.closest('dialog').close();
});
document.querySelectorAll('dialog').forEach((el) => {
  el.onclick = (e) => {
    if (e.target !== el) return;
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      el.close();
  };
});
$('theme').onclick = () => theme(!document.documentElement.classList.contains('dark'));
$('lang').onclick = () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  applyLanguage();
};
$('example').onclick = () => {
  if (!input.value || isExample || confirm(t.replace)) {
    clearMasks();
    exampleIndex = isExample ? 1 - exampleIndex : 0;
    setLog(DEMO[exampleIndex], true);
  }
};
$('clear').onclick = () => {
  clearMasks();
  setLog('');
  input.focus();
  notify(t.cleared);
};
input.onpaste = (e) => {
  if (isExample && e.clipboardData) {
    const value = e.clipboardData.getData('text/plain');
    if (value) {
      e.preventDefault();
      setLog(value);
    }
  }
};
input.oninput = () => {
  revision++;
  isExample = false;
  cancelAnimationFrame(pending);
  invalidate();
  $('sample').hidden = true;
  $('clear').disabled = false;
  pending = requestAnimationFrame(refresh);
};
input.onselect = input.onkeyup = input.onclick = maskLabel;

async function openFile(files) {
  if (!files.length) return;
  if (input.value && !isExample && !confirm(t.replaceFile)) return;
  const version = ++revision;
  // Even an invalid replacement must not leave an older result exportable.
  cancelAnimationFrame(pending);
  isExample = false;
  input.value = '';
  refresh();
  const file = files[0];
  if (files.length !== 1) return errorMessage('tooMany');
  if (file.size > MAX_BYTES) return errorMessage('size');
  try {
    const value = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
    if (revision === version) setLog(value);
  } catch {
    if (revision === version) errorMessage('read');
  }
}
$('upload').onclick = () => $('file').click();
$('file').onchange = () => {
  const files = Array.from($('file').files);
  $('file').value = '';
  openFile(files);
};
document.addEventListener('dragover', (e) => {
  e.preventDefault();
  if (e.dataTransfer.types.includes('Files')) $('sourcePanel').classList.add('dropping');
});
document.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) $('sourcePanel').classList.remove('dropping');
});
document.addEventListener('drop', (e) => {
  e.preventDefault();
  $('sourcePanel').classList.remove('dropping');
  if (!document.querySelector('dialog[open]')) openFile(e.dataTransfer.files);
});

async function copyResult(md) {
  const current = result;
  if (!current) return;
  const value = md ? markdown(current.text) : current.text;
  try {
    await navigator.clipboard.writeText(value);
    if (current === result) notify(md ? t.mdCopied : t.copied);
  } catch {
    if (current !== result) return;
    $('manualOutput').value = value;
    $('manualBox').showModal();
    $('manualOutput').select();
  }
}
$('copy').onclick = () => copyResult(false);
$('markdown').onclick = () => copyResult(true);
$('download').onclick = () => {
  if (!result) return;
  const url = URL.createObjectURL(new Blob([result.text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.download = 'xeeshield-redacted.txt';
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
window.addEventListener('pagehide', () => {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  clearMasks();
  setLog('');
});
theme(matchMedia('(prefers-color-scheme: dark)').matches);
input.disabled = false;
input.value = DEMO[exampleIndex];
applyLanguage();
