'use strict';
/* Komponen antarmuka: tombol, kolom, modal, toast, badge, dan pesan galat. */
const B = (text, action, cls = '', icon = '', extra = '') =>
  `<button type="button" class="btn ${cls}" data-action="${e(action)}" ${extra}>${icon ? I(icon) : ''}${text}</button>`;
const badge = (text, cls = '') => `<span class="pill ${cls}">${e(text)}</span>`;
const note = (text, cls = '') =>
  `<div class="note ${cls}">${I(cls === 'amber' ? 'warning' : 'info')}<span>${text}</span></div>`;
function selectField(id, label, options, value, bind = '', optional = false) {
  return `<div class="field"><label for="${e(id)}">${e(label)}${optional ? ' <span class="ml-opt-pill">Opsional</span>' : ''}</label><select id="${e(id)}" ${bind ? `data-bind="${e(bind)}"` : ''}>${options
    .map((o, i) => {
      const v = Array.isArray(o) ? o[0] : o,
        n = Array.isArray(o) ? o[1] : o;
      return `<option value="${e(v)}" ${String(v) === String(value) ? 'selected' : ''}>${e(n)}</option>`;
    })
    .join('')}</select></div>`;
}
function outputRows(rows, short = true) {
  return rows
    .map(
      ([h, p]) =>
        `<div class="component"><h4>${e(h)}</h4><p>${e(p)}</p></div>`,
    )
    .join('');
}
function modal(title, body, footer = '', wide = false, drawer = false) {
  lastFocus = document.activeElement;
  modalDirty = false;
  $('#overlay-root').innerHTML =
    `<div class="overlay ${drawer ? 'drawer-overlay' : ''}" data-overlay="true"><section class="modal ${wide ? (wide === true ? 'wide' : wide) : ''} ${drawer ? 'drawer' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-head"><h2 id="modal-title">${title}</h2><button class="icon-btn" data-action="close-modal" aria-label="Tutup jendela">${I('close')}</button></header><div class="modal-body">${body}</div>${footer ? `<footer class="modal-footer">${footer}</footer>` : ''}</section></div>`;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    const first = drawer
      ? $('#overlay-root .modal-head button')
      : $('#overlay-root input:not([type=file]),#overlay-root textarea,#overlay-root select') ||
        $('#overlay-root button');
    first?.focus({ preventScroll: true });
  });
}
function closeModal(force = false) {
  if (typeof closeCustomSelectModal === 'function') closeCustomSelectModal();
  if (modalDirty && !force) {
    suspendedOverlay = $('#overlay-root').firstElementChild;
    suspendedOverlay?.remove();
    modal(
      'Tutup tanpa menyimpan?',
      '<p>Perubahan dalam jendela ini belum disimpan. Kamu bisa kembali mengedit atau menutupnya.</p>',
      B('Kembali mengedit', 'resume-modal', 'primary') + B('Tutup tanpa menyimpan', 'discard-modal', 'danger'),
    );
    return;
  }
  $('#overlay-root').innerHTML = '';
  document.body.style.overflow = '';
  modalDirty = false;
  modalBusy = false;
  lastFocus?.focus?.();
}
async function processing(
  titleOrStages,
  action,
  subtitle = 'Mohon tunggu sebentar, Alerin sedang menyiapkan hasilnya untukmu.',
  opts = null,
) {
  if (modalBusy) return;
  modalBusy = true;

  if (opts && opts.variant === 'periksa') {
    const steps = opts.steps || [
      { label: 'Membaca Naskah', until: 25 },
      { label: 'Mengoreksi Kesalahan', until: 50 },
      { label: 'Menyusun Temuan', until: 88 },
      { label: 'Menyiapkan Perbaikan', until: 100 },
    ];
    const mainTitle = opts.mainTitle || 'Menyusun Hasil Pemeriksaan dan Perbaikan';
    const checkSvg =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    const circ = 2 * Math.PI * 44;

    modal(
      '',
      `<div class="pk-load-state" id="pk-load-state">
        <div class="pk-load-ring-wrap">
          <svg class="pk-load-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="pkLoadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#38BDF8"/>
                <stop offset="55%" stop-color="#2563EB"/>
                <stop offset="100%" stop-color="#1D4ED8"/>
              </linearGradient>
            </defs>
            <circle class="pk-load-ring-track" cx="50" cy="50" r="44"/>
            <circle class="pk-load-ring-arc" id="pk-load-ring-arc" cx="50" cy="50" r="44" stroke="url(#pkLoadGrad)" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${circ.toFixed(2)}"/>
          </svg>
          <img src="assets/alerin.svg" alt="Alerin" class="pk-load-logo">
          <span class="pk-load-ring-pct" id="pk-load-ring-pct">0%</span>
        </div>
        <h3 class="pk-load-heading">${e(mainTitle)}</h3>
        <div class="pk-load-steps" id="pk-load-steps">
          ${steps
            .map(
              (st, idx) => `
            <div class="pk-load-step is-pending" data-step-idx="${idx}">
              <div class="pk-load-step-track">
                <span class="pk-load-step-node" aria-hidden="true">
                  <span class="pk-load-node-check">${checkSvg}</span>
                  <span class="pk-load-node-spin"></span>
                </span>
              </div>
              <div class="pk-load-step-text">
                <span class="pk-load-step-label">${e(st.label)}</span>
                <span class="pk-load-step-pct" data-step-pct="${idx}"></span>
              </div>
            </div>`,
            )
            .join('')}
        </div>
        <div class="pk-load-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="pk-load-bar-wrap">
          <div class="pk-load-bar-fill" id="pk-load-bar-fill" style="width: 0%"></div>
        </div>
      </div>`,
    );

    const modalEl = document.querySelector('#overlay-root .modal');
    if (modalEl) modalEl.classList.add('process-modal', 'pk-loading-modal');

    const stateEl = document.getElementById('pk-load-state');
    const arcEl = document.getElementById('pk-load-ring-arc');
    const ringPctEl = document.getElementById('pk-load-ring-pct');
    const barWrapEl = document.getElementById('pk-load-bar-wrap');
    const barFillEl = document.getElementById('pk-load-bar-fill');
    const stepEls = [...document.querySelectorAll('#pk-load-steps .pk-load-step')];

    const updateUI = pct => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      const offset = circ * (1 - pct / 100);
      if (arcEl) arcEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
      if (ringPctEl) ringPctEl.textContent = `${clamped}%`;
      if (barFillEl) barFillEl.style.width = `${pct.toFixed(1)}%`;
      if (barWrapEl) barWrapEl.setAttribute('aria-valuenow', String(clamped));

      let activeIdx = steps.findIndex(st => clamped < st.until);
      if (clamped >= 100) activeIdx = steps.length;

      stepEls.forEach((el, idx) => {
        const done = idx < activeIdx;
        const active = idx === activeIdx;
        el.classList.toggle('is-done', done);
        el.classList.toggle('is-active', active);
        el.classList.toggle('is-pending', !done && !active);
        const segState =
          idx < activeIdx - 1 || activeIdx >= steps.length
            ? 'seg-done'
            : idx === activeIdx - 1
              ? 'seg-active'
              : 'seg-pending';
        el.classList.remove('seg-done', 'seg-active', 'seg-pending');
        el.classList.add(segState);

        const prevSegState =
          idx - 1 < activeIdx - 1 || activeIdx >= steps.length
            ? 'prev-done'
            : idx - 1 === activeIdx - 1
              ? 'prev-active'
              : 'prev-pending';
        el.classList.remove('prev-done', 'prev-active', 'prev-pending');
        if (idx > 0) el.classList.add(prevSegState);

        const pctSpan = el.querySelector(`[data-step-pct="${idx}"]`);
        if (pctSpan) pctSpan.textContent = active ? `(${clamped}%)` : '';
      });
    };

    try {
      const totalMs = 4200;
      const start = performance.now();
      await new Promise(resolve => {
        const frame = now => {
          if (!stateEl || !document.body.contains(stateEl)) {
            resolve(false);
            return;
          }
          const t = Math.min(1, (now - start) / totalMs);
          /* Kurva halus agar progres terasa hidup dari awal hingga selesai */
          const eased = t < 0.85 ? t * (1 / 0.85) * 0.88 : 0.88 + ((t - 0.85) / 0.15) * 0.12;
          updateUI(eased * 100);
          if (t < 1) {
            requestAnimationFrame(frame);
          } else {
            updateUI(100);
            resolve(true);
          }
        };
        requestAnimationFrame(frame);
      });
      if (!stateEl || !document.body.contains(stateEl)) {
        return;
      }
      await new Promise(r => setTimeout(r, 240));
      if (!stateEl || !document.body.contains(stateEl)) {
        return;
      }
      await action();
    } catch (error) {
      closeModal(true);
      throw error;
    } finally {
      modalBusy = false;
    }
    return;
  }

  const rawStages = Array.isArray(titleOrStages) && titleOrStages.length
    ? titleOrStages
    : [{ title: titleOrStages, subtitle }];
  const stages = rawStages.map(item =>
    typeof item === 'string'
      ? { title: item, subtitle }
      : { title: item.title || '', subtitle: item.subtitle || subtitle },
  );

  modal(
    '',
    `<div class="process-state">
      <div class="process-logo-ring">
        <span class="process-logo-glow" aria-hidden="true"></span>
        <img src="assets/alerin.svg" alt="Alerin">
      </div>
      <h3 id="process-stage-title">${e(stages[0].title)}</h3>
      <p id="process-stage-subtitle">${e(stages[0].subtitle)}</p>
      <div class="process-progress">
        <div class="process-progress-fill" id="process-progress-fill" style="width: 8%"></div>
      </div>
    </div>`,
  );

  const modalEl = document.querySelector('#overlay-root .modal');
  if (modalEl) modalEl.classList.add('process-modal');

  const stateEl = document.querySelector('#overlay-root .process-state');
  const titleEl = document.getElementById('process-stage-title');
  const subtitleEl = document.getElementById('process-stage-subtitle');
  const fillEl = document.getElementById('process-progress-fill');

  const progressSteps = [16, 26, 38, 50, 62, 74, 85, 94, 100];
  const tickDelay = 470;

  try {
    let lastStageIdx = 0;
    for (let i = 0; i < progressSteps.length; i++) {
      await new Promise(r => setTimeout(r, tickDelay));
      if (!stateEl || !document.body.contains(stateEl)) {
        return;
      }
      if (fillEl) {
        fillEl.style.width = `${progressSteps[i]}%`;
      }
      const nextStageIdx = Math.min(
        stages.length - 1,
        Math.floor(((i + 1) / progressSteps.length) * stages.length),
      );
      if (nextStageIdx !== lastStageIdx && stages[nextStageIdx]) {
        lastStageIdx = nextStageIdx;
        if (titleEl && subtitleEl) {
          titleEl.classList.add('is-swapping');
          subtitleEl.classList.add('is-swapping');
          setTimeout(() => {
            if (!document.body.contains(titleEl)) return;
            titleEl.textContent = stages[nextStageIdx].title;
            subtitleEl.textContent = stages[nextStageIdx].subtitle;
            titleEl.classList.remove('is-swapping');
            subtitleEl.classList.remove('is-swapping');
          }, 140);
        }
      }
    }
    await new Promise(r => setTimeout(r, 260));
    if (!stateEl || !document.body.contains(stateEl)) {
      return;
    }
    await action();
  } catch (error) {
    closeModal(true);
    throw error;
  } finally {
    modalBusy = false;
  }
}
const OUTPUT_MAX = 1500;
function boundedRows(rows) {
  return rows.filter(x => x && x[0]).map(([h, p]) => [String(h), String(p || 'Belum diisi.')]);
}
function rowText(rows) {
  return rows.map(x => x.join('\n')).join('\n');
}
function parseAlerinToast(rawMsg) {
  if (typeof rawMsg === 'object' && rawMsg !== null) {
    return {
      title: rawMsg.title || 'Pemberitahuan',
      description: rawMsg.description
        ? rawMsg.description.endsWith('.') || rawMsg.description.endsWith('!')
          ? rawMsg.description
          : `${rawMsg.description}.`
        : '',
    };
  }
  const raw = String(rawMsg || '').trim();
  const lower = raw.toLowerCase();
  const cleanDesc = raw.endsWith('.') || raw.endsWith('!') ? raw : `${raw}.`;

  if (lower.includes('siap dikerjakan') || lower.includes('arahan'))
    return { title: 'Pemberitahuan', description: cleanDesc };
  if (lower.includes('paket dipilih') || lower.includes('paket'))
    return { title: 'Paket Berhasil Dipilih', description: cleanDesc };
  if (lower.includes('voucher') && lower.includes('berhasil'))
    return { title: 'Voucher Diterapkan', description: cleanDesc };
  if (lower.includes('lapor'))
    return { title: 'Laporan Respon Diterima', description: cleanDesc };
  if (lower.includes('disalin') || lower.includes('salin'))
    return { title: 'Berhasil Disalin', description: cleanDesc };
  if (lower.includes('dihapus') || lower.includes('hapus') || lower.includes('dikosongkan'))
    return { title: 'Berhasil Dihapus', description: cleanDesc };
  if (lower.includes('disimpan') || lower.includes('simpan') || lower.includes('tersimpan'))
    return { title: 'Berhasil Disimpan', description: cleanDesc };
  if (lower.includes('dibuat') || lower.includes('buat'))
    return { title: 'Berhasil Dibuat', description: cleanDesc };
  if (lower.includes('ditambahkan') || lower.includes('tambah'))
    return { title: 'Berhasil Ditambahkan', description: cleanDesc };
  if (lower.includes('tersinkron'))
    return { title: 'Berhasil Disinkronkan', description: cleanDesc };
  if (lower.includes('berhasil'))
    return { title: 'Berhasil', description: cleanDesc };
  if (lower.includes('gagal') || lower.includes('belum') || lower.includes('tidak'))
    return { title: 'Perhatian', description: cleanDesc };
  return { title: 'Pemberitahuan', description: cleanDesc };
}

