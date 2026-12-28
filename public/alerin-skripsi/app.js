'use strict';
/* Titik masuk: satu penangan aksi, satu pendengar per jenis peristiwa, lalu tampilan pertama. */
async function runAction(command, button) {
  const [key, ...params] = command.split(':');
  const handler = ACTIONS[key];
  if (!handler) {
    console.warn('Aksi tanpa penangan:', command);
    toast('Aksi belum tersedia pada halaman ini.', 'error');
    return;
  }
  return handler(params.join(':'), button, key, command, params);
}

ACTIONS['open-skripsi-limit'] = () => {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'openSkripsiLimitModal' }, '*');
  }
};

ACTIONS['close-toast'] = () => {
  clearTimeout(toastTimer);
  const t = $('#toast-root .toast');
  if (t) {
    t.classList.add('toast-out');
    setTimeout(() => {
      $('#toast-root').innerHTML = '';
    }, 180);
  } else {
    $('#toast-root').innerHTML = '';
  }
};

document.addEventListener('click', async ev => {
  const mentorLink = ev.target.closest('#mentor-link');
  if (mentorLink) {
    checkMentorLink(ev);
    return;
  }
  const btn = ev.target.closest('[data-action]');
  if (btn) {
    ev.preventDefault();
    if (btn.disabled) return;
    const parentDetails = btn.closest('details[open]');
    if (parentDetails) parentDetails.removeAttribute('open');
    try {
      await runAction(btn.dataset.action, btn);
    } catch (error) {
      console.error('Alerin interaction error', error);
      toast('Aksi belum selesai. Coba ulangi; data tersimpan tetap tersedia.', 'error');
    }
    scheduleTextareaSync();
    return;
  }
  if (ev.target.matches('[data-overlay]') && !modalBusy) closeModal();
  if (menuOpen && !ev.target.closest('.profile-menu,.profile-button')) {
    menuOpen = false;
    $('.profile-menu')?.remove();
    $('.profile-button')?.setAttribute('aria-expanded', 'false');
  }
  const selWrap = ev.target.closest('.mulai-select-wrap');
  $$('.mulai-select-wrap.is-open').forEach(w => {
    if (w !== selWrap) w.classList.remove('is-open');
  });
  if (selWrap) {
    selWrap.classList.toggle('is-open');
  }
  if (ev.target.closest('summary,[role="tab"]')) scheduleTextareaSync();
});

document.addEventListener('focusout', ev => {
  if (ev.target.classList?.contains('mulai-select')) {
    ev.target.closest('.mulai-select-wrap')?.classList.remove('is-open');
  }
});

/* Simpan otomatis sesaat setelah pengguna berhenti mengetik. */
let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (unsaved) persist();
  }, 700);
}