function toast(msg, type = '', msOrOpts = 4800) {
  clearTimeout(toastTimer);
  const opts = typeof msOrOpts === 'object' && msOrOpts !== null ? msOrOpts : { ms: msOrOpts };
  const ms = typeof opts.ms === 'number' ? opts.ms : 4800;
  const persistent = Boolean(opts.persistent) || ms <= 0;
  const actionLabel = opts.actionLabel ? String(opts.actionLabel) : '';
  const actionCmd = opts.action ? String(opts.action) : '';
  const parsed = parseAlerinToast(msg);
  let title = opts.title || parsed.title;
  const description = parsed.description;
  const isErr = type === 'error';
  const isWarn = type === 'warn' || type === 'warning';
  if (isErr && !opts.title && (title === 'Pemberitahuan' || title === 'Berhasil Dihapus')) {
    title = msg.toLowerCase().includes('gagal menghapus') ? 'Gagal Menghapus' : 'Perhatian';
  }

  const iconSvg = isErr
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12.5"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    : isWarn
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  const iconClass = isErr ? 'error' : isWarn ? 'warn' : '';

  $('#toast-root').innerHTML = `
    <div class="toast ${type}${persistent ? ' is-persistent' : ''}" role="${isErr ? 'alert' : 'status'}" aria-live="${isErr ? 'assertive' : 'polite'}">
      <div class="alerin-toast-main">
        <div class="alerin-toast-icon ${iconClass}">
          ${iconSvg}
        </div>
        <div class="alerin-toast-content">
          <h4 class="alerin-toast-title">${e(title)}</h4>
          ${description ? `<p class="alerin-toast-desc">${e(description)}</p>` : ''}
        </div>
      </div>
      ${
        actionLabel && actionCmd
          ? `<button type="button" class="alerin-toast-retry" data-action="${e(actionCmd)}">${e(actionLabel)}</button>`
          : ''
      }
      <button type="button" class="alerin-toast-close" data-action="close-toast" aria-label="Tutup notifikasi">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
  `;

  if (!persistent) {
    toastTimer = setTimeout(() => {
      const t = $('#toast-root .toast');
      if (t) {
        t.classList.add('toast-out');
        setTimeout(() => {
          if ($('#toast-root .toast.toast-out')) $('#toast-root').innerHTML = '';
        }, 200);
      } else {
        $('#toast-root').innerHTML = '';
      }
    }, ms);
  }
}
function fieldError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return false;
  const wrap = el.closest('.field') || el.parentElement;
  wrap?.classList.add('invalid');
  el.setAttribute('aria-invalid', 'true');
  let m = wrap?.querySelector('.field-error');
  if (!m) {
    m = document.createElement('p');
    m.className = 'field-error';
    m.id = id + '-err';
    (wrap || el).appendChild(m);
  }
  m.textContent = msg;
  el.setAttribute('aria-describedby', m.id);
  return false;
}
function clearErrors(scope = document) {
  scope.querySelectorAll('.field.invalid').forEach(f => f.classList.remove('invalid'));
  scope.querySelectorAll('.field-error').forEach(x => x.remove());
  scope.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
}
function focusFirstError() {
  const el = document.querySelector('.field.invalid input,.field.invalid textarea,.field.invalid select');
  el?.focus({ preventScroll: false });
  el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function checkRequired(id, { min = 0, asal = true, label = '' } = {}) {
  const el = document.getElementById(id);
  if (!el) return true;
  const v = el.value.trim();
  if (!v) return fieldError(id, 'Kolom ini perlu diisi dulu.');
  if (asal && isAsal(v)) return fieldError(id, 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
  if (min && v.length < min)
    return fieldError(id, `Tuliskan minimal ${min} karakter${label ? ' untuk ' + label : ''}.`);
  return true;
}
/* Batas atas kolom tanggal, supaya tahun di pemilih tanggal hanya 4 angka. */
const DATE_MAX = '9999-12-31';
/* Masalah pada nilai tanggal (YYYY-MM-DD). Kosong kalau tanggalnya wajar. */
function dateProblem(v, { future = false } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(new Date(v + 'T12:00:00Z')))
    return 'Tulis tanggal lengkap dengan tahun 4 angka, misalnya 20/12/2026.';
  const year = +v.slice(0, 4),
    now = +isoToday().slice(0, 4);
  if (year < 2000) return 'Tahunnya terlalu lampau. Periksa lagi, ya.';
  if (year > now + 8) return 'Tahunnya terlalu jauh. Periksa lagi, ya.';
  if (future && v < isoToday()) return 'Tanggal ini sudah lewat. Periksa lagi, ya.';
  return '';
}
/* Periksa kolom tanggal: belum lengkap, tahun bukan 4 angka, terlalu jauh, atau (bila diminta) sudah lewat. */
function checkDate(id, { required = false, future = true } = {}) {
  const el = document.getElementById(id);
  if (!el) return true;
  const v = el.value;
  if (!v) {
    if (el.validity?.badInput) return fieldError(id, 'Tanggalnya belum lengkap. Isi tanggal, bulan, dan tahun 4 angka.');
    return required ? fieldError(id, 'Kolom ini perlu diisi dulu.') : true;
  }
  const p = dateProblem(v, { future });
  return p ? fieldError(id, p) : true;
}
const checkFutureDate = (id, opt = {}) => checkDate(id, { ...opt, future: true });
function field(id, label, value, placeholder = '', max = 0, type = 'textarea', bind = '', optional = true) {
  const attrs = `id="${e(id)}" name="${e(id)}" ${optional ? '' : 'data-required="true" aria-required="true"'} ${max ? `maxlength="${max}"` : ''} ${bind ? `data-bind="${e(bind)}"` : ''}`;
  const input =
    type === 'textarea'
      ? `<textarea ${attrs} placeholder="${e(placeholder)}" rows="3">${e(value)}</textarea>`
      : `<input ${attrs} type="${e(type)}" value="${e(value)}" placeholder="${e(placeholder)}">`;
  return `<div class="field"><label for="${e(id)}">${e(label)}${optional ? ' <span class="ml-opt-pill">Opsional</span>' : ' <span class="required-label">Wajib</span>'}</label>${input}${max ? `<div class="field-meta"><span>${optional ? 'Boleh dilengkapi kemudian.' : ''}</span><span data-count="${e(id)}">${String(value || '').length}/${max}</span></div>` : ''}</div>`;
}
/* Label kolom: penanda Wajib/Opsional seperti site GPT. */
const REQ = ' <span class="required-label">Wajib</span>',
  OPT = ' <span class="ml-opt-pill">Opsional</span>';
function pageHead(title, desc, action = '', label = '', ico = 'plus', eyebrow = '', cls = 'primary') {
  return `<div class="page-head"><div class="eyebrow">${eyebrow}</div><div class="between"><div><h1>${title}</h1><p>${desc}</p></div>${action ? B(label, action, cls, ico) : ''}</div></div>`;
}
function pageEmpty(title, desc, action, label, ico = 'document') {
  return `<div class="card empty">${I(ico)}<h3>${title}</h3><p>${desc}</p>${action ? B(label, action, 'primary', 'arrow') : ''}</div>`;
}
function uploadZone(context, label = 'Tambahkan dokumen', formats = '', size = limit().mb) {
  const ok = uploadAllowed(context),
    fm =
      formats ||
      ok
        .filter(x => x !== 'jpeg')
        .map(x => x.toUpperCase())
        .join(', ');
  return `<label class="upload-zone" for="upload-${e(context)}">${I('upload')}<strong>${e(label)}</strong><small>${e(fm)} · maksimal ${size} MB per berkas</small><small>Klik untuk memilih atau letakkan berkas di sini.</small><input class="native-input" id="upload-${e(context)}" type="file" data-file-context="${e(context)}" accept="${ok.map(x => '.' + x).join(',')}" multiple></label>`;
}
function buildUploadProgressCardHtml(opts = {}) {
  const idPrefix = opts.idPrefix || 'ctx-upload';
  const pct = Math.min(100, Math.max(0, Number(opts.pct || 0)));
  const isDone = Boolean(opts.done);
  const title = isDone ? opts.doneTitle || 'Berkas siap digunakan' : opts.loadingTitle || 'Mengunggah berkas…';
  const name = opts.name || 'Berkas';
  const sizeTxt = opts.size
    ? typeof formatPkSize === 'function'
      ? formatPkSize(opts.size)
      : fileSize(opts.size)
    : '';
  const step = opts.step || 'Memproses berkas…';
  return `
    <div id="${e(idPrefix)}-card" class="ml-draft-uploading ml-skip-uploading${isDone ? ' is-complete' : ''}" role="status" aria-live="polite">
      <div class="ml-draft-uploading-top">
        <div class="ml-draft-uploading-icon" aria-hidden="true">
          <svg class="ml-upload-spin-ring" width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#DBEAFE" stroke-width="2.5"></circle>
            <path d="M12 3a9 9 0 0 1 9 9" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round"></path>
          </svg>
          <svg class="ml-upload-done-check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <div class="ml-draft-uploading-meta">
          <span id="${e(idPrefix)}-title" class="ml-draft-uploading-title">${e(title)}</span>
          <span class="ml-draft-uploading-subline">
            <span class="ml-draft-uploading-name">${e(name)}</span>
            ${sizeTxt ? `<span class="ml-draft-uploading-size">&middot; ${e(sizeTxt)}</span>` : ''}
          </span>
        </div>
      </div>
      <div class="ml-draft-progress-track" aria-hidden="true">
        <div id="${e(idPrefix)}-bar" class="ml-draft-progress-bar" style="width:${Math.max(4, pct)}%"></div>
      </div>
      <div class="ml-draft-uploading-foot">
        <span id="${e(idPrefix)}-step" class="ml-draft-uploading-step">${e(step)}</span>
        <span id="${e(idPrefix)}-pct" class="ml-draft-uploading-pct">${pct}%</span>
      </div>
    </div>
  `;
}

function fileList(context) {
  const list = S.files.filter(f => f.context === context);
  const progressHtml =
    typeof getContextUploadProgressWrapHtml === 'function' ? getContextUploadProgressWrapHtml(context) : '';
  if (context === 'periksa' && typeof periksaFileList === 'function') return progressHtml + periksaFileList(list);
  return `${progressHtml}<div class="file-list" data-file-list="${e(context)}">${list.map(f => `<div class="file-row">${I('file')}<div class="file-copy"><strong>${e(f.name)}</strong><small>${fileSize(f.size)} · ${e(localTime(f.time))} · Tersimpan, belum dianalisis</small></div>${B('Buka', 'open-file:' + f.id, 'small')}<button class="icon-btn" data-action="file-del:${f.id}" aria-label="Hapus ${e(f.name)}">${I('close')}</button></div>`).join('')}</div>`;
}

/* ========================================================
   Custom Select Pop-up Picker (Pengganti Dropdown Bawaan OS/HP)
   ======================================================== */
let activeCustomSelectEl = null;
let tempCustomSelectValue = '';

function getSelectTitleText(selectEl) {
  let labelEl = null;
  if (selectEl.id) {
    try {
      labelEl = document.querySelector(`label[for="${CSS.escape(selectEl.id)}"]`);
    } catch {}
  }
  if (!labelEl) {
    labelEl = selectEl.closest('.field, .pz-semester-section, .settings-row')?.querySelector('label, strong, h3');
  }
  if (labelEl) {
    const clone = labelEl.cloneNode(true);
    clone.querySelectorAll('.required-label, .pk-optional-sub-v2, span').forEach(node => {
      const t = (node.textContent || '').trim();
      if (/^(wajib|opsional|ditebak|bisa diganti|·)/i.test(t) || t === '*') node.remove();
    });
    const text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) return text;
  }
  return selectEl.getAttribute('aria-label') || 'Pilih Opsi';
}

function closeCustomSelectModal() {
  const root = $('#custom-select-root');
  if (root) root.innerHTML = '';
  if (activeCustomSelectEl) {
    const el = activeCustomSelectEl;
    activeCustomSelectEl = null;
    if (!$('#overlay-root')?.children.length) {
      document.body.style.overflow = '';
    }
    el.focus?.({ preventScroll: true });
  }
}

function updateCustomSelectSelection(val) {
  tempCustomSelectValue = String(val);
  const root = $('#custom-select-root');
  if (!root) return;
  root.querySelectorAll('.cs-option').forEach(btn => {
    const isSel = btn.getAttribute('data-cs-value') === tempCustomSelectValue;
    btn.classList.toggle('is-selected', isSel);
    btn.setAttribute('aria-checked', isSel ? 'true' : 'false');
    const radio = btn.querySelector('.cs-radio');
    if (radio) {
      radio.innerHTML = isSel
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
        : '';
    }
  });
}

function openCustomSelectModal(selectEl) {
  const root = $('#custom-select-root');
  if (!root || !selectEl || selectEl.disabled) return;
  activeCustomSelectEl = selectEl;
  tempCustomSelectValue = String(selectEl.value ?? '');

  const title = getSelectTitleText(selectEl);
  const renderOption = opt => {
    const val = String(opt.value ?? '');
    const isSel = val === tempCustomSelectValue;
    const isDisabled = !!opt.disabled;
    return `
      <button
        type="button"
        role="radio"
        aria-checked="${isSel ? 'true' : 'false'}"
        data-cs-value="${e(val)}"
        ${isDisabled ? 'disabled' : ''}
        class="cs-option${isSel ? ' is-selected' : ''}${isDisabled ? ' is-disabled' : ''}"
      >
        <span class="cs-option-label">${e(opt.textContent?.trim() || '')}</span>
        <span class="cs-radio" aria-hidden="true">${
          isSel
            ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
            : ''
        }</span>
      </button>
    `;
  };

  const hasGroups = Array.from(selectEl.children).some(c => c.tagName === 'OPTGROUP');
  const rowsHtml = hasGroups
    ? Array.from(selectEl.children)
        .map(child => {
          if (child.tagName === 'OPTGROUP') {
            const groupOpts = Array.from(child.children)
              .filter(c => c.tagName === 'OPTION')
              .map(renderOption)
              .join('');
            return `
              <div class="cs-group">
                ${child.label ? `<div class="cs-group-label">${e(child.label)}</div>` : ''}
                <div class="cs-group-list">${groupOpts}</div>
              </div>
            `;
          }
          if (child.tagName === 'OPTION') return `<div class="cs-group-list">${renderOption(child)}</div>`;
          return '';
        })
        .join('')
    : `<div class="cs-group-list">${Array.from(selectEl.children)
        .filter(c => c.tagName === 'OPTION')
        .map(renderOption)
        .join('')}</div>`;

  root.innerHTML = `
    <div class="cs-overlay" data-cs-overlay="1">
      <div class="cs-dialog" role="dialog" aria-modal="true" aria-labelledby="cs-dialog-title">
        <div class="cs-head">
          <div class="cs-head-text">
            <h2 id="cs-dialog-title" class="cs-title">${e(title)}</h2>
            <p class="cs-subtitle">Sesuaikan pilihan yang ingin kamu gunakan.</p>
          </div>
          <button type="button" class="cs-close-btn" data-cs-close="1" aria-label="Tutup pilihan">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="cs-body" role="radiogroup" aria-label="${e(title)}">
          ${rowsHtml}
        </div>
        <div class="cs-footer">
          <button type="button" class="cs-save-btn" data-cs-save="1">Simpan</button>
        </div>
      </div>
    </div>
  `;

  document.body.style.overflow = 'hidden';

  const bodyEl = root.querySelector('.cs-body');
  const selectedBtn = root.querySelector('.cs-option.is-selected');
  if (selectedBtn && bodyEl) {
    requestAnimationFrame(() => selectedBtn.scrollIntoView({ block: 'nearest' }));
  }
}