document.addEventListener('input', ev => {
  const el = ev.target;
  const d = el.dataset;
  if (el.tagName === 'TEXTAREA') {
    syncTextareaHeight(el);
  }
  if (d.bind) {
    const [group, k] = d.bind.split('.');
    S[group][k] = el.value;
    unsaved = true;
    if (group === 'draft') S.draftSample = false;
    if (d.bind === 'draft.topic') {
      document.querySelectorAll('.idea-topic-pill').forEach(btn => {
        const val = (btn.dataset.action || '').replace(/^use-topic:/, '');
        const active = val === el.value.trim();
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
  } else if (el.closest('#overlay-root') && el.matches('input,textarea,select') && !d.guide && !d.taskEvidence && el.id !== 'command-search')
    /* Kolom panduan, bukti, dan pencarian tidak memicu peringatan "belum disimpan". */
    modalDirty = true;
  $$(`[data-count="${el.id}"]`).forEach(counter => {
    if (el.maxLength > 0) {
      counter.textContent =
        counter.dataset.format === 'id'
          ? `${el.value.length.toLocaleString('id-ID')}/${el.maxLength.toLocaleString('id-ID')}`
          : `${el.value.length}/${el.maxLength}`;
    }
  });
  if (el.id === 'command-search') {
    const wrap = $('#command-search-wrap');
    if (wrap) wrap.classList.toggle('has-query', Boolean(el.value.trim()));
    const res = $('#command-results');
    if (res) res.innerHTML = searchResults(el.value);
  }
  if (d.dp) onSourceInput(el);
  if (el.id === 'dp-search') {
    S.biblio.query = el.value;
    unsaved = true;
    $('#dp-list').innerHTML = dpListHtml();
  }
  if (d.guide) {
    const [part, f] = d.guide.split(':');
    ensureGuide();
    (S.guide.fields[part] ??= {})[f] = el.value;
    unsaved = true;
  }
  if (d.paFitReason) {
    if (typeof ensureProgresMeta === 'function') {
      const map = ensureProgresMeta();
      map[d.paFitReason] = { ...(map[d.paFitReason] || {}), fitReason: el.value };
      unsaved = true;
    }
    el.classList.remove('is-invalid');
  }
  if (d.taskEvidence) {
    const t = S.tasks.find(x => x.id === d.taskEvidence);
    if (t) {
      t.evidence = el.value;
      unsaved = true;
    }
  }
  if (d.periksa && el.tagName !== 'SELECT') {
    ensurePeriksa()[d.periksa] = el.value;
    unsaved = true;
  }
  if (d.mentor) onMentorInput(el);
  const invalid = el.closest('.field.invalid');
  if (invalid) {
    invalid.classList.remove('invalid');
    invalid.querySelector('.field-error')?.remove();
    el.removeAttribute('aria-invalid');
  }
  if (unsaved) scheduleSave();
});

document.addEventListener('change', async ev => {
  const el = ev.target;
  if (el.classList?.contains('mulai-select')) {
    el.closest('.mulai-select-wrap')?.classList.remove('is-open');
    el.blur();
  }
  const d = el.dataset;
  if (d.bind === 'konteks.susunan') {
    /* Ganti susunan bab: bagian yang sedang dipilih ikut pindah ke nomor bab barunya. */
    const c = ensureKonteks(),
      first = CHAPTERS[+c.chapter - 1]?.[2][0]?.[0];
    c.susunan = SUSUNAN[el.value] ? el.value : 'umum';
    applySusunan();
    if (first) c.chapter = String(PARTS[first].chapter);
    persist();
    refreshSusunanField();
    return;
  }
  if (el.tagName === 'TEXTAREA') {
    syncTextareaHeight(el);
  }
  if (d.bind) {
    const [group, k] = d.bind.split('.');
    S[group][k] = el.value;
    unsaved = true;
  }
  if (d.setting) {
    S.settings[d.setting] = el.type === 'checkbox' ? el.checked : el.value;
    persist();
    render();
    toast('Pengaturan tampilan tersimpan.');
  }
  if (d.paLogoUpload && el.files?.length) {
    const file = el.files[0];
    const targetId = d.paLogoUpload;
    el.value = '';
    if (typeof handleCoverLogoUpload === 'function') {
      await handleCoverLogoUpload(targetId, file);
    }
    return;
  }
  if (d.fileContext && el.files.length) {
    await uploadFiles(el.files, d.fileContext);
    el.value = '';
  }
  if (d.dpNaskah && el.files?.length) {
    const file = el.files[0];
    el.value = '';
    await readNaskah(file);
  }
  if (d.periksa && el.tagName === 'SELECT') {
    const p = ensurePeriksa();
    p[d.periksa] = el.value;
    if (d.periksa === 'chapter') p.part = '';
    persist();
    render();
    return;
  }
  if (d.partSelect) {
    if (el.value === 'topic') ACTIONS['guide-view']('idea');
    else ACTIONS['guide-part'](el.value);
    $('#part-select')?.focus({ preventScroll: true });
    return;
  }
  if (el.id === 'guide-method') {
    const c = ensureKonteks();
    const prevMethod = c.method || S.profile.method || '';
    c.method = el.value;
    S.profile.method = el.value === 'Belum ditentukan' ? '' : el.value;
    if (prevMethod !== el.value && typeof recordRiwayat === 'function') {
      const chapters = typeof CHAPTERS !== 'undefined' ? CHAPTERS : [];
      recordRiwayat({
        category: 'mulai',
        kind: 'method-confirm',
        noDocx: true,
        sources: [],
        layout: 'one-col',
        title: 'Perubahan Metode Penelitian',
        detail: `Metode aktif disesuaikan menjadi ${el.value}`,
        researchTitle: S.activeResearch?.title || S.title || S.draft?.topic || 'Penelitian Skripsi',
        sections: [
          { heading: 'Metode aktif yang ditetapkan', body: el.value },
          {
            heading: 'Penyesuaian struktur bab',
            body: chapters.slice(0, 5).map(ch => `Bab ${ch[0]}: ${ch[1]}`),
          },
        ],
      });
    }
    persist();
    render();
    $('#guide-method')?.focus({ preventScroll: true });
    toast('Metode diperbarui. Subbagian menyesuaikan metode.');
    return;
  }
  if (d.themeToggle) {
    S.settings.theme = el.checked ? 'dark' : 'light';
    persist();
    render();
    toast(el.checked ? 'Mode gelap aktif.' : 'Mode terang aktif.');
    return;
  }
  if (d.uji === 'kondisi') {
    S.profile.kondisi = el.value;
    setHome({ k: el.value, step: 'card', choosing: false });
    synchronizeResearch();
    persist();
    render();
    return;
  }
  const isText = el.tagName === 'TEXTAREA' || el.type === 'text';
  if (isText && !d.nocap && /^\s*[a-z]/.test(el.value)) {
    el.value = el.value.replace(/^(\s*)([a-z])/, (m, space, c) => space + c.toUpperCase());
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

document.addEventListener('dragover', ev => {
  if (ev.target.closest('.upload-zone')) ev.preventDefault();
});

document.addEventListener('drop', async ev => {
  const zone = ev.target.closest('.upload-zone');
  if (!zone) return;
  ev.preventDefault();
  const input = zone.querySelector('[data-file-context]');
  await uploadFiles(ev.dataTransfer.files, input.dataset.fileContext);
});

document.addEventListener('submit', ev => {
  ev.preventDefault();
});

document.addEventListener('keydown', ev => {
  const overlayOpen = $('#overlay-root').children.length > 0;
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault();
    searchModal();
  }
  if (ev.key === 'Escape') {
    if (overlayOpen) {
      if (!modalBusy) closeModal();
    } else if (document.body.classList.contains('sidebar-open')) {
      document.body.classList.remove('sidebar-open');
      $('.mobile-menu')?.focus();
    } else if (chatOpen) {
      chatOpen = false;
      render();
    } else if (menuOpen) {
      menuOpen = false;
      render();
    }
  }
  if (ev.key === 'Enter' && document.activeElement?.id === 'command-search') {
    const firstItem = $('#command-results .sk-search-item');
    if (firstItem) {
      ev.preventDefault();
      firstItem.click();
    }
  }
  if (ev.key === 'Tab' && overlayOpen) {
    const focusable = $$(
      '#overlay-root button,#overlay-root input:not([type=file]),#overlay-root textarea,#overlay-root select,#overlay-root a',
    ).filter(x => !x.disabled && x.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last?.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first?.focus();
    }
  }
});

window.addEventListener('hashchange', () => {
  if (unsaved) persist();
  menuOpen = false;
  document.body.classList.remove('sidebar-open');
  render();
  window.scrollTo({ top: 0 });
  if (pendingTaskFocus && route === 'progres') {
    const id = pendingTaskFocus;
    pendingTaskFocus = null;
    highlightTask(id);
    /* Tombol Kerjakan di Beranda: ruang kerja kartu yang sama langsung dibuka (arahan, bukti, dan status ikut). */
    if (pendingTaskOpen === id) {
      pendingTaskOpen = null;
      taskTab = 'work';
      showTask(id);
    }
  } else $('#main')?.focus({ preventScroll: true });
});

window.addEventListener('beforeunload', () => {
  if (unsaved) persist();
});

let _textareaMirror = null;
function getTextareaMirror() {
  if (_textareaMirror && _textareaMirror.isConnected) return _textareaMirror;
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true');
  d.style.cssText =
    'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;z-index:-1;' +
    'white-space:pre-wrap;overflow-wrap:break-word;word-wrap:break-word;height:auto;min-height:0;max-height:none;';
  document.body.appendChild(d);
  _textareaMirror = d;
  return d;
}

function measurePlaceholderHeight(el, cs, widthPx) {
  const placeholder = typeof el.placeholder === 'string' ? el.placeholder : '';
  if (!placeholder.trim()) return 0;
  const mirror = getTextareaMirror();
  let pcs = null;
  try {
    pcs = getComputedStyle(el, '::placeholder');
  } catch {
    pcs = null;
  }
  const hasPcsFont = pcs && pcs.fontSize && pcs.fontSize !== '0px';
  mirror.style.boxSizing = 'border-box';
  mirror.style.width = widthPx + 'px';
  mirror.style.paddingTop = cs.paddingTop;
  mirror.style.paddingRight = cs.paddingRight;
  mirror.style.paddingBottom = cs.paddingBottom;
  mirror.style.paddingLeft = cs.paddingLeft;
  mirror.style.borderTopWidth = cs.borderTopWidth;
  mirror.style.borderRightWidth = cs.borderRightWidth;
  mirror.style.borderBottomWidth = cs.borderBottomWidth;
  mirror.style.borderLeftWidth = cs.borderLeftWidth;
  mirror.style.borderStyle = 'solid';
  mirror.style.fontFamily = (hasPcsFont && pcs.fontFamily) || cs.fontFamily;
  mirror.style.fontSize = (hasPcsFont && pcs.fontSize) || cs.fontSize;
  mirror.style.fontWeight = (hasPcsFont && pcs.fontWeight) || cs.fontWeight;
  mirror.style.fontStyle = (hasPcsFont && pcs.fontStyle) || cs.fontStyle;
  mirror.style.letterSpacing =
    pcs && pcs.letterSpacing && pcs.letterSpacing !== 'normal' ? pcs.letterSpacing : cs.letterSpacing;
  mirror.style.wordSpacing =
    pcs && pcs.wordSpacing && pcs.wordSpacing !== 'normal' ? pcs.wordSpacing : cs.wordSpacing;
  const phLineHeight = pcs && pcs.lineHeight && pcs.lineHeight !== 'normal' ? pcs.lineHeight : cs.lineHeight;
  mirror.style.lineHeight = phLineHeight;
  mirror.style.wordBreak = cs.wordBreak || 'normal';
  mirror.style.textIndent = cs.textIndent || '0px';
  mirror.textContent = placeholder;

  const rawHeight = Math.ceil(mirror.getBoundingClientRect().height);
  const padBottom = parseFloat(cs.paddingBottom) || 0;
  /* Beri ruang napas bawah yang pas dari akhir teks contoh ke batas bawah kolom agar tidak mepet atau terlalu panjang. */
  const extraSpace = padBottom < 26 ? Math.max(14, Math.round(28 - padBottom)) : 8;
  return rawHeight + extraSpace;
}

function syncTextareaHeight(el) {
  if (!el || el.tagName !== 'TEXTAREA' || !el.isConnected) return;
  const rect = el.getBoundingClientRect();
  if (!rect.width) return;

  const cs = getComputedStyle(el);
  const borderV = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  const padBottom = parseFloat(cs.paddingBottom) || 0;
  const minForPlaceholder = measurePlaceholderHeight(el, cs, rect.width);

  let valueHeight = 0;
  if (el.value && el.value.length > 0) {
    const winY = window.scrollY;
    const modalBody = el.closest('.modal-body');
    const modalScroll = modalBody ? modalBody.scrollTop : 0;
    const prevHeight = el.style.height;
    el.style.minHeight = '0px';
    el.style.height = 'auto';
    valueHeight = Math.ceil(el.scrollHeight + (cs.boxSizing === 'border-box' ? borderV : 0));
    if (padBottom < 20) valueHeight += 6;
    if (prevHeight) el.style.height = prevHeight;
    if (modalBody && modalBody.scrollTop !== modalScroll) modalBody.scrollTop = modalScroll;
    if (window.scrollY !== winY) window.scrollTo({ top: winY, behavior: 'instant' });
  }

  const fallbackMin = el.placeholder && el.placeholder.trim() ? 58 : 76;
  const targetHeight = Math.max(fallbackMin, minForPlaceholder, valueHeight);
  el.style.overflowY = 'hidden';
  el.style.overflowX = 'hidden';
  el.style.minHeight = '0px';
  el.style.height = targetHeight + 'px';
}

let _textareaSyncRaf = 0;
function syncAllTextareas() {
  document.querySelectorAll('textarea').forEach(syncTextareaHeight);
}
function scheduleTextareaSync() {
  if (_textareaSyncRaf) cancelAnimationFrame(_textareaSyncRaf);
  _textareaSyncRaf = requestAnimationFrame(() => {
    _textareaSyncRaf = 0;
    syncAllTextareas();
  });
}

window.addEventListener('resize', () => {
  if (!matchMedia('(max-width:768px)').matches) document.body.classList.remove('sidebar-open');
  scheduleTextareaSync();
});

window.addEventListener('message', ev => {
  if (ev.data === 'alerinCalendarChanged' || ev.data?.type === 'alerinCalendarChanged') {
    if (typeof render === 'function') render();
  }
});

window.addEventListener('storage', evt => {
  if (!evt || evt.key === 'alerin_calendar_events') {
    if (typeof render === 'function') render();
  }
});

const _textareaDomObserver =
  typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => scheduleTextareaSync())
    : null;
if (_textareaDomObserver) {
  ['#app', '#overlay-root'].forEach(sel => {
    const target = document.querySelector(sel);
    if (target) _textareaDomObserver.observe(target, { childList: true, subtree: true });
  });
}
if (typeof ResizeObserver !== 'undefined' && document.body) {
  new ResizeObserver(() => scheduleTextareaSync()).observe(document.body);
}
document.fonts?.ready?.then(scheduleTextareaSync);

S = loadState();
normalizeState();
applySusunan();
synchronizeResearch();
render();
syncAllTextareas();
scheduleTextareaSync();