function shouldInterceptSelect(target) {
  return (
    target instanceof HTMLSelectElement &&
    !target.disabled &&
    !target.closest('.uji-panel') &&
    target.dataset.nativeSelect !== '1'
  );
}

document.addEventListener(
  'mousedown',
  ev => {
    if (!shouldInterceptSelect(ev.target)) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (activeCustomSelectEl !== ev.target) openCustomSelectModal(ev.target);
  },
  true,
);

document.addEventListener(
  'click',
  ev => {
    const csRoot = $('#custom-select-root');
    if (csRoot && csRoot.contains(ev.target)) {
      ev.stopPropagation();
      if (ev.target.matches('[data-cs-overlay]') || ev.target.closest('[data-cs-close]')) {
        closeCustomSelectModal();
        return;
      }
      const optBtn = ev.target.closest('.cs-option');
      if (optBtn && !optBtn.disabled) {
        updateCustomSelectSelection(optBtn.getAttribute('data-cs-value') ?? '');
        return;
      }
      if (ev.target.closest('[data-cs-save]')) {
        const targetSelect = activeCustomSelectEl;
        const chosenVal = tempCustomSelectValue;
        closeCustomSelectModal();
        if (targetSelect) {
          targetSelect.value = chosenVal;
          targetSelect.dispatchEvent(new Event('input', { bubbles: true }));
          targetSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
      return;
    }

    if (shouldInterceptSelect(ev.target)) {
      ev.preventDefault();
      ev.stopPropagation();
      if (activeCustomSelectEl !== ev.target) openCustomSelectModal(ev.target);
      return;
    }

    const lbl = ev.target.closest('label[for]');
    if (lbl) {
      try {
        const targetSel = document.getElementById(lbl.getAttribute('for'));
        if (shouldInterceptSelect(targetSel)) {
          ev.preventDefault();
          ev.stopPropagation();
          if (activeCustomSelectEl !== targetSel) openCustomSelectModal(targetSel);
        }
      } catch {}
    }
  },
  true,
);

document.addEventListener(
  'keydown',
  ev => {
    if (activeCustomSelectEl) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        closeCustomSelectModal();
      }
      return;
    }
    if (
      shouldInterceptSelect(ev.target) &&
      (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'ArrowDown' || ev.key === 'ArrowUp')
    ) {
      ev.preventDefault();
      ev.stopPropagation();
      openCustomSelectModal(ev.target);
    }
  },
  true,
);
