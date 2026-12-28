'use strict';
/* Halaman mulai. */
function guideSeed() {
  ensureGuide();
  const f = S.guide.fields,
    d = S.draft || {},
    sp = splitTheoryMethod(d.idea);
  f.background ??= { f0: [d.topic, d.location].filter(Boolean).join(' · '), f1: d.phenomenon || '', f2: '', f3: '' };
  f.design ??= { f0: sp.method ? capitalize(sp.method) : S.profile.method || '', f1: '', f2: '' };
  if (sp.theory) f.theory ??= { f0: '', f1: capitalize(sp.theory), f2: '' };
}
const METODE = ['Kualitatif', 'Kuantitatif', 'Metode campuran', 'Penelitian dan pengembangan (R&D)', 'Belum ditentukan'];
function ensureKonteks() {
  S.konteks ??= { chapter: '', method: '', deadline: '', kendala: '', title: '', topic: '', savedAt: '' };
  if (!SUSUNAN[S.konteks.susunan]) S.konteks.susunan = 'umum';
  return S.konteks;
}
const semesterValid = () => +S.profile.semester >= 1 && +S.profile.semester <= 14;
/* Lencana "Konteks tersimpan" hanya muncul kalau kolom wajib terisi dan sudah disimpan. */
const konteksLengkap = () => semesterValid() && !!ensureKonteks().method && !!S.konteks.savedAt;
function markMulaiProgress(viewName, routeName = 'mulai') {
  ensureGuide();
  S.guide.started = true;
  if (viewName && ['idea', 'guide', 'saran'].includes(viewName)) S.guide.lastView = viewName;
  if (routeName) S.guide.lastRoute = routeName;
  if (S.guide.part) S.guide.lastPart = S.guide.part;
}
function hasMulaiProgress() {
  const hasUserTitle = Boolean((S.title && !S.sample) || S.activeResearch?.title || S.titleChosenAt);
  const hasWork = Boolean(
    S.guide?.started ||
      (S.draftReady && !S.sample) ||
      S.konteks?.savedAt ||
      Object.keys(S.guide?.saved || {}).length > 0 ||
      (S.tasks || []).some(t => t.source === 'mulai') ||
      ['idea', 'guide', 'saran'].includes(S.guide?.lastView) ||
      S.guide?.lastRoute === 'hasil-awal',
  );
  return hasUserTitle || hasWork;
}
function openMulaiLastProgress() {
  ensureGuide();
  mulaiChangingTitle = false;
  if (!hasMulaiProgress()) {
    S.guide.view = 'konteks';
    go('mulai');
    return;
  }
  const hasChosenTitle = Boolean((S.title && !S.sample) || S.activeResearch?.title || S.titleChosenAt);
  if (S.guide.lastRoute === 'hasil-awal' && !hasChosenTitle && !['guide', 'saran'].includes(S.guide.lastView)) {
    go('hasil-awal');
    return;
  }
  const fallbackView = hasChosenTitle ? 'guide' : 'idea';
  S.guide.view = ['idea', 'guide', 'saran'].includes(S.guide.lastView) ? S.guide.lastView : fallbackView;
  if (S.guide.lastPart && PARTS[S.guide.lastPart]) S.guide.part = S.guide.lastPart;
  go('mulai');
}
window.hasMulaiProgress = hasMulaiProgress;
window.openMulaiLastProgress = openMulaiLastProgress;

function mulaiView() {
  ensureGuide();
  let v = S.guide.view;
  if ((!v || v === 'konteks') && !mulaiChangingTitle && hasMulaiProgress()) {
    const hasChosenTitle = Boolean((S.title && !S.sample) || S.activeResearch?.title || S.titleChosenAt);
    v = ['idea', 'guide', 'saran'].includes(S.guide.lastView) ? S.guide.lastView : hasChosenTitle ? 'guide' : 'idea';
    S.guide.view = v;
  }
  if (v === 'konteks' || !v) return 'konteks';
  if (['idea', 'guide', 'saran'].includes(v)) return v;
  return 'konteks';
}
function mulaiPage() {
  const view = mulaiView();
  if (view === 'guide') {
    markMulaiProgress('guide', 'mulai');
    return workspaceView();
  }
  if (view === 'saran') {
    markMulaiProgress('saran', 'mulai');
    return strukturView();
  }
  if (view === 'idea') {
    markMulaiProgress('idea', 'mulai');
    return ideaPageView();
  }
  return konteksView();
}
/* Pemilih bab dan subbagian (tampilan GPT: Peta Skripsi · Panduan Penyusunan).
   Dropdown hanya memuat subbagian bab yang sedang dipilih (QC 17 November). */
function isMulaiChapterCompleted(chNum) {
  const chDef = CHAPTERS[chNum - 1];
  if (!chDef) return false;
  const parts = chDef[2]
    .map(x => x[0])
    .filter(id => partApplies(id) && (chNum !== 1 || id !== 'boundaries'));
  if (!parts.length) return false;
  return parts.every(id => (S.tasks || []).some(t => t.part === id && t.status === 'done'));
}
function hasActiveJudul() {
  const c = ensureKonteks();
  return Boolean(String(S.title || '').trim() || String(c.title || '').trim());
}
function isJudulStepLocked() {
  return hasActiveJudul();
}
function mulaiMinAllowedStep() {
  ensureGuide();
  let minStep = 0;
  if (hasActiveJudul()) minStep = 1;
  const initCh = Number(S.guide.initialChapter || 0);
  if (initCh >= 3) minStep = Math.max(minStep, Math.min(initCh - 1, CHAPTERS.length));
  let completedCh = 0;
  for (let ch = 1; ch <= CHAPTERS.length; ch++) {
    if (isMulaiChapterCompleted(ch)) completedCh = ch;
  }
  if (completedCh >= 2) {
    minStep = Math.max(minStep, Math.min(completedCh, CHAPTERS.length));
  }
  return minStep;
}
function isChapterPopulatedInAlerin(chNum) {
  const chDef = CHAPTERS[chNum - 1];
  if (!chDef) return false;
  return chDef[2].some(
    ([partId]) =>
      Boolean(S.guide?.saved?.[partId]) ||
      (S.tasks || []).some(t => t.part === partId),
  );
}
function getSkipDraftFile(chNum) {
  const files = (S.files || []).filter(
    f =>
      f.context === `skip-draft-${chNum}` ||
      (f.context === 'skip-draft-group' && Array.isArray(f.chapters) && f.chapters.includes(chNum)),
  );
  return files.length ? files[files.length - 1] : null;
}
function formatBabListRoman(chNums) {
  const romans = chNums.map(n => CHAPTERS[n - 1]?.[0] || String(n));
  if (!romans.length) return '';
  if (romans.length === 1) return `Bab ${romans[0]}`;
  if (romans.length === 2) return `Bab ${romans[0]} dan ${romans[1]}`;
  return `Bab ${romans.slice(0, -1).join(', ')}, dan ${romans[romans.length - 1]}`;
}
function formatBabListCompact(chNums) {
  const romans = chNums.map(n => CHAPTERS[n - 1]?.[0] || String(n));
  if (!romans.length) return '';
  if (romans.length === 1) return `Bab ${romans[0]}`;
  if (romans.length === 2) return `Bab ${romans[0]} & ${romans[1]}`;
  return `Bab ${romans.slice(0, -1).join(', ')}, & ${romans[romans.length - 1]}`;
}
function getSkippedChaptersInfo(curChapter) {
  const cur = Number(curChapter || 1);
  if (cur < 3) return { missingAll: [], unfulfilled: [], uploaded: [] };
  const c = ensureKonteks();
  const hasEntryDraft =
    c.entryMode === 'sudah' && (S.files || []).some(f => f.context === 'home-draft');
  const missingAll = [];
  for (let ch = 2; ch < cur; ch++) {
    if (!isChapterPopulatedInAlerin(ch) && !hasEntryDraft) {
      missingAll.push(ch);
    }
  }
  const uploaded = missingAll.filter(ch => Boolean(getSkipDraftFile(ch)));
  const unfulfilled = missingAll.filter(ch => !getSkipDraftFile(ch));
  return { missingAll, unfulfilled, uploaded };
}
function skipGuidanceBodyText(missingAll, curChapter) {
  const curRoman = CHAPTERS[curChapter - 1]?.[0] || String(curChapter);
  const missLabel = formatBabListRoman(missingAll);
  const focusHint =
    curChapter === 3
      ? 'pastikan kamu menyebut teori atau variabel utamamu'
      : curChapter === 4
        ? 'pastikan kamu menyebut metode, variabel, atau teknik analisis datamu'
        : 'pastikan kamu merujuk temuan utama dan tujuan penelitianmu';
  return `${missLabel} belum tersusun di Alerin. Kamu tetap bisa lanjut menyusun Bab ${curRoman} sekarang. Agar tetap selaras, ${focusHint} (atau unggah draf ${missLabel} jika sudah ada).`;
}
function skipGuidanceRestoreBtnHtml(curChapter) {
  const info = getSkippedChaptersInfo(curChapter);
  if (!info.missingAll.length || !info.unfulfilled.length) return '';
  if (!S.guide?.skipDismissed?.[curChapter]) return '';
  return `
    <button
      type="button"
      class="ml-skip-restore-btn"
      data-action="skip-guidance-restore:${curChapter}"
      aria-label="Tampilkan catatan konteks bab sebelumnya"
      title="Tampilkan Catatan Konteks"
    >
      <span aria-hidden="true">!</span>
    </button>
  `;
}
let skipDraftUploading = null;
let skipDraftJustUploaded = false;

function setSkipDraftUploadState(state, justDone = false) {
  const prevActive = Boolean(skipDraftUploading);
  skipDraftUploading = state
    ? {
        chapters: Array.isArray(state.chapters) ? state.chapters : [],
        label: String(state.label || 'Bab'),
        name: String(state.name || 'Draf Konteks'),
        size: Number(state.size || 0),
        pct: Number(state.pct || 0),
        stageIdx: Number(state.stageIdx || 0),
        done: Boolean(state.done),
        step: String(state.step || 'Mengunggah draf konteks…'),
      }
    : null;
  if (justDone) {
    skipDraftJustUploaded = true;
    setTimeout(() => {
      skipDraftJustUploaded = false;
    }, 1200);
  } else if (state) {
    skipDraftJustUploaded = false;
  }

  const card = typeof document !== 'undefined' ? document.getElementById('ml-skip-uploading-card') : null;
  if (state && prevActive && card) {
    const pct = Math.min(100, Math.max(0, skipDraftUploading.pct));
    card.classList.toggle('is-complete', skipDraftUploading.done);
    const bar = document.getElementById('ml-skip-progress-bar');
    const pctEl = document.getElementById('ml-skip-progress-pct');
    const stepEl = document.getElementById('ml-skip-uploading-step');
    const titleEl = document.getElementById('ml-skip-uploading-title');
    if (bar) bar.style.width = `${Math.max(4, pct)}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (stepEl) stepEl.textContent = skipDraftUploading.step;
    if (titleEl) {
      titleEl.textContent = skipDraftUploading.done
        ? `Draf ${skipDraftUploading.label} siap digunakan`
        : `Mengunggah draf ${skipDraftUploading.label}…`;
    }
    card.querySelectorAll('[data-upload-stage]').forEach(el => {
      const idx = +el.dataset.uploadStage;
      el.classList.toggle('is-done', idx < skipDraftUploading.stageIdx || skipDraftUploading.done);
      el.classList.toggle('is-active', idx === skipDraftUploading.stageIdx && !skipDraftUploading.done);
    });
    return;
  }

  if (typeof route !== 'undefined' && route === 'mulai' && typeof render === 'function') {
    render();
  }
}

function skipGuidanceCardHtml(curChapter) {
  const info = getSkippedChaptersInfo(curChapter);
  if (!info.missingAll.length) return '';
  const curRoman = CHAPTERS[curChapter - 1]?.[0] || String(curChapter);

  if (
    skipDraftUploading &&
    (!skipDraftUploading.chapters.length || skipDraftUploading.chapters.some(n => info.missingAll.includes(n)))
  ) {
    const pct = Math.min(100, Math.max(0, Number(skipDraftUploading.pct || 0)));
    const isDone = Boolean(skipDraftUploading.done);
    const sizeTxt = skipDraftUploading.size
      ? typeof formatPkSize === 'function'
        ? formatPkSize(skipDraftUploading.size)
        : fileSize(skipDraftUploading.size)
      : '';
    return `
      <div id="ml-skip-uploading-card" class="ml-draft-uploading ml-skip-uploading${isDone ? ' is-complete' : ''}" role="status" aria-live="polite">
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
            <span id="ml-skip-uploading-title" class="ml-draft-uploading-title">${
              isDone
                ? `Draf ${e(skipDraftUploading.label)} siap digunakan`
                : `Mengunggah draf ${e(skipDraftUploading.label)}…`
            }</span>
            <span class="ml-draft-uploading-subline">
              <span class="ml-draft-uploading-name">${e(skipDraftUploading.name)}</span>
              ${sizeTxt ? `<span class="ml-draft-uploading-size">&middot; ${e(sizeTxt)}</span>` : ''}
            </span>
          </div>
        </div>
        <div class="ml-draft-progress-track" aria-hidden="true">
          <div id="ml-skip-progress-bar" class="ml-draft-progress-bar" style="width:${Math.max(4, pct)}%"></div>
        </div>
        <div class="ml-draft-uploading-foot">
          <span id="ml-skip-uploading-step" class="ml-draft-uploading-step">${e(skipDraftUploading.step || 'Memproses berkas…')}</span>
          <span id="ml-skip-progress-pct" class="ml-draft-uploading-pct">${pct}%</span>
        </div>
      </div>
    `;
  }

  if (!info.unfulfilled.length) {
    const label = formatBabListCompact(info.uploaded);
    const seenIds = new Set();
    const uniqueFiles = [];
    for (const ch of info.uploaded) {
      const f = getSkipDraftFile(ch);
      if (f && !seenIds.has(f.id)) {
        seenIds.add(f.id);
        uniqueFiles.push({ ch, f });
      }
    }
    const rowsHtml = uniqueFiles
      .map(({ ch, f }) => {
        const chLabel =
          f.context === 'skip-draft-group' && Array.isArray(f.chapters)
            ? formatBabListCompact(f.chapters)
            : `Bab ${CHAPTERS[ch - 1]?.[0] || ch}`;
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        const badgeHtml =
          typeof pkFileBadgeSvg === 'function'
            ? pkFileBadgeSvg(ext)
            : `<span class="ml-skip-file-fallback">${I('file')}</span>`;
        const sizeTxt = f.size
          ? typeof formatPkSize === 'function'
            ? formatPkSize(f.size)
            : fileSize(f.size)
          : '';
        const metaParts = [chLabel, ext ? ext.toUpperCase() : '', sizeTxt].filter(Boolean).join(' • ');
        return `
          <div class="ml-skip-file-row">
            <div class="ml-skip-file-left">
              <div class="ml-skip-file-ico" aria-hidden="true">${badgeHtml}</div>
              <div class="ml-skip-file-meta">
                <strong class="ml-skip-file-name">${e(f.name)}</strong>
                <span class="ml-skip-file-sub">${e(metaParts)}</span>
              </div>
            </div>
            <button type="button" class="ml-skip-file-del" data-action="skip-draft-remove:${e(f.id)}" aria-label="Hapus draf ${e(chLabel)}" title="Hapus file">
              ${I('trash')}
            </button>
          </div>
        `;
      })
      .join('');
    return `
      <div class="ml-skip-strip${skipDraftJustUploaded ? ' is-entering' : ''}" role="status" aria-live="polite">
        <div class="ml-skip-strip-head">
          <div class="ml-skip-strip-head-left">
            <span class="ml-skip-strip-ico" aria-hidden="true">${I('check')}</span>
            <div class="ml-skip-strip-copy">
              <strong class="ml-skip-strip-title">${e(label)} tersimpan sebagai konteks</strong>
              <p class="ml-skip-strip-text">Terbaca sebagai acuan penyusunan Bab ${e(curRoman)}.</p>
            </div>
          </div>
          <span class="ml-skip-strip-badge">Terunggah</span>
        </div>
        <div class="ml-skip-strip-files">${rowsHtml}</div>
      </div>
    `;
  }

  if (S.guide?.skipDismissed?.[curChapter]) return '';

  const titleLabel = formatBabListCompact(info.unfulfilled);
  const bodyText = skipGuidanceBodyText(info.unfulfilled, curChapter);
  const uploadChaptersArg = info.unfulfilled.join(',');

  return `
    <div class="ml-skip-card" role="region" aria-label="Catatan Konteks ${e(titleLabel)}">
      <div class="ml-skip-head">
        <div class="ml-skip-head-left">
          <span class="ml-skip-ico" aria-hidden="true">${I('info')}</span>
          <span class="ml-skip-title">Catatan Konteks ${e(titleLabel)}</span>
        </div>
        <button type="button" class="ml-skip-close" data-action="skip-guidance-dismiss:${curChapter}" aria-label="Tutup catatan konteks" title="Tutup">
          ${I('close')}
        </button>
      </div>
      <div class="ml-skip-body">
        <p class="ml-skip-desc">${e(bodyText)}</p>
        <div class="ml-skip-actions">
          <label class="ml-skip-upload-btn" for="ml-skip-upload-${curChapter}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Unggah Draf ${e(titleLabel)}</span>
            <input id="ml-skip-upload-${curChapter}" class="native-input" type="file" data-skip-draft-ch="${e(uploadChaptersArg)}" accept=".pdf,.docx">
          </label>
        </div>
      </div>
    </div>
  `;
}
async function handleSkipDraftUpload(chSpec, file) {
  if (!file) return;
  const chNums = String(chSpec || '')
    .split(',')
    .map(n => +n)
    .filter(n => n >= 1 && n <= CHAPTERS.length);
  if (!chNums.length) return;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const maxMb = typeof limit === 'function' ? limit().docMb : 30;
  const planLabel = typeof limit === 'function' ? limit().plan : 'Plus';
  document.querySelectorAll('.field-error[data-upload-err="skip-draft"]').forEach(el => el.remove());
  document.querySelectorAll('.ml-skip-upload-btn.invalid').forEach(el => el.classList.remove('invalid'));
  if (!['pdf', 'docx'].includes(ext) || !file.size) {
    toast({ title: 'Tidak Dapat Diproses', description: 'File tidak sesuai dengan format yang seharusnya.' }, 'error', 6000);
    return;
  }
  if (file.size > maxMb * 1048576) {
    const msg = `Ukuran file "${file.name}" (${fileSize(file.size)}) melebihi batas maksimal ${maxMb} MB untuk paket ${planLabel}.`;
    const btn = document.getElementById(`ml-skip-upload-${chNums[0]}`)?.closest('.ml-skip-upload-btn') || document.querySelector('.ml-skip-upload-btn');
    if (btn) btn.classList.add('invalid');
    const actWrap = btn?.closest('.ml-skip-actions') || document.querySelector('.ml-skip-actions');
    if (actWrap) {
      actWrap.insertAdjacentHTML('afterend', `<p class="field-error upload-limit-error" role="alert" data-upload-err="skip-draft">${e(msg)}</p>`);
    }
    if (typeof showUploadLimitModal === 'function') {
      showUploadLimitModal({ title: 'Ukuran File Melebihi Batas', message: msg, context: 'skip-draft' });
    } else {
      toast({ title: 'Tidak Dapat Diproses', description: msg }, 'error', 6000);
    }
    return;
  }
  const label = formatBabListCompact(chNums);
  try {
    setSkipDraftUploadState({
      chapters: chNums,
      label,
      name: file.name,
      size: file.size,
      pct: 18,
      stageIdx: 0,
      step: 'Memeriksa format berkas…',
    });
    await new Promise(r => setTimeout(r, 480));
    const bytes = await file.arrayBuffer();
    if (typeof verifyFileSignature === 'function' && !verifyFileSignature(bytes, ext)) {
      setSkipDraftUploadState(null, false);
      toast({ title: 'Tidak Dapat Diproses', description: 'File tidak sesuai dengan format yang seharusnya.' }, 'error', 6000);
      return;
    }
    setSkipDraftUploadState({
      chapters: chNums,
      label,
      name: file.name,
      size: file.size,
      pct: 48,
      stageIdx: 0,
      step: 'Membaca isi draf untuk konteks…',
    });
    const tReadStart = Date.now();
    let extracted = typeof extractDocument === 'function' ? await extractDocument(file, { maxPages: 8 }) : { text: '' };
    let len = String(extracted?.text || '').replace(/\s/g, '').length;
    if (ext === 'pdf' && len < 30 && (extracted?.pages || 0) > 8 && typeof extractDocument === 'function') {
      extracted = await extractDocument(file, { maxPages: 24 });
      len = String(extracted?.text || '').replace(/\s/g, '').length;
    }
    if (len < (ext === 'pdf' ? 20 : 12)) {
      setSkipDraftUploadState(null, false);
      toast({ title: 'Tidak Dapat Diproses', description: 'File tidak sesuai dengan format yang seharusnya.' }, 'error', 6000);
      return;
    }
    if (typeof isRelevantAcademicText === 'function' && !isRelevantAcademicText(extracted.text, file.name)) {
      setSkipDraftUploadState(null, false);
      toast({ title: 'Tidak Dapat Diproses', description: 'File tidak sesuai dengan format yang seharusnya.' }, 'error', 6000);
      return;
    }
    const elapsedRead = Date.now() - tReadStart;
    if (elapsedRead < 560) await new Promise(r => setTimeout(r, 560 - elapsedRead));
    setSkipDraftUploadState({
      chapters: chNums,
      label,
      name: file.name,
      size: file.size,
      pct: 78,
      stageIdx: 1,
      step: 'Menyimpan konteks ke Alerin…',
    });
    const isSingle = chNums.length === 1;
    const ctxKey = isSingle ? `skip-draft-${chNums[0]}` : 'skip-draft-group';
    const oldFiles = (S.files || []).filter(
      f =>
        f.context === 'skip-draft-group' ||
        chNums.some(n => f.context === `skip-draft-${n}`),
    );
    S.files = (S.files || []).filter(
      f =>
        f.context !== 'skip-draft-group' &&
        !chNums.some(n => f.context === `skip-draft-${n}`),
    );
    for (const old of oldFiles) {
      try {
        fileStore('delete', old.id).catch(() => {});
      } catch {}
    }
    const meta = {
      id: uid(),
      context: ctxKey,
      ...(isSingle ? {} : { chapters: chNums }),
      name: file.name,
      size: file.size,
      type: file.type,
      time: new Date().toISOString(),
    };
    await fileStore('put', meta.id, file);
    S.files.push(meta);
    await new Promise(r => setTimeout(r, 600));
    setSkipDraftUploadState({
      chapters: chNums,
      label,
      name: file.name,
      size: file.size,
      pct: 100,
      stageIdx: 2,
      done: true,
      step: 'Konteks siap digunakan',
    });
    await new Promise(r => setTimeout(r, 700));
    persist();
    setSkipDraftUploadState(null, true);
    toast(`Draf ${label} tersimpan sebagai konteks.`);
  } catch {
    setSkipDraftUploadState(null, false);
    toast({ title: 'Tidak Dapat Diproses', description: 'File tidak sesuai dengan format yang seharusnya.' }, 'error', 6000);
  }
}
function chapterNav(view) {
  ensureGuide();
  const id = S.guide.part,
    p = PARTS[id],
    cur = view === 'guide' && p ? CHAPTERS[p.chapter - 1] : null,
    minStep = mulaiMinAllowedStep(),
    isJudulLocked = isJudulStepLocked();
  const select = cur
    ? `<label for="part-select">Subbagian Bab ${cur[0]} · ${e(cur[1])}</label><select id="part-select" data-part-select="1">${cur[2]
        .filter(x => partApplies(x[0]))
        .map(x => {
          const st = partStatus(x[0]);
          return `<option value="${x[0]}" ${x[0] === id ? 'selected' : ''}>${e(PARTS[x[0]].name)}${st[0] ? ' · ' + st[1] : ''}</option>`;
        })
        .join('')}</select>`
    : `<p class="small muted v4-map-hint">Pilih bab untuk melihat subbagiannya.</p>`;
  const judulBtn = isJudulLocked
    ? '<button type="button" class="btn soft" disabled aria-disabled="true" title="Judul penelitian tidak dapat dipilih karena kamu sudah memiliki judul penelitian aktif">Penyusunan Judul Penelitian</button>'
    : B('Penyusunan Judul Penelitian', 'guide-view:idea', view === 'idea' ? 'primary' : 'soft');
  return `<section class="card v4-map-picker"><span class="eyebrow">TIMELINE SKRIPSI · PANDUAN PENYUSUNAN</span><div class="v4-chapters">${judulBtn}${CHAPTERS.map((c, ci) => {
    const chNum = ci + 1;
    if (chNum < minStep) {
      return `<button type="button" class="btn soft" disabled aria-disabled="true" title="Bab ${e(c[0])} tidak dapat dipilih setelah menyelesaikan bab berikutnya">Bab ${e(c[0])}</button>`;
    }
    return B('Bab ' + c[0], 'guide-bab:' + chNum, view === 'guide' && p?.chapter === chNum ? 'primary' : 'soft', '', `title="${e(c[1])}"`);
  }).join('')}</div>${select}</section>`;
}
/* Susunan bab kampus di Konteks Skripsi: aturan dan pratinjau babnya. */
let openSusunanKey = '';
let mulaiMode = 'belum';
let mulaiTitleErr = false;
let mulaiChangingTitle = false;
let mulaiSession5Bab = false;
window.resetMulaiPending5Bab = () => {
  mulaiSession5Bab = false;
  if (S?.konteks && !S.konteks.savedAt) {
    delete S.konteks.useDefault5Bab;
  }
};
let mulaiDraftUploading = null;
let mulaiDraftJustUploaded = false;

window.setMulaiDraftUploadState = (state, justDone = false) => {
  const prevActive = Boolean(mulaiDraftUploading);
  mulaiDraftUploading = state
    ? {
        name: state.name || 'Draf Skripsi',
        size: Number(state.size || 0),
        pct: Number(state.pct || 0),
        stageIdx: Number(state.stageIdx || 0),
        done: Boolean(state.done),
        step: state.step || 'Mengunggah draf skripsi…',
      }
    : null;
  if (justDone) {
    mulaiDraftJustUploaded = true;
    setTimeout(() => {
      mulaiDraftJustUploaded = false;
    }, 1200);
  } else if (state) {
    mulaiDraftJustUploaded = false;
  }

  /* Update in-place saat kartu loading sudah terpasang agar animasi bar berjalan mulus (60fps). */
  const card = typeof document !== 'undefined' ? document.getElementById('ml-draft-uploading-card') : null;
  if (state && prevActive && card) {
    const pct = Math.min(100, Math.max(0, mulaiDraftUploading.pct));
    card.classList.toggle('is-complete', mulaiDraftUploading.done);
    const bar = document.getElementById('ml-draft-uploading-bar');
    const pctEl = document.getElementById('ml-draft-uploading-pct');
    const stepEl = document.getElementById('ml-draft-uploading-step');
    const titleEl = document.getElementById('ml-draft-uploading-title');
    if (bar) bar.style.width = `${Math.max(4, pct)}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (stepEl) stepEl.textContent = mulaiDraftUploading.step;
    if (titleEl) titleEl.textContent = mulaiDraftUploading.done ? 'Draf siap digunakan' : 'Mengunggah draf skripsi…';
    return;
  }

  if (typeof route !== 'undefined' && route === 'mulai' && typeof render === 'function') {
    render();
  }
};
const SUSUNAN_NOTE = {
  umum: 'Bawaan. Hasil dan Pembahasan dalam satu bab.',
  hasil6: 'Hasil Penelitian dan Pembahasan menjadi dua bab.',
  konsep6: 'Kerangka Berpikir dan Hipotesis menjadi bab sendiri.',
};
const SUSUNAN_LABELS = {
  umum: { badge: '5 Bab', title: 'Umum' },
  hasil6: { badge: '6 Bab', title: 'Hasil dan Pembahasan terpisah' },
  konsep6: { badge: '6 Bab', title: 'Kerangka Konseptual terpisah' },
};
function susunanChapters(k) {
  const sus = SUSUNAN[k] || SUSUNAN.umum;
  const noHyp = typeof S !== 'undefined' && methodKind() === 'kualitatif';
  return sus.bab.map(([name], i) => [
    ROMAWI[i],
    name === 'Kerangka Konseptual dan Hipotesis' && noHyp ? 'Kerangka Konseptual' : name,
  ]);
}
function susunanListHtml(k) {
  return `
    <ul class="mulai-pedoman-list">
      ${susunanChapters(k)
        .map(
          ([rom, name]) => `
            <li class="mulai-pedoman-list-item">
              <span class="mulai-pedoman-list-dot" aria-hidden="true"></span>
              <span class="mulai-pedoman-list-text"><strong>Bab ${rom}</strong> · ${e(name)}</span>
            </li>
          `,
        )
        .join('')}
    </ul>
  `;
}
function chapterOptions(val) {
  return `<option value="">Masih mencari ide</option>${CHAPTERS.map((ch, i) => `<option value="${i + 1}" ${String(val) === String(i + 1) ? 'selected' : ''}>Bab ${ch[0]} · ${e(ch[1])}</option>`).join('')}`;
}
function refreshSusunanField() {
  const cur = susunanId();
  const sel = $('#ctx-chapter');
  if (sel) sel.innerHTML = chapterOptions(ensureKonteks().chapter);
  $$('.mulai-pedoman-item').forEach(item => {
    const k = item.dataset.susunanItem || '';
    const isSel = k === cur;
    const isOpen = k === openSusunanKey;
    item.classList.toggle('selected', isSel);
    item.classList.toggle('expanded', isOpen);
    const btn = item.querySelector('.mulai-pedoman-card');
    if (btn) {
      btn.classList.toggle('selected', isSel);
      btn.setAttribute('aria-pressed', String(isSel));
      btn.setAttribute('aria-expanded', String(isOpen));
    }
    const dd = item.querySelector('.mulai-pedoman-dropdown');
    if (dd) {
      dd.hidden = !isOpen;
      if (isOpen) dd.innerHTML = susunanListHtml(k);
    }
  });
  const subDesk = $('.mulai-page-head .mulai-sub-desktop') || $('#main .page-head p');
  if (subDesk) subDesk.textContent = 'Panduan pengerjaan dari Bab I hingga selesai.';
}
function mulaiPedomanBannerHtml() {
  const pedomanFiles = (S.files || []).filter(f => f.context === 'pedoman');
  const activePedoman = pedomanFiles.at(-1) || null;
  return `
    <!-- Kartu Pedoman Skripsi -->
    <section id="ml-pedoman-banner" class="ml-pedoman-banner${activePedoman ? ' is-uploaded' : ''}">
      <div class="ml-pedoman-main">
        <div class="ml-pedoman-head-row">
          <div class="ml-ico-box is-blue ml-pedoman-ico" aria-hidden="true">${I('shield')}</div>
          <div class="ml-title-row">
            <h2>Pedoman Skripsi</h2>
            ${activePedoman ? '' : '<span class="ml-opt-pill">Belum diunggah</span>'}
          </div>
        </div>
        ${
          activePedoman
            ? `<div class="ml-pedoman-file-pill" title="${e(activePedoman.name)}">
                ${I('file')}
                <span class="ml-pedoman-file-name">${e(activePedoman.name)}</span>
                <span class="ml-pedoman-file-dot" aria-hidden="true">•</span>
                <span class="ml-pedoman-file-size">${e(fileSize(activePedoman.size))}</span>
              </div>`
            : '<p class="ml-pedoman-desc">Gunakan pedoman terbaru dari program studimu sebagai acuan penyusunan skripsi.</p>'
        }
      </div>
      <div class="ml-pedoman-ctrl">
        <button type="button" class="ml-pedoman-nav-btn" data-action="nav:pedoman">
          <span>${activePedoman ? 'Lihat pedoman' : 'Unggah pedoman'}</span>
          ${I('arrow')}
        </button>
      </div>
    </section>
  `;
}

function konteksView() {
  const c = ensureKonteks();
  const curTitle = c.title || '';
  const prodiVal = typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major || 'Manajemen';
  const majorTopics = topicPresetsForMajor(prodiVal);
  const topicPlaceholder = majorTopics[0]?.topic || 'Strategi pemasaran digital UMKM';
  const topicVal = c.topic || '';
  const draftFiles = (S.files || []).filter(f => f.context === 'home-draft').slice(-1);

  const chapters = susunanChapters(susunanId());
  const minBabStep = Math.max(1, mulaiMinAllowedStep());
  const selectedIdx = Math.min(Math.max((+c.chapter || minBabStep) - 1, minBabStep - 1), chapters.length - 1);
  const selectedRomawi = chapters[selectedIdx]?.[0] || 'I';

  const formatBabName = name => (name === 'Hasil dan Pembahasan' ? 'Hasil & Pembahasan' : name);

  return `
    <div class="ml-page">
      <div class="ml-page-head">
        <div class="ml-page-head-copy">
          <h1>Mulai Skripsi</h1>
          <p>Pilih dari mana kamu ingin mulai. Alerin akan membantu mengarahkan langkahmu di setiap tahap.</p>
        </div>
      </div>

      ${mulaiPedomanBannerHtml()}

      <!-- 2. Sudah sampai mana skripsimu? -->
      <section class="ml-card">
        <h2 class="ml-card-title">Sudah sampai mana skripsimu?</h2>
        <div class="ml-mode-grid" role="radiogroup" aria-label="Tahap skripsimu saat ini">
          <button
            type="button"
            class="ml-mode-card${mulaiMode === 'belum' ? ' is-selected' : ''}"
            data-action="mulai-pick-mode:belum"
            role="radio"
            aria-checked="${mulaiMode === 'belum' ? 'true' : 'false'}"
          >
            <div class="ml-mode-left">
              <div class="ml-ico-box is-blue" aria-hidden="true">
                <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 18h6" />
                  <path d="M10 21h4" />
                  <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
                </svg>
              </div>
              <div class="ml-mode-text">
                <strong>Belum punya topik atau judul</strong>
                <span>Cari ide penelitian dan dapatkan opsi judul.</span>
              </div>
            </div>
            <span class="ml-radio" aria-hidden="true"><span class="ml-radio-dot"></span></span>
          </button>

          <button
            type="button"
            class="ml-mode-card${mulaiMode === 'sudah' ? ' is-selected' : ''}"
            data-action="mulai-pick-mode:sudah"
            role="radio"
            aria-checked="${mulaiMode === 'sudah' ? 'true' : 'false'}"
          >
            <div class="ml-mode-left">
              <div class="ml-ico-box is-blue" aria-hidden="true">${I('document')}</div>
              <div class="ml-mode-text">
                <strong>Sudah punya judul atau draf</strong>
                <span>Lanjutkan penyusunan bab berdasarkan penelitianmu.</span>
              </div>
            </div>
            <span class="ml-radio" aria-hidden="true"><span class="ml-radio-dot"></span></span>
          </button>
        </div>
      </section>

      ${
        mulaiMode === 'belum'
          ? `
            <section class="ml-card ml-belum-form-card">
              <div class="ml-field-group">
                <div class="ml-card-title">Program Studi</div>
                <div class="ml-prodi-preview" aria-label="Program Studi dari Profil: ${e(prodiVal)}">
                  <div class="ml-prodi-left">
                    <span class="ml-prodi-ico" aria-hidden="true">${I('toga')}</span>
                    <span class="ml-prodi-val">${e(prodiVal)}</span>
                  </div>
                  <span class="ml-prodi-tag">Dari Profil Beranda</span>
                </div>
              </div>

              <div class="ml-field-group">
                <label for="mulai-topic-input" class="ml-card-title">Topik Penelitian</label>
                <input
                  id="mulai-topic-input"
                  type="text"
                  class="ml-title-input"
                  data-bind="konteks.topic"
                  maxlength="150"
                  value="${e(topicVal)}"
                  placeholder="Contoh: ${e(topicPlaceholder)}"
                >
              </div>

              <div class="ml-bab-footer">
                <p class="ml-bab-note">Rekomendasi Judul dari Alerin disesuaikan dengan <br class="ml-note-mobile-break" />Topik Penelitian.</p>
                <button type="button" class="ml-btn-primary" data-action="mulai-next">
                  <span>Mulai Penyusunan Judul</span>
                  ${I('arrow')}
                </button>
              </div>
            </section>
          `
          : `
            <!-- 3. Judul Skripsi & Draf skripsi -->
            <section class="ml-card ml-draft-card">
              <div class="ml-field-group">
                <label for="mulai-title-input" class="ml-card-title">Judul Skripsi<span class="idea-req" aria-hidden="true">*</span></label>
                <textarea
                  id="mulai-title-input"
                  rows="1"
                  class="ml-title-input ml-title-textarea${mulaiTitleErr ? ' is-invalid' : ''}"
                  data-bind="konteks.title"
                  maxlength="350"
                  aria-required="true"
                  ${mulaiTitleErr ? 'aria-invalid="true" aria-describedby="mulai-title-err"' : ''}
                  placeholder="Contoh: Pengaruh Strategi Konten Pendek terhadap Minat Beli Mahasiswa pada UMKM Kopi Lokal"
                >${e(curTitle)}</textarea>
                ${mulaiTitleErr ? '<p id="mulai-title-err" class="ml-title-error" role="alert">Judul Skripsi wajib diisi terlebih dahulu sebelum melanjutkan.</p>' : ''}
              </div>

              <div class="ml-field-group">
                <div class="ml-title-row">
                  <span class="ml-card-title">Draf skripsi</span>
                  <span class="ml-opt-pill">Opsional</span>
                </div>
                ${
                  mulaiDraftUploading
                    ? buildUploadProgressCardHtml({
                        idPrefix: 'ml-draft-uploading',
                        name: mulaiDraftUploading.name,
                        size: mulaiDraftUploading.size,
                        pct: mulaiDraftUploading.pct,
                        done: mulaiDraftUploading.done,
                        loadingTitle: 'Mengunggah draf skripsi…',
                        doneTitle: 'Draf siap digunakan',
                        step: mulaiDraftUploading.step || 'Memproses berkas…',
                      })
                    : draftFiles.length
                      ? `<div class="file-list pk-file-list ml-draft-file-list${mulaiDraftJustUploaded ? ' is-entering' : ''}" data-file-list="home-draft">
                          <div class="pk-dt-filelist-wrap">
                            <div class="pk-dt-filelist-title">File Terunggah (${draftFiles.length} file):</div>
                            <div class="pk-dt-filelist-card">
                              ${draftFiles
                                .map(f => {
                                  const ext = (f.name.split('.').pop() || '').toLowerCase();
                                  const badgeHtml = typeof pkFileBadgeSvg === 'function' ? pkFileBadgeSvg(ext) : I('file');
                                  const sizeText = typeof formatPkSize === 'function' ? formatPkSize(f.size) : fileSize(f.size);
                                  return `
                                    <div class="pk-dt-frow" data-pk-file-id="${e(f.id)}">
                                      <div class="pk-dt-fleft">
                                        ${badgeHtml}
                                        <span class="pk-dt-fname">${e(f.name)}</span>
                                      </div>
                                      <div class="pk-dt-factions">
                                        <span class="pk-dt-fsize">${e(sizeText)}</span>
                                        <button type="button" class="pk-dt-preview-btn" data-action="pk-preview-file:${e(f.id)}">Lihat Preview</button>
                                        <button type="button" class="pk-dt-trash-btn" data-action="pk-file-del-confirm:${e(f.id)}" aria-label="Hapus ${e(f.name)}">${I('trash')}</button>
                                      </div>
                                    </div>
                                  `;
                                })
                                .join('')}
                            </div>
                          </div>
                        </div>`
                      : `<label class="ml-upload-box upload-zone ml-upload-modern ml-upload-centered" for="mulai-draft-input">
                          <svg class="ml-upload-cloud-ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                            <path d="M12 12v9"/>
                            <path d="m16 16-4-4-4 4"/>
                          </svg>
                          <span class="ml-upload-centered-title">Unggah PDF atau DOCX</span>
                          <span class="ml-upload-centered-sub">Maksimal ${typeof limit === 'function' ? limit().docMb : 15} MB · Sebagai acuan untuk panduan bab yang dipilih</span>
                          <input id="mulai-draft-input" class="native-input" type="file" data-file-context="home-draft" accept=".pdf,.docx">
                        </label>`
                }
              </div>
            </section>

            <!-- 4. Bab yang ingin disusun -->
            ${(() => {
              const hasPedoman = Boolean((S.files || []).some(f => f.context === 'pedoman') || S.pedoman?.savedAt || S.pedoman?.fileId);
              const is5BabUnlocked = Boolean(mulaiSession5Bab || (c.useDefault5Bab && c.savedAt));
              const isPedomanGateLocked = !hasPedoman && !is5BabUnlocked && minBabStep <= 1;
              const babFooterNote = isPedomanGateLocked
                ? 'Pilih salah satu opsi pada kartu <span class="ml-gate-desk-only">di samping </span><span class="ml-gate-mob-only">di bawah </span>untuk membuka pilihan bab.'
                : hasPedoman
                  ? 'Susunan bab menyesuaikan <br class="ml-note-mobile-break" />pedoman skripsi yang kamu unggah.'
                  : 'Susunan bab menggunakan struktur otomatis 5 Bab. Kamu tetap bisa mengunggah pedoman skripsi di bagian atas.';

              const babCardHtml = `
                <section class="ml-card ml-bab-section${isPedomanGateLocked ? ' is-pedoman-locked' : ''}">
                  <div class="ml-bab-head-row">
                    <h2 class="ml-card-title">Pilih bab yang ingin kamu susun</h2>
                    ${
                      isPedomanGateLocked
                        ? `<span class="ml-bab-lock-pill">${I('lock')}<span>Terkunci sementara</span></span>`
                        : ''
                    }
                  </div>
                  <div class="ml-bab-grid${chapters.length > 5 ? ' is-six' : ''}" role="group" aria-label="Pilih bab yang ingin disusun">
                    ${chapters
                      .map(([rom, name], idx) => {
                        const num = idx + 1;
                        const isSel = !isPedomanGateLocked && selectedIdx === idx;
                        const isChLocked = isPedomanGateLocked || num < minBabStep;
                        return `
                          <button
                            type="button"
                            class="ml-bab-card${isSel ? ' is-selected' : ''}${isChLocked ? ' is-locked' : ''}${isPedomanGateLocked ? ' is-gate-locked' : ''}"
                            data-action="mulai-pick-bab:${num}"
                            ${isChLocked ? 'disabled aria-disabled="true"' : ''}
                            aria-pressed="${isSel ? 'true' : 'false'}"
                          >
                            <div class="ml-bab-top">
                              <span class="ml-bab-num">Bab ${e(rom)}</span>
                              ${
                                isPedomanGateLocked
                                  ? `<span class="ml-bab-lock-ico" aria-hidden="true">${I('lock')}</span>`
                                  : isSel
                                    ? `<span class="ml-bab-check" aria-hidden="true">${I('check')}</span>`
                                    : ''
                              }
                            </div>
                            <span class="ml-bab-name">${e(formatBabName(name))}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>

                  <div class="ml-bab-footer">
                    <p class="ml-bab-note">${babFooterNote}</p>
                    <button
                      type="button"
                      class="ml-btn-primary"
                      data-action="mulai-next"
                      ${isPedomanGateLocked ? 'disabled aria-disabled="true"' : ''}
                    >
                      <span>Lanjut ke Bab ${e(selectedRomawi)}</span>
                      ${I('arrow')}
                    </button>
                  </div>
                </section>
              `;

              if (!isPedomanGateLocked) return babCardHtml;

              return `
                <div class="ml-bab-gate-layout">
                  ${babCardHtml}
                  <aside class="ml-card ml-pedoman-gate-card" role="region" aria-label="Pedoman Skripsi Belum Diunggah">
                    <div class="ml-pedoman-gate-head">
                      <span class="ml-pedoman-gate-ico" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <circle cx="12" cy="12" r="9"/>
                          <line x1="12" y1="8" x2="12" y2="12.5"/>
                          <circle cx="12" cy="16" r=".8" fill="currentColor" stroke="none"/>
                        </svg>
                      </span>
                      <h3 class="ml-pedoman-gate-title">Pedoman Skripsi Belum Diunggah</h3>
                    </div>
                    <p class="ml-pedoman-gate-desc">Kamu belum mengunggah Pedoman Skripsi, kalau lanjut, struktur bab akan dibuat otomatis menggunakan 5 Bab. Coba unggah Pedoman Skripsi sesuai aturan kampusmu dulu.</p>
                    <div class="ml-pedoman-gate-actions">
                      <button type="button" class="ml-gate-btn-secondary" data-action="mulai-use-5bab">Pakai 5 Bab Saja</button>
                      <button type="button" class="ml-gate-btn-primary" data-action="mulai-focus-pedoman">Unggah Pedoman Skripsi</button>
                    </div>
                  </aside>
                </div>
              `;
            })()}
          `
      }
    </div>
  `;
}
let bantuanLoadingAction = '';
let bantuanAnimToken = 0;

function cancelBantuanAnim() {
  bantuanAnimToken++;
  bantuanLoadingAction = '';
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.idea-bantuan-btn.is-loading').forEach(btn => {
      btn.classList.remove('is-loading');
      btn.removeAttribute('disabled');
      btn.removeAttribute('aria-busy');
      btn.innerHTML = '<span>Bantuan Alerin</span>';
    });
    document
      .querySelectorAll('.idea-textarea.is-ai-pending, .idea-textarea.is-ai-filling, .idea-textarea.is-ai-filled')
      .forEach(el => {
        el.classList.remove('is-ai-pending', 'is-ai-filling', 'is-ai-filled');
      });
  }
}

function setBantuanBtnState(action, active, label = 'Menyusun…') {
  bantuanLoadingAction = active ? action : '';
  if (typeof document === 'undefined') return;
  document.querySelectorAll(`.idea-bantuan-btn[data-action="${action}"]`).forEach(btn => {
    btn.classList.toggle('is-loading', active);
    if (active) {
      btn.setAttribute('disabled', 'disabled');
      btn.setAttribute('aria-busy', 'true');
      btn.innerHTML = `<span class="idea-bantuan-spin" aria-hidden="true"></span><span>${e(label)}</span>`;
    } else {
      btn.removeAttribute('disabled');
      btn.removeAttribute('aria-busy');
      btn.innerHTML = '<span>Bantuan Alerin</span>';
    }
  });
}

function animateFieldStream(el, targetText, token, durationMs = 260) {
  return new Promise(resolve => {
    if (!el || !el.isConnected || token !== bantuanAnimToken) {
      resolve(false);
      return;
    }
    const text = String(targetText || '');
    const countEl = el.id ? document.querySelector(`[data-count="${el.id}"]`) : null;
    const maxLen = el.getAttribute('maxlength') || '';
    const updateCount = len => {
      if (countEl && maxLen) countEl.textContent = `${len}/${maxLen}`;
    };
    if (!text) {
      el.value = '';
      updateCount(0);
      if (typeof syncTextareaHeight === 'function') syncTextareaHeight(el);
      resolve(true);
      return;
    }
    el.classList.remove('is-ai-pending', 'is-ai-filled');
    el.classList.add('is-ai-filling');
    el.value = '';
    updateCount(0);
    if (typeof syncTextareaHeight === 'function') syncTextareaHeight(el);

    const start = performance.now();
    const step = now => {
      if (!el.isConnected || token !== bantuanAnimToken) {
        el.classList.remove('is-ai-filling');
        resolve(false);
        return;
      }
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 2);
      const charCount = p >= 1 ? text.length : Math.max(1, Math.floor(eased * text.length));
      const slice = text.slice(0, charCount);
      if (el.value !== slice) {
        el.value = slice;
        updateCount(slice.length);
        if (typeof syncTextareaHeight === 'function') syncTextareaHeight(el);
      }
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        el.classList.remove('is-ai-filling');
        el.classList.add('is-ai-filled');
        setTimeout(() => el.classList.remove('is-ai-filled'), 550);
        resolve(true);
      }
    };
    requestAnimationFrame(step);
  });
}

function bantuanBannerHtml(action, descHtml) {
  const isLoading = bantuanLoadingAction === action;
  return `
    <div class="idea-hint-banner" role="note" aria-label="Bantuan Alerin">
      <div class="idea-hint-body">
        <span class="idea-hint-ico" aria-hidden="true">${I('info')}</span>
        <p class="idea-hint-desc">${descHtml}</p>
      </div>
      <div class="idea-hint-action">
        <button type="button" class="idea-bantuan-btn${isLoading ? ' is-loading' : ''}" data-action="${action}"${isLoading ? ' disabled aria-busy="true"' : ''}>
          ${isLoading ? '<span class="idea-bantuan-spin" aria-hidden="true"></span><span>Menyusun…</span>' : '<span>Bantuan Alerin</span>'}
        </button>
      </div>
    </div>
  `;
}
function ideaPageView() {
  ensureGuide();
  const d = S.draft || {};
  const activeMajor = typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major || 'Manajemen';
  const majorPresets = topicPresetsForMajor(activeMajor);
  const topics = majorPresets.map(x => x.topic);
  const defaultTopicPlaceholder = topics[0] || 'Strategi pemasaran digital UMKM';

  const curTopic = String(d.topic || '').trim();

  return `
    <div class="idea-page">
      <div class="idea-head">
        <h1>Mulai Skripsi</h1>
        <p>Panduan pengerjaan dari Bab I hingga selesai.</p>
      </div>

      ${mulaiPedomanBannerHtml()}

      <!-- CARD 1: PETA SKRIPSI (STEPPER) -->
      <div class="idea-card idea-stepper-card">
        <div class="idea-card-header">
          <h2 class="idea-card-title">Timeline Skripsi</h2>
        </div>
        <div class="idea-stepper-wrap">
          <div class="idea-stepper-list">
            <div class="idea-step-item active" data-action="guide-view:idea" role="button" tabindex="0" aria-label="Tahap 0: Penyusunan Judul Penelitian">
              <div class="idea-step-circle active">
                <span>0</span>
              </div>
              <div class="idea-step-label active"><span class="step-lbl-full">Penyusunan Judul</span><span class="step-lbl-break">Penyusunan<br/>Judul</span></div>
            </div>
            ${CHAPTERS.map((ch, idx) => {
              const chNum = idx + 1;
              const babMeta = S.progresMeta?.[`mulai-bab:${chNum}`];
              const isBabDone = isMulaiChapterCompleted(chNum) || Boolean(babMeta && (babMeta.applied || babMeta.fit === 'yes'));
              return `
              <div class="idea-step-item" data-action="guide-bab:${chNum}" role="button" tabindex="0" title="Bab ${ch[0]} · ${e(ch[1])}" aria-label="Bab ${chNum}: ${e(ch[1])}${isBabDone ? ' (selesai)' : ''}">
                <div class="idea-step-circle ${isBabDone ? 'completed' : ''}">
                  ${isBabDone ? I('check') : `<span>${chNum}</span>`}
                </div>
                <div class="idea-step-label ${isBabDone ? 'is-completed' : ''}">Bab ${chNum}</div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- CARD 2: PENYUSUNAN JUDUL PENELITIAN FORM -->
      <div class="idea-card idea-form-card">
        <div class="idea-card-header">
          <h2 class="idea-card-title">Penyusunan Judul Penelitian</h2>
        </div>

        ${bantuanBannerHtml(
          'idea-bantuan-alerin',
          'Klik tombol <strong>Bantuan Alerin</strong> untuk membantu menyusun rancangan topik dan opsi judul penelitianmu.',
        )}

        <div class="idea-topics-wrap">
          <div class="idea-topics-label">Rekomendasi topik penelitian:</div>
          <div class="idea-topics-row">
            ${topics.map(t => {
              const isSel = curTopic === t;
              return `
              <button type="button" class="idea-topic-pill ${isSel ? 'active' : ''}" aria-pressed="${isSel ? 'true' : 'false'}" data-action="use-topic:${e(t)}">
                <span>${e(t)}</span>
              </button>
            `;
            }).join('')}
          </div>
        </div>

        <div class="idea-fields-group">
          <div class="field idea-field">
            <div class="idea-label-row">
              <div class="idea-label-left">
                <label for="draft-topic" class="idea-label">Topik yang ingin diteliti<span class="idea-req" aria-hidden="true">*</span></label>
              </div>
              <span class="idea-count idea-count-desktop" data-count="draft-topic">${String(d.topic || '').length}/150</span>
            </div>
            <div class="idea-textarea-wrap">
              <textarea id="draft-topic" maxlength="150" data-bind="draft.topic" placeholder="Contoh: ${e(defaultTopicPlaceholder)}" class="idea-textarea" rows="2" aria-required="true">${e(d.topic || '')}</textarea>
              <span class="idea-count idea-count-mobile" data-count="draft-topic">${String(d.topic || '').length}/150</span>
            </div>
          </div>

          <div class="field idea-field">
            <div class="idea-label-row">
              <div class="idea-label-left">
                <label for="draft-phenomenon" class="idea-label">Fenomena atau masalah yang ingin diteliti<span class="idea-req" aria-hidden="true">*</span></label>
              </div>
              <span class="idea-count idea-count-desktop" data-count="draft-phenomenon">${String(d.phenomenon || '').length}/600</span>
            </div>
            <div class="idea-textarea-wrap">
              <textarea id="draft-phenomenon" maxlength="600" data-bind="draft.phenomenon" placeholder="Jelaskan kondisi atau masalah yang kamu amati di lapangan" class="idea-textarea is-tall" rows="3" aria-required="true">${e(d.phenomenon || '')}</textarea>
              <span class="idea-count idea-count-mobile" data-count="draft-phenomenon">${String(d.phenomenon || '').length}/600</span>
            </div>
          </div>

          <div class="field idea-field">
            <div class="idea-label-row">
              <div class="idea-label-left">
                <label for="draft-location" class="idea-label">Objek, subjek, atau lokasi penelitian <span class="ml-opt-pill">Opsional</span></label>
              </div>
              <span class="idea-count idea-count-desktop" data-count="draft-location">${String(d.location || '').length}/150</span>
            </div>
            <div class="idea-textarea-wrap">
              <textarea id="draft-location" maxlength="150" data-bind="draft.location" placeholder="Siapa atau apa yang ingin diteliti?" class="idea-textarea" rows="2">${e(d.location || '')}</textarea>
              <span class="idea-count idea-count-mobile" data-count="draft-location">${String(d.location || '').length}/150</span>
            </div>
          </div>

          <div class="field idea-field">
            <div class="idea-label-row">
              <div class="idea-label-left">
                <label for="draft-idea" class="idea-label">Teori, Referensi, atau Metode Penelitian <span class="ml-opt-pill">Opsional</span></label>
              </div>
              <span class="idea-count idea-count-desktop" data-count="draft-idea">${String(d.idea || '').length}/500</span>
            </div>
            <div class="idea-textarea-wrap">
              <textarea id="draft-idea" maxlength="500" data-bind="draft.idea" placeholder="Boleh dikosongkan jika belum ada gambaran." class="idea-textarea is-tall" rows="3">${e(d.idea || '')}</textarea>
              <span class="idea-count idea-count-mobile" data-count="draft-idea">${String(d.idea || '').length}/500</span>
            </div>
          </div>

          <div class="idea-v2-footer">
            <p class="ml-bab-note">Topik dan fenomena penelitian wajib diisi.</p>
            <button type="button" class="ml-btn-primary" data-action="build-draft">
              <span>Susun Rekomendasi Judul</span>
              ${I('arrow')}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
function workspaceView() {
  ensureGuide();
  guideSeed();
  const minAllowedStep = Math.max(1, mulaiMinAllowedStep());
  let id = PARTS[S.guide.part] && partApplies(S.guide.part) ? S.guide.part : 'background';
  if ((PARTS[id]?.chapter || 1) < minAllowedStep) {
    const targetCh = CHAPTERS[Math.min(minAllowedStep, CHAPTERS.length) - 1];
    const fallbackPart = targetCh?.[2]?.map(x => x[0]).find(partApplies);
    if (fallbackPart) id = fallbackPart;
  }
  const p = PARTS[id],
    v = S.guide.fields[id] || {},
    t = S.tasks.find(x => x.part === id && x.status !== 'done'),
    done = !t && S.tasks.find(x => x.part === id && x.status === 'done'),
    nx = nextPart(id),
    c = ensureKonteks();
  S.guide.part = id;

  const mulaiSubbabLabel = (partId, rawName) =>
    partId === 'objectives' ? 'Tujuan' : partId === 'benefits' ? 'Manfaat' : rawName;
  const activePartLabel = mulaiSubbabLabel(id, p.name);

  const curChapterParts = CHAPTERS[p.chapter - 1][2].filter(
    x => partApplies(x[0]) && (p.chapter !== 1 || x[0] !== 'boundaries' || id === 'boundaries'),
  );

  const area = (fid, label, opt, val, max, rows, ph, bind) => `
    <div class="field idea-field bab-field">
      <div class="idea-label-row">
        <div class="idea-label-left">
          <label for="${fid}" class="idea-label">${e(label)}${opt ? ' <span class="ml-opt-pill">Opsional</span>' : '<span class="idea-req">*</span>'}</label>
        </div>
        <span class="idea-count" data-count="${fid}">${String(val || '').length}/${max}</span>
      </div>
      <textarea id="${fid}" data-guide="${bind}" maxlength="${max}" placeholder="${e(ph)}" rows="${rows}" class="idea-textarea${bind.endsWith(':draft') ? ' is-draft' : ''}" ${opt ? '' : 'aria-required="true"'}>${e(val || '')}</textarea>
    </div>
  `;

  const isSixBab = CHAPTERS.length >= 6 || (typeof susunanId === 'function' && susunanId() !== 'umum');
  const babFieldPlaceholders = {
    'background:f0': 'Tuliskan topik penelitian yang ingin kamu bahas.',
    'background:f1': 'Jelaskan fenomena yang melatarbelakangi penelitianmu.',
    'background:f2': 'Jelaskan masalah utama yang ingin diteliti.',
    'background:f3': 'Masukkan data awal yang mendukung penelitianmu.',
    'questions:f0': 'Tuliskan variabel atau fokus utama dalam penelitianmu.',
    'questions:f1': 'Tuliskan pertanyaan yang ingin dijawab melalui penelitianmu.',
    'objectives:f0': 'Jelaskan tujuan utama yang ingin dicapai melalui penelitianmu.',
    'objectives:f1': 'Tuliskan tujuan khusus yang ingin dicapai dalam penelitianmu.',
    'benefits:f0': 'Jelaskan kontribusi penelitianmu terhadap pengembangan teori atau ilmu pengetahuan.',
    'benefits:f1': 'Jelaskan manfaat penelitianmu bagi pihak yang berkaitan dengan penelitian.',
    'theory:f0': 'Tuliskan konsep atau variabel yang menjadi dasar penelitianmu.',
    'theory:f1': 'Tuliskan teori yang relevan dengan penelitianmu.',
    'theory:f2': 'Masukkan sumber referensi yang mendukung landasan teori.',
    'prior:f0': 'Tuliskan artikel penelitian terdahulu yang akan digunakan.',
    'prior:f1': 'Jelaskan temuan penelitian terdahulu yang ingin dibandingkan.',
    'prior:f2': 'Jelaskan perbedaan penelitianmu dengan penelitian terdahulu.',
    'framework:f0': 'Tuliskan konsep utama yang mendasari kerangka berpikirmu.',
    'framework:f1': 'Jelaskan hubungan antarvariabel atau alur konsep penelitianmu.',
    'framework:f2': 'Tuliskan teori yang mendasari kerangka berpikir penelitianmu.',
    'hypothesis:f0': 'Tuliskan hipotesis pertama yang ingin diuji.',
    'hypothesis:f1': 'Tuliskan hipotesis kedua yang ingin diuji.',
    'design:f0': 'Tuliskan pendekatan penelitian yang kamu gunakan.',
    'design:f1': 'Jelaskan desain penelitian yang akan digunakan.',
    'location:f0': 'Tuliskan lokasi tempat penelitian dilakukan.',
    'location:f1': 'Tuliskan periode atau waktu pelaksanaan penelitian.',
    'population:f0': 'Jelaskan siapa atau apa yang menjadi populasi penelitianmu.',
    'population:f1': 'Tuliskan sampel yang digunakan dalam penelitianmu.',
    'population:f2': 'Jelaskan teknik yang digunakan untuk mengumpulkan data penelitian.',
    'participants:f0': 'Jelaskan karakteristik informan atau partisipan penelitianmu.',
    'participants:f1': 'Tuliskan kriteria pemilihan informan atau partisipan.',
    'collection:f0': 'Jelaskan jenis data serta sumber data yang digunakan.',
    'collection:f1': 'Tuliskan instrumen yang digunakan dalam pengumpulan data.',
    'quality:f0': 'Jelaskan teknik untuk menguji keabsahan data penelitianmu.',
    'quality:f1': 'Jelaskan ketentuan etika yang diterapkan dalam penelitianmu.',
    'analysis:f0': 'Tuliskan metode analisis data yang digunakan.',
    'analysis:f1': 'Jelaskan tahapan analisis data yang dilakukan.',
    'analysis:f2': 'Tuliskan perangkat atau aplikasi yang digunakan untuk menganalisis data.',
    'data:f0': isSixBab ? 'Jelaskan gambaran umum objek yang diteliti.' : 'Paparkan data yang diperoleh dari penelitianmu.',
    'data:f1': isSixBab
      ? 'Deskripsikan data yang telah diperoleh dari penelitianmu.'
      : 'Jelaskan karakteristik responden atau informan dalam penelitianmu.',
    'data:f2': 'Deskripsikan data penelitian yang telah diperoleh.',
    'results:f0': isSixBab ? 'Tuliskan hasil analisis data penelitianmu.' : 'Tuliskan hasil pengolahan data penelitianmu.',
    'results:f1': 'Tuliskan temuan utama berdasarkan hasil penelitianmu.',
    'results:f2': 'Masukkan hasil pengujian yang telah dilakukan, jika ada.',
    'discussion:f0': isSixBab
      ? 'Jelaskan makna temuan dan kaitannya dengan tujuan penelitian.'
      : 'Jelaskan kaitan antara temuan penelitian dan teori yang digunakan.',
    'discussion:f1': isSixBab
      ? 'Jelaskan kaitan antara temuan penelitian dan teori yang digunakan.'
      : 'Tuliskan penelitian terdahulu yang akan dibandingkan dengan temuanmu.',
    'discussion:f2': 'Tuliskan penelitian terdahulu yang akan dibandingkan dengan temuanmu.',
    'conclusion:f0': 'Rangkum temuan utama yang diperoleh dari penelitianmu.',
    'conclusion:f1': 'Tuliskan jawaban atas rumusan masalah berdasarkan hasil penelitian.',
    'recommendations:f0': 'Tuliskan rekomendasi yang dapat diberikan berdasarkan hasil penelitianmu.',
    'limitations:f0': 'Jelaskan kendala yang dihadapi selama penelitian.',
    'limitations:f1': 'Jelaskan keterbatasan metode penelitian yang digunakan.',
    'limitations:f2': 'Jelaskan batasan ruang lingkup penelitianmu.',
  };

  const fields = p.fields
    .map((f, i) => {
      const [label, opt] = f.split('|');
      const ph = babFieldPlaceholders[`${id}:f${i}`] || 'Tuliskan berdasarkan bahan yang tersedia.';
      return area('guide-' + id + '-' + i, label, !!opt, v['f' + i], 1500, 3, ph, `${id}:f${i}`);
    })
    .join('');

  const draf = area(
    'guide-' + id + '-draft',
    'Draf tulisanmu',
    true,
    v.draft,
    6000,
    4,
    'Masukkan draf tulisanmu jika sudah ada.',
    `${id}:draft`,
  );

  const kendala = String(c.kendala || '').trim(),
    kp = kendala && kendalaPart(kendala);
  const kendalaNote =
    kendala && kp === id
      ? `<div class="mt">${note(`<strong>Kendalamu ada di bagian ini.</strong> “${e(kendala)}” Lengkapi isian lalu klik Kerjakan; Alerin menunjukkan poin yang perlu didahulukan.`)}</div>`
      : '';

  const buttons = done
    ? `<button type="button" class="idea-btn-submit bab-btn-progres" data-action="lihat-pekerjaan:${done.id}"><span>Lihat Pekerjaan</span></button>
       <button type="button" class="bab-btn-next bab-btn-reopen" data-action="reopen:${done.id}"><span>Buka Lagi</span></button>`
    : `<button type="button" class="idea-btn-submit bab-btn-progres" data-action="guide-task"><span>Kerjakan &amp; Simpan ke Progres Aktif</span></button>`;

  const activeTitle = S.activeResearch?.title || S.title || '';
  const hasActiveTitle = !!(activeTitle && (S.titleChosenAt || S.activeResearch || S.title));
  const isDefaultOrTest =
    !S.draft?.topic ||
    isAsal(S.draft.topic) ||
    /algoritma|video pendek|fatigue|reels/i.test(S.draft.topic) ||
    String(S.draft.topic).length < 5;
  const displayTopic = isDefaultOrTest
    ? (activeTitle || 'Pengaruh algoritma konten video pendek (TikTok/Reels) terhadap fenomena social media fatigue dan pola konsumsi informasi audiens muda.')
    : (activeTitle || S.draft.topic);

  const currentDisplayTitle = activeTitle || displayTopic;

  const bannerHtml = hasActiveTitle
    ? `
      <div class="mulai-chapter-banner" role="region" aria-label="Judul Penelitian Aktif">
        <div class="mcb-left">
          <div class="mcb-icon" aria-hidden="true">${I('document')}</div>
          <div class="mcb-body">
            <div class="mcb-tag-row">
              <span class="mcb-icon-inline" aria-hidden="true">${I('document')}</span>
              <span class="mcb-tag">Judul Penelitian Aktif</span>
            </div>
            <div class="mcb-title">${e(currentDisplayTitle)}</div>
            <div class="mcb-desc">Rancangan merupakan bahan diskusi pembimbing. Outline dan kerangka berpikir tersedia pada setiap <br class="ha-desc-mobile-break" />opsi judul.</div>
          </div>
        </div>
        <div class="mcb-action">
          <button type="button" class="mcb-change-title-btn" data-action="mulai-change-title" title="Ganti judul jika ada perubahan dari dosen pembimbing">
            ${I('edit')}<span>Ganti Judul</span>
          </button>
        </div>
      </div>
    `
    : '';

  const isJudulLocked = isJudulStepLocked();
  const step0Html = isJudulLocked
    ? `<div class="idea-step-item is-locked is-completed" aria-disabled="true" tabindex="-1" title="Penyusunan judul penelitian sudah selesai" aria-label="Tahap 0: Penyusunan Judul Penelitian (selesai)">
            <div class="idea-step-circle completed is-locked">
              ${I('check')}
            </div>
            <div class="idea-step-label is-locked is-completed"><span class="step-lbl-full">Penyusunan Judul Penelitian</span><span class="step-lbl-break">Penyusunan<br/>Judul</span></div>
          </div>`
    : `<div class="idea-step-item" data-action="guide-view:idea" role="button" tabindex="0" aria-label="Tahap 0: Penyusunan Judul Penelitian">
            <div class="idea-step-circle">
              <span>0</span>
            </div>
            <div class="idea-step-label"><span class="step-lbl-full">Penyusunan Judul Penelitian</span><span class="step-lbl-break">Penyusunan<br/>Judul</span></div>
          </div>`;

  return `
    <div class="mulai-page-head">
      <h1>Mulai Skripsi</h1>
      <p class="mulai-sub-desktop">Panduan pengerjaan dari Bab I hingga selesai.</p>
      <p class="mulai-sub-mobile">Panduan penyusunan dan penentuan<br/>arah skripsi Bab I sampai selesai</p>
    </div>

    <div class="ml-subview-pedoman">${mulaiPedomanBannerHtml()}</div>

    ${bannerHtml}

    <!-- CARD 1: PETA SKRIPSI (STEPPER + TAHAP BAB) -->
    <div class="idea-card bab-stepper-card">
      <div class="idea-card-header">
        <h2 class="idea-card-title">Timeline Skripsi</h2>
      </div>
      <div class="idea-stepper-wrap">
        <div class="idea-stepper-track"></div>
        <div class="idea-stepper-list">
          ${step0Html}
          ${CHAPTERS.map((ch, idx) => {
            const chNum = idx + 1;
            const isChLocked = chNum < minAllowedStep;
            const isChActive = !isChLocked && p.chapter === chNum;
            const babMeta = S.progresMeta?.[`mulai-bab:${chNum}`];
            const isBabDone = isChLocked || isMulaiChapterCompleted(chNum) || Boolean(babMeta && (babMeta.applied || babMeta.fit === 'yes'));
            const showCheck = isChLocked || (!isChActive && isBabDone);
            const isLockedDone = isChLocked || showCheck;
            const circleClass = isLockedDone
              ? 'completed is-locked'
              : isChActive
                ? 'active'
                : '';
            if (isLockedDone) {
              return `
                <div class="idea-step-item is-locked is-completed" aria-disabled="true" tabindex="-1" title="Bab ${ch[0]} sudah selesai dikerjakan" aria-label="Bab ${chNum}: ${e(ch[1])} (selesai)">
                  <div class="idea-step-circle ${circleClass}">
                    ${I('check')}
                  </div>
                  <div class="idea-step-label is-locked is-completed">Bab ${chNum}</div>
                </div>
              `;
            }
            return `
              <div class="idea-step-item" data-action="guide-bab:${chNum}" role="button" tabindex="0" title="Bab ${ch[0]} · ${e(ch[1])}" aria-label="Bab ${chNum}: ${e(ch[1])}${showCheck ? ' (selesai)' : ''}">
                <div class="idea-step-circle ${circleClass}">
                  ${showCheck ? I('check') : `<span>${chNum}</span>`}
                </div>
                <div class="idea-step-label ${isChActive ? 'active' : showCheck ? 'is-completed' : ''}">Bab ${chNum}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="bab-substeps-wrap">
        <label for="bab-substep-select" class="bab-substeps-title">Tahap Bab ${p.chapter}</label>
        <div class="bab-substeps-list">
          ${curChapterParts.map(cp => {
            const isPartActive = cp[0] === id;
            const subLabel = mulaiSubbabLabel(cp[0], cp[1]);
            return `
              <button type="button" class="bab-substep-btn ${isPartActive ? 'active' : ''}" data-action="guide-part:${cp[0]}">
                <span>${e(subLabel)}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="bab-substeps-select-mobile bab-select-wrap">
          <select id="bab-substep-select" class="bab-select bab-substep-select" data-part-select="1" aria-label="Tahap Bab ${p.chapter}">
            ${curChapterParts.map(cp => {
              const isPartActive = cp[0] === id;
              const subLabel = mulaiSubbabLabel(cp[0], cp[1]);
              return `<option value="${cp[0]}" ${isPartActive ? 'selected' : ''}>${e(subLabel)}</option>`;
            }).join('')}
          </select>
          <div class="bab-select-arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- CARD 2: FORM / EDITOR (LATAR BELAKANG) -->
    <div class="idea-card bab-editor-card">
      <div class="idea-card-header ml-editor-card-head">
        <h2 class="idea-card-title"><span>${e(activePartLabel)}</span>${id === 'hypothesis' ? '<span class="ml-opt-pill">Opsional</span>' : ''}</h2>
        ${skipGuidanceRestoreBtnHtml(p.chapter)}
      </div>

      ${skipGuidanceCardHtml(p.chapter)}

      ${bantuanBannerHtml(
        'bab-bantuan-alerin',
        trimDot(S.title || S.activeResearch?.title || ensureKonteks().title || '')
          ? `Klik tombol <strong>Bantuan Alerin</strong> untuk membantu menyusun <strong>${e(activePartLabel)}</strong> berdasarkan judul penelitianmu dan jurusan <strong>${e(typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major || 'Manajemen')}</strong>.`
          : `Klik tombol <strong>Bantuan Alerin</strong> untuk membantu menyusun <strong>${e(activePartLabel)}</strong> sesuai saran jurusan <strong>${e(typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major || 'Manajemen')}</strong>.`,
      )}

      <div class="idea-fields-group">
        <div class="field bab-field">
          <div class="idea-label-row">
            <div class="idea-label-left">
              <label for="guide-method" class="idea-label">Pendekatan penelitian<span class="idea-req">*</span></label>
            </div>
          </div>
          <div class="bab-select-wrap">
            <select id="guide-method" class="bab-select" aria-required="true">
              ${METODE.map(m => `<option value="${e(m)}" ${(c.method === m || (!c.method && m === 'Kualitatif')) ? 'selected' : ''}>${e(m)}</option>`).join('')}
            </select>
            <div class="bab-select-arrow" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
        </div>

        ${fields}
        ${draf}

        ${kendalaNote}

        <div class="bab-editor-footer">
          <div class="idea-submit-row bab-submit-row">
            ${buttons}
          </div>
        </div>
      </div>
    </div>
  `;
}
function guidanceRows(id) {
  const p = PARTS[id],
    v = S.guide.fields[id] || {},
    missing = p.fields
      .map((f, i) => [f, i])
      .filter(([f, i]) => !f.includes('|optional') && !String(v['f' + i] || '').trim())
      .map(([f]) => f.split('|')[0]);
  const q = methodKind() === 'kualitatif';
  const specific = {
    background:
      'Urutkan: topik dan objek → fenomena → masalah → kebutuhan penelitian. Pisahkan fakta yang punya sumber dari dugaanmu, lalu cari bukti untuk klaim yang belum punya referensi.',
    questions: q
      ? 'Rumuskan pertanyaan tentang pengalaman, proses, atau pemaknaan. Hindari pertanyaan yang memaksakan hubungan variabel.'
      : 'Turunkan pertanyaan dari masalah. Gunakan hubungan antarvariabel hanya bila desainmu memang mengujinya.',
    objectives:
      'Buat satu tujuan untuk setiap rumusan masalah. Gunakan kata kerja yang sesuai pendekatan, tanpa menjanjikan hasil.',
    results: 'Petakan setiap hasil ke pertanyaan penelitian dan lokasi buktinya. Bedakan hasil dari penafsiranmu.',
    conclusion: `Gunakan hanya temuan Bab ${PARTS.results.roman} yang menjawab rumusan masalah.`,
    analysis:
      methodKind() === 'campuran'
        ? 'Jelaskan analisis kualitatif dan kuantitatif secara terpisah, lalu cara keduanya dipertemukan.'
        : 'Cocokkan teknik analisis dengan pertanyaan, bentuk data, dan asumsinya.',
  };
  return [
    ['Dasar arahan', `${S.title || 'Judul belum dipilih'} · ${p.name}${methodKind() ? ' · ' + capitalize(methodKind()) : ''}`],
    ['Urutan pengerjaan', specific[id] || STEP_BY_PART[id]],
    [
      'Bahan yang masih diperlukan',
      missing.length
        ? missing.join('; ') + '.'
        : 'Isian wajib sudah ada. Periksa ketepatan dan sumbernya bersama pembimbing.',
    ],
    ['Hasil yang disiapkan', `Draf ${p.name.toLowerCase()} yang kamu tulis sendiri, beserta sumbernya.`],
  ];
}
/* Pemeriksaan isian dari data tersimpan, dipakai saat tombol ditekan di luar tampilan isian. */
function partInputOk(id) {
  const v = S.guide.fields[id] || {};
  return PARTS[id].fields.every((f, i) => {
    if (f.includes('|optional')) return true;
    const x = String(v['f' + i] || '').trim();
    return x && !isAsal(x);
  });
}
function validatePart(id) {
  clearErrors();
  const p = PARTS[id];
  let ok = true;
  p.fields.forEach((f, i) => {
    if (f.includes('|optional')) return;
    const fid = 'guide-' + id + '-' + i,
      el = $('#' + fid);
    if (!el) return;
    const v = el.value.trim();
    if (!v) {
      fieldError(fid, 'Kolom ini perlu diisi dulu.');
      ok = false;
    } else if (isAsal(v)) {
      fieldError(fid, 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
      ok = false;
    }
  });
  if (!ok) focusFirstError();
  return ok;
}

document.addEventListener('keydown', ev => {
  if (ev.target?.id === 'mulai-title-input' && ev.key === 'Enter') {
    ev.preventDefault();
  }
});

document.addEventListener('input', ev => {
  if (ev.target?.id === 'mulai-title-input' && ev.target.value.trim()) {
    mulaiTitleErr = false;
    ev.target.classList.remove('is-invalid');
    ev.target.removeAttribute('aria-invalid');
    document.getElementById('mulai-title-err')?.remove();
  }
});

document.addEventListener('change', async ev => {
  const chSpec = ev.target?.dataset?.skipDraftCh;
  if (!chSpec || !ev.target.files?.length) return;
  const file = ev.target.files[0];
  ev.target.value = '';
  await handleSkipDraftUpload(chSpec, file);
});

const BANTUAN_BARU_DESC =
  'Kamu baru saja menggunakan bantuan, cek dulu hasilnya atau tambahkan sendiri sesuai pemikiranmu. Jika kamu tetap ingin bantuan baru, maka isian yang lama akan terhapus seluruhnya.';

function openBantuanBaruModal(confirmAction) {
  modal(
    `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-blue">${I('info')}</span><span class="cfg-m-title-text">Gunakan Bantuan Baru?</span></span>`,
    `<p class="cfg-m-lead">${BANTUAN_BARU_DESC}</p>`,
    `<button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button><button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="${e(confirmAction)}">Bantuan Baru</button>`,
    'cfg-confirm-modal',
  );
}

function babBantuanContext(variantIndex = 0) {
  const activeMajor =
    String(
      (typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major) || 'Manajemen',
    ).trim() || 'Manajemen';
  const majorPresets = topicPresetsForMajor(activeMajor);
  const rawTitle = trimDot(S.title || S.activeResearch?.title || ensureKonteks().title || '');
  const hasTitle = Boolean(rawTitle);
  const draftTopic = trimDot(S.draft?.topic || '');
  const draftPhenom = trimDot(S.draft?.phenomenon || '');
  const draftLoc = trimDot(S.draft?.location || '');
  const draftIdea = trimDot(S.draft?.idea || '');

  const matchedPreset =
    majorPresets.find(x => x.topic.toLowerCase() === draftTopic.toLowerCase()) ||
    majorPresets[variantIndex % majorPresets.length] ||
    buildFallbackPresetsForMajor(activeMajor)[0];

  const c = hasTitle && typeof researchCtx === 'function' ? researchCtx() : null;
  const hasXY = Boolean(c && c.xs && c.xs.length > 0 && c.yCore);
  const alt = variantIndex % 2 === 1;

  if (hasTitle) {
    const fokus = hasXY
      ? `${rawTitle} (variabel ${c.joinX} dan ${c.yCoreL})`
      : rawTitle;
    const topikObjek = `${rawTitle}${draftLoc ? ` pada ${draftLoc.replace(/^(pada|di)\s+/i, '')}` : ''}`;
    const rawSubj =
      c?.obj ||
      draftLoc ||
      (c?.subjFull && c.subjFull !== 'responden' ? c.subjFull : matchedPreset.location);
    const subjek = String(rawSubj || '').replace(/\b(konsumen|mahasiswa|siswa|karyawan|pegawai|guru|pelaku usaha|masyarakat)\s+\1\b/gi, '$1');
    const fenomena =
      draftPhenom ||
      (hasXY
        ? `Dinamika ${c.joinX} pada ${subjek} menunjukkan variasi yang memengaruhi ${c.yCoreL} dalam kajian ${activeMajor}.`
        : `Perkembangan praktik di bidang ${activeMajor} terkait ${rawTitle.toLowerCase()} memunculkan kondisi lapangan yang beragam dan perlu dikaji lebih mendalam.`);
    const masalah = hasXY
      ? `Belum terpetakannya secara terukur bagaimana ${c.joinX} memengaruhi ${c.yCoreL} pada ${subjek}.`
      : `Masih diperlukan penjelasan empiris dan sistematis mengenai aspek utama pada “${rawTitle}” di lingkup ${activeMajor}.`;
    const teoriRef =
      draftIdea ||
      (hasXY
        ? `Kajian konsep ${c.joinX} serta ${c.yCoreL} dalam disiplin ilmu ${activeMajor} dan artikel jurnal terindeks 5 tahun terakhir.`
        : `Teori utama bidang ${activeMajor} yang relevan dengan “${rawTitle}” serta referensi jurnal 5 tahun terakhir.`);
    const xPertama = hasXY ? c.xs[0] : rawTitle;
    const yUtama = hasXY ? c.yCoreL : `fokus kajian ${activeMajor}`;
    return {
      activeMajor,
      hasTitle,
      hasXY,
      rawTitle,
      fokus,
      topikObjek,
      subjek,
      fenomena,
      masalah,
      teoriRef,
      xPertama,
      yUtama,
      c,
      alt,
    };
  }

  const preset =
    variantIndex === 0 && draftTopic
      ? {
          topic: draftTopic,
          phenomenon: draftPhenom || matchedPreset.phenomenon,
          location: draftLoc || matchedPreset.location,
          idea: draftIdea || matchedPreset.idea,
        }
      : majorPresets[variantIndex % majorPresets.length] || matchedPreset;

  const topikLower = preset.topic.charAt(0).toLowerCase() + preset.topic.slice(1);
  return {
    activeMajor,
    hasTitle: false,
    hasXY: false,
    rawTitle: preset.topic,
    fokus: preset.topic,
    topikObjek: `${preset.topic} pada lingkup ${activeMajor} (${preset.location}).`,
    subjek: preset.location,
    fenomena: preset.phenomenon,
    masalah: `Masih terdapat kesenjangan antara harapan ideal pada kajian ${activeMajor} dan praktik nyata di lapangan terkait ${topikLower}.`,
    teoriRef: `${preset.idea} serta referensi jurnal bidang ${activeMajor} 5 tahun terakhir.`,
    xPertama: preset.topic,
    yUtama: `capaian praktik ${activeMajor.toLowerCase()}`,
    c: null,
    alt,
  };
}

function buildBabBantuanFields(id, p, m, variantIndex) {
  const ctx = babBantuanContext(variantIndex);
  const {
    activeMajor,
    hasTitle,
    hasXY,
    rawTitle,
    fokus,
    topikObjek,
    subjek,
    fenomena,
    masalah,
    teoriRef,
    xPertama,
    yUtama,
    c,
    alt,
  } = ctx;
  const konteksLabel = hasTitle ? `penelitian “${rawTitle}”` : `kajian ${activeMajor} mengenai ${rawTitle.toLowerCase()}`;
  const isQuan = m === 'kuantitatif';
  const isMix = m === 'campuran';

  const presets = {
    background: [
      {
        f0: topikObjek,
        f1: fenomena,
        f2: masalah,
        f3: `Data pendahuluan terkait ${fokus.toLowerCase()} pada ${subjek}, serta rujukan ${teoriRef.charAt(0).toLowerCase() + teoriRef.slice(1)}`,
        draft: alt
          ? `Dalam kajian ${activeMajor}, isu mengenai ${rawTitle.toLowerCase()} menjadi perhatian penting seiring dinamika pada ${subjek}. ${fenomena} Oleh karena itu, penelitian ini diarahkan untuk mengurai permasalahan tersebut secara sistematis.`
          : `Penelitian ini berfokus pada ${konteksLabel} dengan sasaran ${subjek}. ${fenomena} Meski demikian, ${masalah.charAt(0).toLowerCase() + masalah.slice(1)}`,
      },
    ],
    questions: [
      {
        f0: hasXY ? `${c.joinX} dan ${c.yCoreL} pada ${subjek}.` : `${rawTitle} pada ${subjek} dalam lingkup ${activeMajor}.`,
        f1: isQuan
          ? hasXY
            ? `1. Bagaimana pengaruh ${c.joinX} secara parsial maupun simultan terhadap ${c.yCoreL} pada ${subjek}?\n2. Aspek atau variabel manakah yang memberikan kontribusi paling dominan terhadap ${c.yCoreL}?`
            : `1. Bagaimana gambaran tingkat ${rawTitle.toLowerCase()} pada ${subjek}?\n2. Faktor apa yang paling signifikan memengaruhi ${rawTitle.toLowerCase()} dalam konteks ${activeMajor}?`
          : `1. Bagaimana kondisi dan pelaksanaan ${rawTitle.toLowerCase()} pada ${subjek}?\n2. Faktor pendukung serta hambatan apa yang memengaruhi pelaksanaan ${rawTitle.toLowerCase()}?`,
        draft: alt
          ? `Merujuk pada uraian latar belakang di bidang ${activeMajor}, rumusan masalah disusun untuk menelaah secara terfokus ${rawTitle.toLowerCase()} pada ${subjek}.`
          : `Berdasarkan latar belakang masalah, rumusan masalah penelitian ini difokuskan pada pertanyaan yang menjawab fokus ${konteksLabel} di ${subjek}.`,
      },
    ],
    objectives: [
      {
        f0: `Mengetahui dan menganalisis gambaran serta keterkaitan aspek utama mengenai ${fokus.toLowerCase()} pada ${subjek} dalam ${konteksLabel}.`,
        f1: isQuan
          ? hasXY
            ? `1. Menganalisis pengaruh ${c.joinX} terhadap ${c.yCoreL} pada ${subjek}.\n2. Mengidentifikasi faktor dominan yang paling berkontribusi terhadap ${c.yCoreL}.`
            : `1. Mengukur dan mendeskripsikan kondisi ${rawTitle.toLowerCase()} pada ${subjek}.\n2. Menganalisis determinan utama yang memengaruhi ${rawTitle.toLowerCase()}.`
          : `1. Mendeskripsikan pelaksanaan dan dinamika ${rawTitle.toLowerCase()} pada ${subjek}.\n2. Menganalisis faktor pendukung, kendala, dan implikasinya dalam kajian ${activeMajor}.`,
        draft: `Penelitian ini bertujuan untuk memperoleh jawaban empiris yang terukur atas rumusan masalah mengenai ${konteksLabel} pada ${subjek}.`,
      },
    ],
    benefits: [
      {
        f0: `Memperkaya kajian teoretis dan pengembangan konsep bidang ${activeMajor}, khususnya mengenai ${fokus.toLowerCase()}, serta menjadi rujukan bagi studi berikutnya.`,
        f1: `Memberikan masukan operasional dan bahan evaluasi praktis bagi ${subjek} serta pemangku kepentingan terkait dalam menyikapi ${rawTitle.toLowerCase()}.`,
        draft: `Secara teoretis penelitian ini diharapkan memperluas rujukan ilmiah di bidang ${activeMajor}, sedangkan secara praktis hasilnya dapat menjadi acuan evaluatif bagi ${subjek}.`,
      },
    ],
    boundaries: [
      {
        f0: `Fokus kajian hanya mencakup ${fokus} dengan sasaran utama ${subjek} pada periode penelitian berjalan.`,
        f1: `Tidak membahas faktor lain di luar cakupan ${rawTitle.toLowerCase()} serta tidak menggeneralisasi hasil ke luar populasi ${subjek}.`,
        draft: `Agar pembahasan tetap tajam dan terkelola, ruang lingkup penelitian dibatasi pada ${fokus} dengan responden atau informan utama dari ${subjek}.`,
      },
    ],
    theory: [
      {
        f0: hasXY ? `${c.joinX}, ${c.yCore}, dan konsep pendukung bidang ${activeMajor}.` : `${rawTitle} dan konsep kunci dalam disiplin ilmu ${activeMajor}.`,
        f1: teoriRef,
        f2: `Literatur buku teks utama ${activeMajor} dan minimal 5 artikel jurnal terindeks 5 tahun terakhir terkait ${rawTitle.toLowerCase()}.`,
        draft: `Landasan teori pada penelitian ini memaparkan definisi konseptual, dimensi, dan indikator dari variabel atau tema utama dalam ${konteksLabel}.`,
      },
    ],
    prior: [
      {
        f0: `Minimal 3–5 artikel jurnal terbaru (5 tahun terakhir) bidang ${activeMajor} yang membahas ${rawTitle.toLowerCase()}.`,
        f1: `Perbandingan metode, objek studi, variabel yang digunakan, serta temuan utama dari peneliti terdahulu.`,
        f2: `Penelitian ini menghadirkan konteks spesifik pada ${subjek} sesuai kondisi terkini di bidang ${activeMajor}.`,
        draft: `Peninjauan penelitian terdahulu memetakan kesamaan konsep dan celah penelitian (research gap) yang membedakan studi mengenai ${rawTitle.toLowerCase()} ini dari kajian sebelumnya.`,
      },
    ],
    framework: [
      {
        f0: hasXY ? `${c.joinX} → ${c.yCoreL} pada ${subjek}.` : `Kondisi awal ${subjek} → pelaksanaan ${rawTitle.toLowerCase()} → capaian hasil bidang ${activeMajor}.`,
        f1: hasXY
          ? `Perubahan atau penguatan pada ${c.joinX} dihipotesiskan mendorong peningkatan ${c.yCoreL} secara terarah sesuai indikator teori.`
          : `Faktor pendorong dan kendala di lapangan membentuk alur implementasi ${rawTitle.toLowerCase()} yang dapat ditelaah melalui indikator teori ${activeMajor}.`,
        f2: teoriRef,
        draft: `Kerangka berpikir ini merumuskan alur logis keterkaitan antar konsep dalam ${konteksLabel} berdasarkan landasan teori dan studi terdahulu.`,
      },
    ],
    hypothesis: [
      {
        f0: hasXY
          ? `H1: Terdapat pengaruh atau keterkaitan positif antara ${xPertama} terhadap ${c.yCoreL} pada ${subjek}.`
          : `H1: Terdapat hubungan atau pengaruh positif antara faktor utama terhadap ${yUtama} pada ${subjek}.`,
        f1:
          hasXY && c.xs.length > 1
            ? `H2: Terdapat pengaruh atau kontribusi simultan ${c.joinX} terhadap ${c.yCoreL} pada ${subjek}.`
            : `H2: Faktor pendukung dan implementasi ${rawTitle.toLowerCase()} berperan signifikan terhadap ${yUtama} pada ${subjek}.`,
        draft: `Berdasarkan kajian teori dan kerangka berpikir di bidang ${activeMajor}, disusun dugaan sementara mengenai arah hubungan antarvariabel yang diuji.`,
      },
    ],
    design: [
      {
        f0: isQuan ? 'Pendekatan kuantitatif.' : isMix ? 'Pendekatan metode campuran (mixed methods).' : 'Pendekatan kualitatif.',
        f1: isQuan ? `Survei analitik-korelasional pada ${subjek}.` : isMix ? 'Explanatory sequential (survei diikuti wawancara mendalam).' : `Deskriptif kualitatif atau studi kasus terkait ${rawTitle.toLowerCase()}.`,
        draft: `Penelitian ini menerapkan pendekatan ${isQuan ? 'kuantitatif dengan desain survei' : isMix ? 'metode campuran' : 'kualitatif dengan desain deskriptif'} untuk menjawab pertanyaan penelitian tentang ${rawTitle.toLowerCase()} secara objektif.`,
      },
    ],
    location: [
      {
        f0: subjek,
        f1: 'Dilaksanakan selama ±2 bulan pada semester berjalan sesuai jadwal pengumpulan data.',
        draft: `Penelitian dilaksanakan pada lingkup ${subjek} selama periode berjalan karena karakteristik subjek sesuai dengan fokus ${konteksLabel}.`,
      },
    ],
    population: [
      {
        f0: `Seluruh ${subjek} yang terlibat atau berkaitan langsung dengan topik ${rawTitle.toLowerCase()}.`,
        f1: isQuan ? 'Sampel ditentukan menggunakan teknik probability atau purposive sampling sesuai kriteria populasi terjangkau.' : `Sampel representatif dari ${subjek} yang relevan dengan fokus penelitian.`,
        f2: isQuan ? 'Penyebaran kuesioner terstruktur berbasis skala Likert dan studi dokumentasi.' : 'Wawancara mendalam semi-terstruktur, observasi lapangan, dan studi dokumentasi.',
        draft: `Populasi dan sampel penelitian diarahkan secara spesifik pada ${subjek} dengan teknik pengumpulan data yang menjamin keterwakilan untuk kajian ${activeMajor}.`,
      },
    ],
    participants: [
      {
        f0: `Pihak utama atau pelaku langsung pada ${subjek} yang terlibat aktif dalam topik ${rawTitle.toLowerCase()}.`,
        f1: `Memiliki pengalaman langsung, memahami konteks ${rawTitle.toLowerCase()}, dan bersedia memberikan data melalui teknik purposive sampling.`,
        draft: `Informan penelitian dipilih secara purposif dari lingkup ${subjek} agar mampu memberikan informasi mendalam mengenai ${rawTitle.toLowerCase()}.`,
      },
    ],
    collection: [
      {
        f0: isQuan ? `Data primer berupa skor kuesioner dari ${subjek} dan data sekunder dokumentasi profil bidang ${activeMajor}.` : `Data primer berupa hasil wawancara dan observasi langsung pada ${subjek}, serta data sekunder dokumen terkait.`,
        f1: isQuan ? `Kuesioner terstruktur berbasis skala Likert dengan kisi-kisi indikator ${activeMajor}.` : 'Pedoman wawancara semi-terstruktur, lembar pencatatan observasi, dan daftar periksa dokumen.',
        draft: `Pengumpulan data dilakukan melalui instrumen yang dirancang sesuai indikator ${konteksLabel} agar seluruh pertanyaan penelitian terjawab akurat.`,
      },
    ],
    quality: [
      {
        f0: isQuan ? 'Uji validitas konstruk dan uji reliabilitas instrumen (Cronbach’s Alpha).' : 'Triangulasi sumber dan teknik serta member checking dengan informan.',
        f1: 'Menyampaikan lembar persetujuan partisipasi (informed consent), menjaga kerahasiaan identitas subjek, dan menggunakan data khusus untuk kepentingan riset akademik.',
        draft: `Kualitas dan etika penelitian dijaga melalui prosedur pemeriksaan data sesuai pendekatan ${isQuan ? 'kuantitatif' : 'kualitatif'} serta perlindungan penuh atas persetujuan partisipan di ${subjek}.`,
      },
    ],
    analysis: [
      {
        f0: isQuan ? 'Analisis statistik deskriptif dan inferensial (uji regresi atau analisis jalur) sesuai pendekatan kuantitatif.' : 'Analisis tematik interaktif (reduksi data, penyajian data, dan penarikan kesimpulan).',
        f1: isQuan ? 'Pemeriksaan kelengkapan data, skoring, uji asumsi klasik, uji hipotesis, dan penarikan kesimpulan.' : `Reduksi data transkrip wawancara, pengkodean tema, penyajian temuan ${subjek}, dan verifikasi simpulan.`,
        f2: isQuan ? 'SPSS atau SmartPLS dan Microsoft Excel untuk pengolahan statistik data.' : 'NVivo atau ATLAS.ti serta tabel pengkodean tematik.',
        draft: `Teknik analisis data disusun selaras dengan jenis data dan tujuan penelitian ${activeMajor} agar menghasilkan simpulan yang valid terhadap ${rawTitle.toLowerCase()}.`,
      },
    ],
    data:
      CHAPTERS.length >= 6 || (typeof susunanId === 'function' && susunanId() !== 'umum')
        ? [
            {
              f0: `Gambaran umum objek penelitian pada ${subjek} mencakup profil singkat, aktivitas utama, serta kondisi awal yang relevan dengan ${rawTitle.toLowerCase()}.`,
              f1: isQuan
                ? `Data penelitian yang terverifikasi dari ${subjek} dirangkum melalui sebaran responden, kelengkapan kuesioner, dan statistik deskriptif.`
                : `Data penelitian dari ${subjek} berupa transkrip wawancara, catatan observasi, dan dokumen pendukung telah terverifikasi.`,
              draft: `Bagian gambaran data memaparkan profil objek penelitian di ${subjek} serta deskripsi data yang diperoleh sebelum tahap analisis.`,
            },
          ]
        : [
            {
              f0: `Data penelitian aktual dikumpulkan dari ${subjek} sesuai topik ${rawTitle.toLowerCase()}.`,
              f1: `Karakteristik responden atau informan dikelompokkan berdasarkan latar peran, masa keterlibatan, dan profil relevan di ${subjek}.`,
              f2: isQuan
                ? 'Seluruh kuesioner yang terverifikasi dirangkum melalui distribusi frekuensi dan statistik deskriptif.'
                : 'Seluruh transkrip wawancara, catatan observasi, dan dokumen pendukung telah terverifikasi dan siap dikodekan.',
              draft: `Bagian gambaran data memaparkan karakteristik aktual partisipan dari ${subjek} serta kelengkapan data sebelum dilakukan pengujian atau analisis temuan.`,
            },
          ],
    results: [
      {
        f0: isQuan
          ? `Data diolah menggunakan analisis deskriptif dan pengujian statistik sesuai indikator variabel pada ${konteksLabel}.`
          : `Data wawancara dan observasi diolah melalui reduksi data serta kategorisasi tema terkait ${rawTitle.toLowerCase()}.`,
        f1: isQuan
          ? `Temuan utama memaparkan statistik deskriptif dan hasil pengujian hubungan/pengaruh pada ${konteksLabel} berdasarkan data yang diolah.`
          : `Temuan lapangan mengelompokkan pola utama, faktor pendukung, dan kendala terkait ${rawTitle.toLowerCase()} pada ${subjek}.`,
        f2: isQuan
          ? 'Ringkasan nilai signifikansi uji hipotesis, koefisien regresi, dan uji asumsi klasik sesuai keluaran analisis.'
          : '',
        draft: `Hasil penelitian menyajikan temuan nyata dari ${subjek} secara runtut mengikuti urutan rumusan masalah dengan dukungan data yang dapat ditelusuri.`,
      },
    ],
    discussion:
      CHAPTERS.length >= 6 || (typeof susunanId === 'function' && susunanId() !== 'umum')
        ? [
            {
              f0: `Temuan utama mengenai ${rawTitle.toLowerCase()} pada ${subjek} ditafsirkan sesuai fokus dan tujuan penelitian di bidang ${activeMajor}.`,
              f1: `Temuan empiris mengenai ${rawTitle.toLowerCase()} selaras dan memperjelas keterkaitannya dengan ${teoriRef.charAt(0).toLowerCase() + teoriRef.slice(1)}`,
              f2: `Dibandingkan dengan hasil penelitian terdahulu di bidang ${activeMajor} untuk menyoroti persamaan pola serta konteks baru di ${subjek}.`,
              draft: `Pembahasan menafsirkan makna temuan penelitian mengenai ${rawTitle.toLowerCase()} dengan mengaitkannya pada tujuan penelitian, landasan teori, serta studi terdahulu di bidang ${activeMajor}.`,
            },
          ]
        : [
            {
              f0: `Temuan empiris mengenai ${rawTitle.toLowerCase()} selaras dan memperjelas keterkaitannya dengan ${teoriRef.charAt(0).toLowerCase() + teoriRef.slice(1)}`,
              f1: `Dibandingkan dengan hasil penelitian terdahulu di bidang ${activeMajor} untuk menyoroti persamaan pola serta konteks baru di ${subjek}.`,
              draft: `Pembahasan menafsirkan temuan penelitian mengenai ${rawTitle.toLowerCase()} dengan mengaitkannya pada landasan teori dan hasil studi terdahulu di bidang ${activeMajor}.`,
            },
          ],
    conclusion: [
      {
        f0: `Temuan utama dari penelitian tentang ${konteksLabel} pada ${subjek} sesuai analisis Bab ${PARTS.results?.roman || 'IV'}.`,
        f1: `Menjawab setiap rumusan masalah mengenai ${rawTitle.toLowerCase()} berdasarkan bukti temuan penelitian secara ringkas dan objektif.`,
        draft: `Kesimpulan merangkum temuan utama serta jawaban inti atas seluruh rumusan masalah mengenai ${rawTitle.toLowerCase()} secara ringkas, objektif, dan konsisten dengan hasil penelitian.`,
      },
    ],
    recommendations: [
      {
        f0: `Rekomendasi praktis bagi pihak terkait pada ${subjek} dan pengelola bidang ${activeMajor}, serta saran pengembangan variabel atau metode bagi peneliti berikutnya berdasarkan temuan studi ini.`,
        draft: `Saran disusun berdasarkan hasil penelitian mengenai ${rawTitle.toLowerCase()} sebagai rekomendasi praktis bagi pihak di ${subjek} dan referensi studi lanjutan di bidang ${activeMajor}.`,
      },
    ],
    limitations: [
      {
        f0: `Kendala akses data, jadwal pengumpulan informasi di ${subjek}, serta keterbatasan sumber pendukung selama proses penelitian berlangsung.`,
        f1: `Keterbatasan metode penelitian pada pendekatan, instrumen, dan teknik analisis yang digunakan dalam mengkaji ${konteksLabel}.`,
        f2: `Ruang lingkup kajian dibatasi pada konteks ${subjek}, periode pengamatan tertentu, dan fokus variabel dalam ${rawTitle.toLowerCase()}.`,
        draft: `Penelitian ini mencatat kendala pelaksanaan, keterbatasan metode, dan batasan ruang lingkup pada ${subjek} agar penafsiran hasil tetap akurat serta proporsional.`,
      },
    ],
  };

  const list = presets[id] || [];
  const sample = list[variantIndex % Math.max(list.length, 1)] || {};
  const targetFields = {};
  p.fields.forEach((rawField, i) => {
    const label = rawField.split('|')[0];
    if (sample['f' + i]) {
      targetFields['f' + i] = sample['f' + i];
    } else {
      targetFields['f' + i] = `Isian awal Alerin untuk ${label} terkait ${rawTitle.toLowerCase()}.`;
    }
  });
  targetFields.draft =
    sample.draft ||
    `Contoh paragraf awal untuk bagian ${p.name.toLowerCase()} pada ${konteksLabel} yang dapat kamu kembangkan kembali.`;
  return targetFields;
}

async function applyBabBantuan(id, isRenew = false) {
  ensureGuide();
  const safeId = PARTS[id] && partApplies(id) ? id : 'background';
  const p = PARTS[safeId];
  const m = methodKind();
  const action = 'bab-bantuan-alerin';
  const token = ++bantuanAnimToken;

  setBantuanBtnState(action, true, 'Menyusun…');

  const fieldSpecs = p.fields.map((_, i) => ({
    id: `guide-${safeId}-${i}`,
    key: `f${i}`,
  }));
  fieldSpecs.push({ id: `guide-${safeId}-draft`, key: 'draft' });

  if (isRenew) {
    for (const spec of fieldSpecs) {
      const el = document.getElementById(spec.id);
      if (el) {
        el.value = '';
        const cnt = document.querySelector(`[data-count="${spec.id}"]`);
        const maxLen = el.getAttribute('maxlength') || '';
        if (cnt && maxLen) cnt.textContent = `0/${maxLen}`;
        if (typeof syncTextareaHeight === 'function') syncTextareaHeight(el);
      }
    }
  }

  for (const spec of fieldSpecs) {
    document.getElementById(spec.id)?.classList.add('is-ai-pending');
  }

  await new Promise(r => setTimeout(r, 880));
  if (token !== bantuanAnimToken) return;

  S.guide.bantuanUsed ??= {};
  S.guide.bantuanCount ??= {};
  const nextCount = isRenew ? Number(S.guide.bantuanCount[safeId] || 1) + 1 : 1;
  const generated = buildBabBantuanFields(safeId, p, m, nextCount - 1);
  if (isRenew) S.guide.fields[safeId] = {};
  S.guide.fields[safeId] = generated;
  S.guide.bantuanUsed[safeId] = true;
  S.guide.bantuanCount[safeId] = nextCount;
  persist();

  setBantuanBtnState(action, true, 'Mengisi kolom…');

  for (const spec of fieldSpecs) {
    if (token !== bantuanAnimToken) return;
    const el = document.getElementById(spec.id);
    if (el) el.classList.remove('is-ai-pending');
    const val = generated[spec.key] || '';
    if (el && val) {
      const dur = Math.min(950, Math.max(460, Math.round(val.length * 4.4)));
      await animateFieldStream(el, val, token, dur);
      await new Promise(r => setTimeout(r, 90));
    }
  }

  if (token !== bantuanAnimToken) return;
  setBantuanBtnState(action, false);
  toast(
    isRenew
      ? `Isian lama ${p.name} dihapus dan diperbarui dengan bantuan Alerin.`
      : `Contoh isian awal ${p.name} ditambahkan. Sesuaikan kembali dengan penelitianmu.`,
  );
}

const MAJOR_TOPIC_SETS = {
  manajemen: [
    {
      topic: 'Strategi pemasaran digital UMKM',
      phenomenon: 'Pelaku UMKM lokal mulai mengandalkan konten pendek dan iklan media sosial, namun tingkat konversi penjualan antarkanal digital masih belum konsisten.',
      location: 'Pelaku UMKM kuliner dan fesyen usia 20–35 tahun di perkotaan',
      idea: 'Bauran pemasaran digital dan Theory of Planned Behavior dengan pendekatan kuantitatif survei.',
    },
    {
      topic: 'Kepuasan kerja dan retensi karyawan',
      phenomenon: 'Tingginya pergantian tenaga kerja muda (Gen Z) membuat perusahaan mengevaluasi ulang fleksibilitas kerja, kompensasi, dan iklim organisasi.',
      location: 'Karyawan tetap sektor jasa berusia 21–30 tahun',
      idea: 'Model Social Exchange Theory dengan analisis regresi atau SEM-PLS.',
    },
    {
      topic: 'Keputusan pembelian di e-commerce',
      phenomenon: 'Fitur live shopping, ulasan pembeli, dan promo ongkir memengaruhi keputusan impulsif maupun terencana konsumen saat berbelanja daring.',
      location: 'Mahasiswa pengguna aktif lokapasar daring',
      idea: 'Model Stimulus-Organism-Response (SOR) dengan pendekatan kuantitatif korelasional.',
    },
    {
      topic: 'Efektivitas kepemimpinan transformasional',
      phenomenon: 'Perubahan target bisnis yang cepat menuntut gaya kepemimpinan adaptif untuk menjaga keterlibatan tim dan produktivitas kerja.',
      location: 'Karyawan tim operasional dan pemasaran perusahaan rintisan',
      idea: 'Teori kepemimpinan transformasional dengan pendekatan kuantitatif deskriptif-verifikatif.',
    },
  ],
  komunikasi: [
    {
      topic: 'Film sebagai media belajar',
      phenomenon: 'Kondisi konsumsi video pendek dan konten visual yang intensif pada audiens muda membuat film dokumenter dan pendek semakin sering dipakai sebagai sarana belajar mandiri.',
      location: 'Mahasiswa aktif usia 18–23 tahun di Kota Malang',
      idea: 'Teori pembelajaran multimedia (Cognitive Theory of Multimedia Learning) dengan pendekatan kualitatif deskriptif.',
    },
    {
      topic: 'Literasi informasi mahasiswa',
      phenomenon: 'Banyak mahasiswa masih mengandalkan ringkasan media sosial atau sumber sekunder tanpa memverifikasi keaslian referensi akademik saat menyusun tugas akhir.',
      location: 'Mahasiswa semester akhir perguruan tinggi',
      idea: 'Model literasi informasi ACRL dengan metode survei kuantitatif.',
    },
    {
      topic: 'Komunikasi kesehatan digital',
      phenomenon: 'Penyebaran informasi kesehatan melalui konten pendek di media sosial memicu perbedaan pemahaman antara informasi berbasis bukti dan opini populer.',
      location: 'Pengguna aktif Instagram dan TikTok usia 18–25 tahun',
      idea: 'Health Belief Model dengan pendekatan kuantitatif korelasional.',
    },
    {
      topic: 'Pengalaman audiens media sosial',
      phenomenon: 'Paparan algoritma konten video pendek secara berulang menimbulkan kejenuhan informasi (social media fatigue) dan memengaruhi pola konsumsi konten audiens muda.',
      location: 'Pengguna aktif TikTok dan Instagram Reels usia 18–25 tahun',
      idea: 'Uses and Gratifications Theory dengan metode kualitatif fenomenologi.',
    },
  ],
  akuntansi: [
    {
      topic: 'Kualitas laporan keuangan UMKM',
      phenomenon: 'Banyak UMKM masih mencampur keuangan pribadi dan usaha sehingga penyusunan laporan sesuai SAK EMKM belum berjalan optimal.',
      location: 'Pemilik dan pengelola UMKM terdaftar binaan daerah',
      idea: 'Evaluasi kepatuhan SAK EMKM dan literasi akuntansi dengan metode kualitatif atau regresi.',
    },
    {
      topic: 'Tata kelola dan nilai perusahaan',
      phenomenon: 'Investor semakin memperhatikan praktik Good Corporate Governance dan keterbukaan ESG dalam menilai stabilitas kinerja jangka panjang.',
      location: 'Perusahaan manufaktur terdaftar di Bursa Efek Indonesia',
      idea: 'Agency Theory menggunakan analisis data panel laporan tahunan.',
    },
    {
      topic: 'Determinan kepatuhan pajak digital',
      phenomenon: 'Penerapan sistem pelaporan pajak elektronik mempermudah administrasi, namun tingkat kepatuhan wajib pajak orang pribadi dan UMKM masih bervariasi.',
      location: 'Wajib pajak UMKM pengguna layanan Coretax / e-Filing',
      idea: 'Technology Acceptance Model dan Theory of Planned Behavior.',
    },
    {
      topic: 'Audit internal dan pencegahan fraud',
      phenomenon: 'Transaksi digital bervolume tinggi menuntut pengendalian internal dan audit berkelanjutan guna menekan risiko kecurangan pelaporan.',
      location: 'Divisi keuangan dan auditor internal perusahaan jasa keuangan',
      idea: 'Fraud Hexagon Theory dengan pendekatan studi kasus atau survei.',
    },
  ],
  hukum: [
    {
      topic: 'Perlindungan hukum konsumen e-commerce',
      phenomenon: 'Kasus barang tidak sesuai deskripsi dan sulitnya pengembalian dana masih sering merugikan pembeli di transaksi lokapasar daring.',
      location: 'Konsumen platform e-commerce dan regulasi UU Perlindungan Konsumen',
      idea: 'Pendekatan yuridis normatif-empiris terkait tanggung jawab pelaku usaha dan platform.',
    },
    {
      topic: 'Penegakan hukum kejahatan siber',
      phenomenon: 'Modus penipuan rekayasa sosial dan peretasan akun perbankan digital terus meningkat dan menantang pembuktian di peradilan.',
      location: 'Perkara tindak pidana siber pada lingkup hukum pidana Indonesia',
      idea: 'Kajian UU ITE dan UU PDP dengan metode penelitian hukum normatif.',
    },
    {
      topic: 'Perlindungan data pribadi digital',
      phenomenon: 'Kebocoran data pengguna di aplikasi pinjaman dan layanan daring menuntut kepastian mekanisme ganti rugi serta kepatuhan pengendali data.',
      location: 'Penyelenggara sistem elektronik dan pengguna aplikasi layanan keuangan',
      idea: 'Analisis implementasi UU Pelindungan Data Pribadi di Indonesia.',
    },
    {
      topic: 'Sengketa transaksi elektronik',
      phenomenon: 'Ketidaksesuaian kontrak baku digital sering menimbulkan sengketa perdata yang membutuhkan mekanisme penyelesaian sengketa daring yang cepat.',
      location: 'Putusan BPSK atau pengadilan terkait sengketa niaga elektronik',
      idea: 'Pendekatan perundang-undangan (statute approach) dan studi putusan.',
    },
  ],
  psikologi: [
    {
      topic: 'Burnout akademik pada mahasiswa',
      phenomenon: 'Beban tugas akhir, tuntutan kemandirian, dan ketidakpastian kelulusan memicu kelelahan emosional serta penurunan efikasi diri mahasiswa tingkat akhir.',
      location: 'Mahasiswa tingkat akhir yang sedang menyusun skripsi',
      idea: 'Skala Maslach Burnout Inventory dengan pendekatan kuantitatif korelasional.',
    },
    {
      topic: 'Kesejahteraan psikologis pekerja muda',
      phenomenon: 'Budaya selalu terhubung secara digital di dunia kerja mengaburkan batas jam istirahat dan memengaruhi kepuasan hidup pekerja muda.',
      location: 'Pekerja muda usia 22–30 tahun pada lingkungan kerja hibrida',
      idea: 'Psychological Well-Being Scale Ryff dengan analisis regresi mediasi.',
    },
    {
      topic: 'Regulasi emosi pengguna media sosial',
      phenomenon: 'Paparan perbandingan sosial dan komentar negatif di platform digital kerap memicu kecemasan serta fluktuasi suasana hati pada dewasa awal.',
      location: 'Pengguna aktif media sosial usia 18–25 tahun',
      idea: 'Emotion Regulation Questionnaire dan Fear of Missing Out Scale.',
    },
    {
      topic: 'Dukungan sosial dan stres akademik',
      phenomenon: 'Kehadiran dukungan teman sebaya dan keluarga berperan menjaga resiliensi mahasiswa saat menghadapi hambatan revisi tugas akhir.',
      location: 'Mahasiswa perguruan tinggi negeri dan swasta',
      idea: 'Multidimensional Scale of Perceived Social Support (MSPSS).',
    },
  ],
  informatika: [
    {
      topic: 'Deteksi sentimen ulasan produk digital',
      phenomenon: 'Banyaknya ulasan berbahasa gaul dan campuran pada aplikasi belanja membuat klasifikasi opini otomatis masih sering keliru memetakan sentimen.',
      location: 'Dataset ulasan pengguna aplikasi atau lokapasar berbahasa Indonesia',
      idea: 'Perbandingan model IndoBERT dan SVM pada analisis sentimen aspek.',
    },
    {
      topic: 'Sistem rekomendasi berbasis preferensi',
      phenomenon: 'Masalah cold-start pada pengguna baru menurunkan relevansi rekomendasi konten atau materi belajar pada platform edukasi.',
      location: 'Data interaksi pengguna platform pembelajaran atau katalog digital',
      idea: 'Hybrid Collaborative Filtering berbasis konten dan evaluasi metrik NDCG/RMSE.',
    },
    {
      topic: 'Klasifikasi citra untuk deteksi kualitas',
      phenomenon: 'Pemeriksaan visual secara manual memakan waktu dan rentan tidak konsisten, sehingga diperlukan model pengenalan citra yang ringan dan akurat.',
      location: 'Dataset citra produk pertanian, medis, atau manufaktur terbuka',
      idea: 'Arsitektur Convolutional Neural Network (MobileNet/EfficientNet) dengan augmentasi data.',
    },
    {
      topic: 'Keamanan autentikasi aplikasi web modern',
      phenomenon: 'Celah pada manajemen sesi dan validasi token masih menjadi titik rawan pengambilalihan akun pada aplikasi berbasis API.',
      location: 'Aplikasi web berbasis arsitektur REST API / Single Page Application',
      idea: 'Evaluasi OWASP Top 10 dan implementasi mitigasi autentikasi berbasis token aman.',
    },
  ],
  sistemInformasi: [
    {
      topic: 'Evaluasi usability sistem informasi kampus',
      phenomenon: 'Mahasiswa kerap mengalami kebingungan alur pengisian KRS dan pelaporan nilai pada portal akademik saat masa akses tinggi.',
      location: 'Mahasiswa pengguna sistem informasi akademik perguruan tinggi',
      idea: 'System Usability Scale (SUS) dan evaluasi heuristik antarmuka.',
    },
    {
      topic: 'Adopsi aplikasi layanan publik digital',
      phenomenon: 'Walaupun layanan kependudukan sudah tersedia secara daring, sebagian masyarakat masih kembali mengurus berkas secara manual.',
      location: 'Masyarakat pengguna aplikasi layanan pemerintah daerah',
      idea: 'Model UTAUT2 untuk menganalisis niat dan perilaku penggunaan.',
    },
    {
      topic: 'Dashboard pemantauan kinerja operasional',
      phenomenon: 'Data penjualan dan stok yang tersebar di banyak spreadsheet menghambat pengambilan keputusan harian manajer operasional.',
      location: 'Perusahaan distribusi atau UMKM skala menengah',
      idea: 'Perancangan Business Intelligence Dashboard berbasis KPI terstruktur.',
    },
    {
      topic: 'Kualitas layanan aplikasi mobile pelanggan',
      phenomenon: 'Gangguan sinkronisasi status pesanan memengaruhi kepercayaan dan tingkat penggunaan ulang aplikasi layanan pelanggan.',
      location: 'Pengguna aktif aplikasi layanan konsumen selama minimal 3 bulan',
      idea: 'Model DeLone & McLean IS Success untuk mengukur kepuasan pengguna.',
    },
  ],
  pendidikan: [
    {
      topic: 'Media pembelajaran interaktif di kelas',
      phenomenon: 'Penyampaian materi abstrak secara ceramah satu arah membuat partisipasi siswa menurun selama jam pelajaran berlangsung.',
      location: 'Siswa sekolah dasar/menengah pada mata pelajaran inti',
      idea: 'Penelitian pengembangan (R&D) model ADDIE atau kuasi-eksperimen.',
    },
    {
      topic: 'Motivasi belajar siswa era digital',
      phenomenon: 'Kebiasaan menggunakan gawai di luar kelas berpotensi mengalihkan fokus belajar jika tidak diimbangi strategi pengajaran aktif.',
      location: 'Peserta didik kelas V–IX pada sekolah mitra',
      idea: 'Penerapan gamifikasi pembelajaran dengan metode eksperimen pretest-posttest.',
    },
    {
      topic: 'Strategi pembelajaran berbasis proyek',
      phenomenon: 'Kemampuan berpikir kritis dan kolaborasi siswa perlu dilatih melalui proyek kontekstual yang dekat dengan masalah sehari-hari.',
      location: 'Kelas pembelajaran aktif menggunakan Kurikulum Merdeka',
      idea: 'Project-Based Learning (PjBL) dengan pendekatan Penelitian Tindakan Kelas.',
    },
    {
      topic: 'Literasi numerasi dan pemahaman siswa',
      phenomenon: 'Siswa sering mampu menghitung rumus prosedural, namun kesulitan memahami soal cerita kontekstual yang membutuhkan penalaran.',
      location: 'Peserta didik jenjang sekolah dasar atau menengah pertama',
      idea: 'Analisis kesalahan pemecahan masalah berbasis indikator literasi numerasi.',
    },
  ],
  publik: [
    {
      topic: 'Kualitas pelayanan publik berbasis digital',
      phenomenon: 'Digitalisasi layanan perizinan dan administrasi warga masih menghadapi kendala kecepatan respons serta kesenjangan literasi digital pengguna.',
      location: 'Kantor pelayanan publik daerah dan warga pengguna layanan',
      idea: 'Dimensi kualitas layanan e-GovQual dengan pendekatan deskriptif kualitatif atau survei.',
    },
    {
      topic: 'Implementasi kebijakan smart city daerah',
      phenomenon: 'Integrasi data antarinstansi pemerintah daerah belum sepenuhnya berjalan selaras sehingga beberapa aplikasi daerah berjalan terpisah.',
      location: 'Organisasi perangkat daerah pengelola layanan kota cerdas',
      idea: 'Model implementasi kebijakan Edward III atau Van Meter & Van Horn.',
    },
    {
      topic: 'Partisipasi publik dalam kebijakan lokal',
      phenomenon: 'Keterlibatan warga dalam musyawarah perencanaan pembangunan belum merata sehingga usulan prioritas sering didominasi kelompok tertentu.',
      location: 'Pemerintah kelurahan/kecamatan dan forum masyarakat lokal',
      idea: 'Analisis tata kelola kolaboratif (Collaborative Governance).',
    },
    {
      topic: 'Transparansi tata kelola pemerintahan daerah',
      phenomenon: 'Keterbukaan informasi anggaran di portal resmi daerah masih bervariasi kemudahannya bagi publik untuk dipantau dan dievaluasi.',
      location: 'Portal keterbukaan informasi publik pemerintah daerah',
      idea: 'Kajian akuntabilitas publik dan evaluasi keterbukaan informasi.',
    },
  ],
  ekonomi: [
    {
      topic: 'Inklusi keuangan dan pertumbuhan UMKM',
      phenomenon: 'Akses pembiayaan formal dan penggunaan QRIS memperluas pencatatan transaksi usaha mikro, namun dampaknya terhadap pendapatan bervariasi.',
      location: 'Pelaku usaha mikro dan kecil sektor perdagangan',
      idea: 'Analisis ekonometrika regresi berganda atau data panel wilayah.',
    },
    {
      topic: 'Adopsi layanan keuangan syariah digital',
      phenomenon: 'Pertumbuhan pengguna muda mobile banking syariah terus naik, namun preferensi fitur transaksi harian masih bersaing ketat dengan bank konvensional.',
      location: 'Nasabah generasi muda pengguna perbankan syariah digital',
      idea: 'Analisis kepatuhan prinsip syariah, kepercayaan, dan niat adopsi.',
    },
    {
      topic: 'Dampak ekonomi pariwisata lokal',
      phenomenon: 'Pengembangan desa wisata meningkatkan kunjungan wisatawan, namun distribusi manfaat ekonomi ke masyarakat sekitar belum sepenuhnya merata.',
      location: 'Pelaku usaha wisata dan pengelola desa wisata setempat',
      idea: 'Analisis multiplier effect dan pemberdayaan ekonomi lokal.',
    },
    {
      topic: 'Efisiensi pembiayaan usaha mikro daerah',
      phenomenon: 'Fluktuasi biaya bahan baku dan akses kredit modal kerja memengaruhi ketahanan margin usaha kecil di daerah.',
      location: 'UMKM binaan lembaga keuangan mikro daerah',
      idea: 'Pendekatan kuantitatif pengaruh modal kerja dan literasi keuangan.',
    },
  ],
  bisnisDigital: [
    {
      topic: 'Optimasi konten pendek untuk konversi',
      phenomenon: 'Tingginya penayangan video promosi belum selalu berbanding lurus dengan tingkat klik keranjang dan pembelian pelanggan.',
      location: 'Pengguna aktif social commerce usia 18–30 tahun',
      idea: 'Content Marketing Funnel dan AIDA dengan pendekatan kuantitatif.',
    },
    {
      topic: 'Pengalaman pelanggan di aplikasi belanja',
      phenomenon: 'Desain navigasi, kejelasan biaya pengiriman, dan kecepatan checkout menentukan tingkat pengabaian keranjang belanja daring.',
      location: 'Pengguna aktif aplikasi retail dan lokapasar',
      idea: 'Customer Experience Quality dan analisis jalur (path analysis).',
    },
    {
      topic: 'Model bisnis platform commerce lokal',
      phenomenon: 'Platform agregator produk lokal menghadapi tantangan menjaga loyalitas mitra penjual sekaligus efisiensi subsidi promo.',
      location: 'Mitra penjual dan pengelola bisnis digital lokal',
      idea: 'Analisis Business Model Canvas dan strategi pertumbuhan berkelanjutan.',
    },
    {
      topic: 'Retensi pelanggan bisnis berlangganan',
      phenomenon: 'Banyak pengguna berhenti memperpanjang layanan digital setelah masa promo awal berakhir akibat persepsi nilai manfaat yang menurun.',
      location: 'Pelanggan layanan berlangganan digital di Indonesia',
      idea: 'Customer Perceived Value dan analisis faktor churn.',
    },
  ],
  kesehatan: [
    {
      topic: 'Edukasi gizi seimbang pada remaja',
      phenomenon: 'Kebiasaan konsumsi minuman manis dan makanan siap saji di kalangan pelajar meningkatkan risiko gangguan status gizi sejak usia muda.',
      location: 'Siswa sekolah menengah atau mahasiswa tahun pertama',
      idea: 'Intervensi edukasi media visual dengan desain pretest-posttest.',
    },
    {
      topic: 'Faktor kepatuhan pasien dalam pengobatan',
      phenomenon: 'Lupa jadwal minum obat dan kurangnya pemahaman durasi terapi sering menurunkan keberhasilan pengendalian penyakit kronis.',
      location: 'Pasien rawat jalan fasilitas kesehatan tingkat pertama',
      idea: 'Health Belief Model dengan pendekatan kuantitatif analitik.',
    },
    {
      topic: 'Perilaku hidup bersih lingkungan kampus',
      phenomenon: 'Tingkat pengetahuan mengenai kebersihan lingkungan tidak selalu diikuti oleh praktik konsisten di area fasilitas umum.',
      location: 'Mahasiswa aktif pada lingkungan asrama atau kampus',
      idea: 'Hubungan pengetahuan dan sikap terhadap praktik PHBS (cross-sectional).',
    },
    {
      topic: 'Mutu pelayanan kesehatan fasilitas primer',
      phenomenon: 'Waktu tunggu pelayanan dan kejelasan komunikasi tenaga kesehatan menjadi penentu utama kepuasan pasien di puskesmas.',
      location: 'Pasien pengguna layanan rawat jalan puskesmas',
      idea: 'Metode SERVQUAL dan Importance-Performance Analysis (IPA).',
    },
  ],
  farmasi: [
    {
      topic: 'Kepatuhan swamedikasi obat bebas',
      phenomenon: 'Masyarakat sering membeli obat bebas tanpa membaca aturan pakai atau memahami potensi interaksi obat secara tepat.',
      location: 'Pasien pengunjung apotek komunitas',
      idea: 'Evaluasi tingkat pengetahuan dan rasionalitas swamedikasi.',
    },
    {
      topic: 'Formulasi sediaan bahan alam lokal',
      phenomenon: 'Ekstrak tanaman herbal lokal berpotensi menjadi sediaan topikal atau oral yang stabil apabila formulasi dan basisnya terstandar.',
      location: 'Pengujian laboratorium formulasi farmasetika skala penelitian',
      idea: 'Uji mutu fisik, stabilitas sediaan, dan aktivitas ekstrak bahan alam.',
    },
    {
      topic: 'Evaluasi penggunaan antibiotik rasional',
      phenomenon: 'Penggunaan antibiotik yang tidak tepat indikasi dan durasi meningkatkan risiko resistensi mikroba di masyarakat.',
      location: 'Rekam resep pasien di fasilitas pelayanan kesehatan',
      idea: 'Evaluasi kualitatif menggunakan metode Gyssens atau ATC/DDD.',
    },
    {
      topic: 'Kepatuhan konsumsi obat pasien kronis',
      phenomenon: 'Terapi jangka panjang menuntut pendampingan apoteker agar pasien memahami efek samping serta jadwal minum obat.',
      location: 'Pasien hipertensi atau diabetes melitus rawat jalan',
      idea: 'Kuesioner kepatuhan MMAS-8 dengan pendekatan analitik korelasional.',
    },
  ],
  teknikSipilArsitektur: [
    {
      topic: 'Efisiensi material konstruksi ramah lingkungan',
      phenomenon: 'Kebutuhan konstruksi berbiaya efisien mendorong pemanfaatan material alternatif serta limbah industri sebagai campuran beton.',
      location: 'Pengujian kuat tekan dan mutu material di laboratorium struktur',
      idea: 'Eksperimen variasi komposisi campuran ramah lingkungan sesuai SNI.',
    },
    {
      topic: 'Evaluasi kapasitas drainase kawasan padat',
      phenomenon: 'Pertumbuhan kawasan terbangun mempercepat aliran limpasan permukaan sehingga saluran drainase eksisting kerap meluap saat hujan lebat.',
      location: 'Sub-sistem jaringan drainase kawasan perkotaan',
      idea: 'Simulasi hidrologi-hidrolika curah hujan rencana dengan SWMM/HEC-RAS.',
    },
    {
      topic: 'Perencanaan ruang terbuka hijau perkotaan',
      phenomenon: 'Berkurangnya tutupan vegetasi di pusat kota memicu efek pulau bahang perkotaan serta menurunnya kenyamanan termal warga.',
      location: 'Kawasan koridor perkotaan atau taman publik daerah',
      idea: 'Analisis kebutuhan ruang terbuka hijau dan kualitas mikroklimat.',
    },
    {
      topic: 'Desain bangunan hemat energi tropis',
      phenomenon: 'Desain selubung bangunan yang kurang memperhatikan orientasi matahari meningkatkan beban pendinginan udara dalam ruang.',
      location: 'Bangunan fasilitas pendidikan atau kantor skala menengah',
      idea: 'Evaluasi pencahayaan alami dan ventilasi silang berbasis simulasi termal.',
    },
  ],
  teknikIndustriRekayasa: [
    {
      topic: 'Optimalisasi alur produksi dan mutu',
      phenomenon: 'Tingginya waktu tunggu antarstasiun kerja serta tingkat cacat produk menurunkan kapasitas produksi harian lini pabrik.',
      location: 'Lini produksi industri manufaktur skala kecil atau menengah',
      idea: 'Pendekatan Lean Manufacturing dan Seven Tools pengendalian kualitas.',
    },
    {
      topic: 'Sistem pemantauan energi berbasis IoT',
      phenomenon: 'Pemborosan konsumsi daya sering tidak terdeteksi karena pencatatan beban listrik peralatan masih dilakukan secara manual berkala.',
      location: 'Prototipe pemantauan beban daya fasilitas gedung atau laboratorium',
      idea: 'Perancangan sensor monitoring real-time dan analisis efisiensi daya.',
    },
    {
      topic: 'Analisis risiko keselamatan kerja industri',
      phenomenon: 'Aktivitas operasional alat berat dan proses kimia memiliki potensi bahaya kerja yang perlu dipetakan langkah mitigasinya.',
      location: 'Area kerja bengkel produksi atau unit utilitas industri',
      idea: 'Metode HIRARC (Hazard Identification, Risk Assessment, and Risk Control).',
    },
    {
      topic: 'Efisiensi proses dan pengurangan limbah',
      phenomenon: 'Sisa material proses yang belum dikelola sistematis meningkatkan biaya produksi sekaligus berdampak pada lingkungan.',
      location: 'Proses operasional industri pengolahan bahan atau manufaktur',
      idea: 'Value Stream Mapping dan evaluasi efisiensi sumber daya produksi.',
    },
  ],
  dkvSeniMedia: [
    {
      topic: 'Perancangan identitas visual UMKM lokal',
      phenomenon: 'Banyak produk lokal berkualitas belum memiliki kemasan dan identitas merek konsisten sehingga kalah bersaing di rak ritel.',
      location: 'UMKM produk lokal binaan kota atau komunitas kreatif',
      idea: 'Metode Design Thinking untuk perancangan identitas visual dan kemasan.',
    },
    {
      topic: 'Antarmuka aplikasi ramah pengguna muda',
      phenomenon: 'Struktur menu yang terlalu padat dan inkonsistensi tipografi membuat pengguna baru cepat meninggalkan aplikasi edukasi atau layanan.',
      location: 'Pengguna target usia 18–25 tahun untuk aplikasi mobile',
      idea: 'Pendekatan User-Centered Design dengan uji Usability Testing.',
    },
    {
      topic: 'Media kampanye visual isu lingkungan',
      phenomenon: 'Pesan kampanye pengurangan plastik sering lewat begitu saja apabila visualisasinya kurang menggugah kebiasaan audiens urban.',
      location: 'Audiens muda di ruang publik kota dan media sosial visual',
      idea: 'Analisis semiotika visual dan perancangan media kampanye sosial terpadu.',
    },
    {
      topic: 'Animasi pendek sebagai media edukasi',
      phenomenon: 'Informasi kompleks sulit dicerna bila hanya disajikan lewat teks panjang sehingga diperlukan penceritaan visual yang ringkas.',
      location: 'Siswa atau audiens muda pengguna konten edukasi digital',
      idea: 'Perancangan motion graphic dengan uji efektivitas pemahaman audiens.',
    },
  ],
  sosialBudaya: [
    {
      topic: 'Perubahan interaksi sosial komunitas digital',
      phenomenon: 'Aktivitas komunitas kini banyak berpindah ke grup daring dan memengaruhi solidaritas serta cara penyelesaian konflik antaranggota.',
      location: 'Komunitas hobi atau warga aktif pada platform digital',
      idea: 'Pendekatan kualitatif studi etnografi digital atau sosiologi komunikasi.',
    },
    {
      topic: 'Pola adaptasi sosial mahasiswa perantau',
      phenomenon: 'Perbedaan budaya lokal dan tuntutan kemandirian memengaruhi proses adaptasi sosial mahasiswa tahun pertama di kota tujuan.',
      location: 'Mahasiswa perantau semester awal di perguruan tinggi',
      idea: 'Teori adaptasi lintas budaya dengan metode wawancara mendalam.',
    },
    {
      topic: 'Pelestarian tradisi budaya era modern',
      phenomenon: 'Minat generasi muda terhadap kesenian dan upacara adat cenderung menurun di tengah gempuran hiburan digital global.',
      location: 'Komunitas adat, sanggar budaya, dan generasi muda setempat',
      idea: 'Pendekatan kualitatif deskriptif mengenai strategi pewarisan budaya.',
    },
    {
      topic: 'Modal sosial dalam pemberdayaan warga',
      phenomenon: 'Keberhasilan program ekonomi atau lingkungan berbasis masyarakat sangat bergantung pada kepercayaan dan jejaring antarwarga.',
      location: 'Kelompok swadaya masyarakat dan tokoh penggerak lingkungan',
      idea: 'Konsep modal sosial Putnam/Bourdieu dengan pendekatan studi kasus.',
    },
  ],
  sastraBahasa: [
    {
      topic: 'Representasi nilai budaya karya sastra',
      phenomenon: 'Karya sastra modern mengangkat dinamika identitas dan nilai sosial masyarakat yang berubah di tengah arus globalisasi.',
      location: 'Novel, antologi cerpen, atau naskah drama pilihan',
      idea: 'Pendekatan sosiologi sastra dan analisis strukturalisme teks.',
    },
    {
      topic: 'Analisis wacana pada berita daring',
      phenomenon: 'Pemilihan diksi dan pembingkaian judul berita daring memengaruhi cara pembaca memahami isu sosial atau kebijakan publik.',
      location: 'Korpus artikel berita daring nasional pada periode isu tertentu',
      idea: 'Analisis Wacana Kritis (Fairclough / Van Dijk) secara deskriptif-kualitatif.',
    },
    {
      topic: 'Strategi penerjemahan ungkapan idiomatis',
      phenomenon: 'Penerjemahan teks budaya atau subtitel film sering menghadapi kendala mempertahankan nuansa makna idiom bahasa sumber ke sasaran.',
      location: 'Teks terjemahan buku, artikel, atau takarir karya audiovisual',
      idea: 'Klasifikasi teknik penerjemahan Molina-Albir dan uji keberterimaan makna.',
    },
    {
      topic: 'Gaya bahasa persuasif kampanye digital',
      phenomenon: 'Penggunaan tuturan persuasif, metafora, dan tindak tutur di media sosial membentuk daya tarik tersendiri bagi audiens target.',
      location: 'Konten teks kampanye merek atau edukasi publik berbahasa terkait',
      idea: 'Kajian pragmatik tindak tutur ilokusi dan gaya bahasa retoris.',
    },
  ],
  agro: [
    {
      topic: 'Pemasaran hasil pertanian secara digital',
      phenomenon: 'Petani lokal masih bergantung pada rantai tengkulak panjang sehingga margin keuntungan di tingkat produsen cenderung tipis.',
      location: 'Kelompok tani dan pelaku agribisnis komoditas unggulan daerah',
      idea: 'Analisis saluran pemasaran, farmer’s share, dan integrasi pasar digital.',
    },
    {
      topic: 'Efisiensi rantai pasok komoditas lokal',
      phenomenon: 'Susut pascapanen dan keterlambatan distribusi menurunkan mutu produk segar sebelum sampai ke konsumen akhir.',
      location: 'Pelaku distribusi dan gudang komoditas pertanian/perikanan daerah',
      idea: 'Evaluasi kinerja rantai pasok (Supply Chain Performance) dan nilai tambah.',
    },
    {
      topic: 'Adopsi teknologi budidaya berkelanjutan',
      phenomenon: 'Biaya input dan kekhawatiran risiko hasil membuat sebagian petani ragu mengadopsi metode pemupukan ramah lingkungan atau irigasi hemat air.',
      location: 'Petani atau pembudidaya aktif di sentra produksi wilayah',
      idea: 'Faktor persepsi manfaat dan pendampingan penyuluh dalam adopsi inovasi.',
    },
    {
      topic: 'Nilai tambah produk olahan hasil tani',
      phenomenon: 'Penjualan bahan mentah tanpa pengolahan rentan menghadapi anjloknya harga saat musim panen raya tiba.',
      location: 'Unit pengolahan mikro hasil pertanian, perikanan, atau peternakan',
      idea: 'Analisis kelayakan finansial (R/C ratio) dan metode nilai tambah Hayami.',
    },
  ],
  mipa: [
    {
      topic: 'Pemodelan prediktif data deret waktu',
      phenomenon: 'Fluktuasi data historis yang dipengaruhi tren musiman membutuhkan model prediksi akurat dengan tingkat galat paling rendah.',
      location: 'Dataset deret waktu keuangan, iklim, atau konsumsi energi terbuka',
      idea: 'Perbandingan performa metode statistik (ARIMA/SARIMA) dan pembelajaran mesin.',
    },
    {
      topic: 'Keragaman hayati kawasan konservasi',
      phenomenon: 'Perubahan tata guna lahan di sekitar kawasan lindung berpotensi memengaruhi komposisi spesies dan kelestarian habitat alami.',
      location: 'Kawasan hutan konservasi, taman nasional, atau ekosistem pesisir',
      idea: 'Pengukuran indeks keanekaragaman spesies Shannon-Wiener dan analisis habitat.',
    },
    {
      topic: 'Uji kualitas air dan cemaran',
      phenomenon: 'Aktivitas domestik dan industri di sekitar daerah aliran sungai dapat mengubah parameter fisika-kimia air di atas ambang baku mutu.',
      location: 'Titik sampel perairan sungai atau muara setempat',
      idea: 'Analisis parameter laboratorium fisika-kimia dan penentuan status mutu air.',
    },
    {
      topic: 'Optimasi metode analisis sampel',
      phenomenon: 'Pengukuran kadar senyawa aktif atau polutan memerlukan validasi metode yang sensitif, presisi, serta efisien penggunaan reagen.',
      location: 'Pengujian sampel skala laboratorium riset',
      idea: 'Validasi parameter linearitas, akurasi, presisi, LOD, dan LOQ.',
    },
  ],
};

function majorTopicGroupKey(majorRaw) {
  const m = String(majorRaw || '').toLowerCase().trim();
  if (!m) return 'manajemen';
  if (/akuntansi|keuangan|\bperbankan\b/.test(m) && !/syariah/.test(m)) return 'akuntansi';
  if (/syariah|ekonomi/.test(m)) return 'ekonomi';
  if (/bisnis digital|administrasi bisnis|kewirausahaan/.test(m)) return 'bisnisDigital';
  if (/manajemen/.test(m)) return 'manajemen';
  if (/hukum|kriminologi/.test(m)) return 'hukum';
  if (/psikologi|bimbingan konseling/.test(m)) return 'psikologi';
  if (/komunikasi|penyiaran/.test(m)) return 'komunikasi';
  if (/sistem informasi|perpustakaan/.test(m)) return 'sistemInformasi';
  if (/informatika|komputer|data science|kecerdasan buatan|cyber/.test(m)) return 'informatika';
  if (/pgsd|pendidikan|keguruan|paud/.test(m)) return 'pendidikan';
  if (/administrasi negara|administrasi publik|ilmu politik|hubungan internasional|pemerintahan/.test(m)) return 'publik';
  if (/farmasi/.test(m)) return 'farmasi';
  if (/kesehatan|gizi|kedokteran|keperawatan|kebidanan/.test(m)) return 'kesehatan';
  if (/sipil|arsitektur|perencanaan wilayah/.test(m)) return 'teknikSipilArsitektur';
  if (/teknik/.test(m)) return 'teknikIndustriRekayasa';
  if (/dkv|desain|seni|multimedia|animasi|musik/.test(m)) return 'dkvSeniMedia';
  if (/sosiologi|antropologi|sejarah/.test(m)) return 'sosialBudaya';
  if (/sastra|bahasa/.test(m)) return 'sastraBahasa';
  if (/agribisnis|agroteknologi|pertanian|peternakan|perikanan|kehutanan|kelautan/.test(m)) return 'agro';
  if (/biologi|kimia|fisika|matematika|statistika/.test(m)) return 'mipa';
  return '';
}

function buildFallbackPresetsForMajor(majorName) {
  const m = String(majorName || 'Program Studi').trim() || 'Program Studi';
  return [
    {
      topic: `Inovasi layanan bidang ${m}`,
      phenomenon: `Perkembangan kebutuhan pengguna dan standar profesional menuntut pembaruan cara kerja serta kualitas layanan di bidang ${m}.`,
      location: `Praktisi atau mahasiswa aktif program studi ${m}`,
      idea: `Pendekatan kualitatif deskriptif atau survei evaluasi praktik di bidang ${m}.`,
    },
    {
      topic: `Transformasi digital praktik ${m}`,
      phenomenon: `Pemanfaatan teknologi digital mulai mengubah alur kerja utama di bidang ${m}, namun tingkat kesiapan penggunanya masih beragam.`,
      location: `Organisasi atau unit layanan yang menerapkan praktik ${m}`,
      idea: `Analisis faktor adopsi teknologi serta dampaknya terhadap efisiensi kinerja.`,
    },
    {
      topic: `Analisis kinerja bidang ${m}`,
      phenomenon: `Masih terdapat kesenjangan antara standar capaian ideal dengan hasil implementasi operasional di lapangan pada lingkup ${m}.`,
      location: `Objek studi atau responden yang relevan dengan kajian ${m}`,
      idea: `Pendekatan kuantitatif korelasional untuk menguji faktor yang paling berpengaruh.`,
    },
    {
      topic: `Tantangan implementasi studi ${m}`,
      phenomenon: `Berbagai kendala sumber daya, regulasi, maupun koordinasi kerap menghambat penerapan konsep ${m} secara konsisten.`,
      location: `Pemangku kepentingan dan pelaku lapangan terkait kajian ${m}`,
      idea: `Studi kasus evaluatif untuk merumuskan rekomendasi perbaikan yang aplikatif.`,
    },
  ];
}

function topicPresetsForMajor(majorRaw) {
  const key = majorTopicGroupKey(majorRaw);
  if (key && MAJOR_TOPIC_SETS[key]) return MAJOR_TOPIC_SETS[key];
  return buildFallbackPresetsForMajor(majorRaw);
}

const IDEA_BANTUAN_PRESETS = Object.fromEntries(
  Object.values(MAJOR_TOPIC_SETS)
    .flat()
    .map(item => [item.topic, item]),
);

async function applyIdeaBantuan(isRenew = false) {
  const activeMajor = typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major || 'Manajemen';
  const majorPresets = topicPresetsForMajor(activeMajor);
  const presetMap = {
    ...IDEA_BANTUAN_PRESETS,
    ...Object.fromEntries(majorPresets.map(item => [item.topic, item])),
  };
  const keys = majorPresets.map(item => item.topic);
  const prevCount = Number(S.draft?.bantuanCount || 0);
  const cur = String(S.draft?.topic || '').trim();
  const action = 'idea-bantuan-alerin';
  const token = ++bantuanAnimToken;

  setBantuanBtnState(action, true, 'Menyusun…');

  const ideaSpecs = [
    { id: 'draft-topic', key: 'topic' },
    { id: 'draft-phenomenon', key: 'phenomenon' },
    { id: 'draft-location', key: 'location' },
    { id: 'draft-idea', key: 'idea' },
  ];

  if (isRenew) {
    for (const spec of ideaSpecs) {
      const el = document.getElementById(spec.id);
      if (el) {
        el.value = '';
        const cnt = document.querySelector(`[data-count="${spec.id}"]`);
        const maxLen = el.getAttribute('maxlength') || '';
        if (cnt && maxLen) cnt.textContent = `0/${maxLen}`;
        if (typeof syncTextareaHeight === 'function') syncTextareaHeight(el);
      }
    }
  }

  for (const spec of ideaSpecs) {
    document.getElementById(spec.id)?.classList.add('is-ai-pending');
  }

  await new Promise(r => setTimeout(r, 880));
  if (token !== bantuanAnimToken) return;

  const curIdx = keys.indexOf(cur);
  const chosenKey = isRenew
    ? keys[(curIdx >= 0 ? curIdx + 1 : prevCount) % keys.length]
    : presetMap[cur]
      ? cur
      : keys[0];
  const chosen = presetMap[chosenKey] || majorPresets[0];
  S.draft = {
    ...(S.draft || {}),
    topic: chosen.topic,
    phenomenon: chosen.phenomenon,
    location: chosen.location,
    idea: chosen.idea,
    bantuanUsed: true,
    bantuanCount: isRenew ? prevCount + 1 : 1,
  };
  S.draftSample = false;
  persist();

  setBantuanBtnState(action, true, 'Mengisi kolom…');

  for (const spec of ideaSpecs) {
    if (token !== bantuanAnimToken) return;
    const el = document.getElementById(spec.id);
    if (el) el.classList.remove('is-ai-pending');
    const val = chosen[spec.key] || '';
    if (el && val) {
      const dur = Math.min(950, Math.max(460, Math.round(val.length * 4.4)));
      await animateFieldStream(el, val, token, dur);
      await new Promise(r => setTimeout(r, 90));
    }
  }

  if (token !== bantuanAnimToken) return;
  setBantuanBtnState(action, false);
  toast(
    isRenew
      ? 'Isian lama dihapus dan diperbarui dengan bantuan Alerin.'
      : 'Contoh isian awal ditambahkan. Sesuaikan kembali dengan ide skripsimu.',
  );
}

function clipHistoryText(txt, max = 56) {
  const clean = String(txt || '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > Math.floor(max * 0.5) ? cut.slice(0, sp) : cut).trim() + '…';
}

function activeOutlineLinesForHistory() {
  try {
    const bundle = typeof currentBundle === 'function' ? currentBundle(S.activeResearch?.index || 0) : null;
    if (bundle?.outline?.length) {
      return bundle.outline.map(([chName, subs]) => `${chName}: ${subs.map(s => s[0]).join(', ')}`);
    }
  } catch {}
  return (typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).slice(0, 3).map(ch => `Bab ${ch[0]}: ${ch[1]}`);
}

function recordRancanganDanOpsiJudulHistory() {
  if (typeof recordHistoryEntry !== 'function') return;
  const opts = typeof titleOptions === 'function' ? titleOptions() : [];
  const rows = typeof rangkumanRows === 'function' ? rangkumanRows() : [];
  const bundle = typeof currentBundle === 'function' ? currentBundle(0) : null;
  const pedomanSources = (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name);
  const topicShort = clipHistoryText(S.draft?.topic || 'Topik Penelitian', 48);
  const designLines = (bundle?.design || []).map(([k, v]) => `${k}: ${v}`);
  const titleLines = opts.map((t, idx) => `${idx + 1}. ${t[0]} (${t[1] || 'Opsi'}) — ${t[2] || ''}`);
  const outlineLines = bundle?.outline?.length
    ? bundle.outline.map(([chName, subs]) => `${chName}: ${subs.map(s => `${s[0]} (${clipHistoryText(s[1], 90)})`).join('; ')}`)
    : activeOutlineLinesForHistory();

  recordHistoryEntry({
    category: 'mulai',
    rwType: 'mulai-rancangan',
    title: `Rancangan & Opsi Judul: ${topicShort}`,
    detail: `Ringkasan rancangan 5 bagian dan ${opts.length || 3} opsi judul penelitian`,
    downloadable: true,
    researchTitle: S.title || opts[0]?.[0] || S.draft?.topic || 'Rancangan Penelitian',
    sources: pedomanSources,
    layout: 'single',
    sections: [
      {
        heading: 'Ringkasan Isian Awal',
        bullets: rows.map(([k, v]) => `${k}: ${v}`),
      },
      {
        heading: 'Rancangan Penelitian (5 Bagian)',
        bullets: designLines.length ? designLines : ['Rancangan penelitian disusun mengikuti topik dan metode terpilih.'],
      },
      {
        heading: `Opsi Judul (${opts.length || 3} Pilihan) & Validasi Literatur`,
        bullets: titleLines.length ? titleLines : ['Rekomendasi opsi judul disiapkan pada halaman Rancangan Awal.'],
      },
      {
        heading: 'Outline Ringkas & Kerangka Berpikir',
        bullets: outlineLines,
      },
    ],
  });
}

function recordKeputusanPenelitianHistory({ kind = 'set-title', title = '', before = '', after = '' } = {}) {
  if (typeof recordHistoryEntry !== 'function') return;
  const activeTitle = title || S.title || S.activeResearch?.title || S.draft?.topic || '';
  const outlineBullets = activeOutlineLinesForHistory();
  if (kind === 'change-method') {
    recordHistoryEntry({
      category: 'mulai',
      rwType: 'mulai-keputusan',
      title: 'Perubahan Metode Penelitian',
      detail: `Sebelum: ${before || 'Belum ditentukan'} → Sesudah: ${after}`,
      downloadable: false,
      researchTitle: activeTitle,
      sources: [],
      layout: 'single',
      sections: [
        { heading: 'Sebelum', paragraphs: [before || 'Belum ditentukan'] },
        { heading: 'Sesudah', paragraphs: [after] },
        ...(outlineBullets.length ? [{ heading: 'Outline ringkas', bullets: outlineBullets }] : []),
      ],
    });
    return;
  }
  if (kind === 'change-title') {
    recordHistoryEntry({
      category: 'mulai',
      rwType: 'mulai-keputusan',
      title: 'Perubahan Judul Penelitian',
      detail: clipHistoryText(after || activeTitle, 90),
      downloadable: false,
      researchTitle: after || activeTitle,
      sources: [],
      layout: 'single',
      sections: [
        { heading: 'Sebelum', paragraphs: [before || '-'] },
        { heading: 'Sesudah', paragraphs: [after || activeTitle] },
        ...(outlineBullets.length ? [{ heading: 'Outline ringkas', bullets: outlineBullets }] : []),
      ],
    });
    return;
  }
  recordHistoryEntry({
    category: 'mulai',
    rwType: 'mulai-keputusan',
    title: 'Penetapan Judul Penelitian',
    detail: clipHistoryText(activeTitle, 90),
    downloadable: false,
    researchTitle: activeTitle,
    sources: [],
    layout: 'single',
    sections: [
      { heading: 'Judul aktif yang ditetapkan', paragraphs: [activeTitle] },
      ...(outlineBullets.length ? [{ heading: 'Outline ringkas', bullets: outlineBullets }] : []),
    ],
  });
}

function recordPenyusunanBabAndAnalisaHistory(partId) {
  if (typeof recordHistoryEntry !== 'function') return;
  const part = PARTS[partId];
  if (!part) return;
  const chNum = part.chapter || 1;
  const chDef = CHAPTERS[chNum - 1];
  const chRoman = chDef?.[0] || String(chNum);
  const chTitle = chDef?.[1] || `Bab ${chRoman}`;
  const partLabel = typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(partId, part.name) : part.name;
  const fields = S.guide?.fields?.[partId] || {};
  const draftText = String(fields.draft || '').trim();
  const fieldVals = (part.fields || [])
    .map((f, idx) => {
      const lbl = String(f || '').split('|')[0];
      const val = String(fields['f' + idx] || '').trim();
      return val ? `${lbl}: ${val}` : '';
    })
    .filter(Boolean);

  const pedomanSources = (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name);
  const draftSources = (S.files || []).filter(f => f.context === 'home-draft').map(f => f.name);
  const sources = [...new Set([...pedomanSources, ...draftSources])];

  const rows = typeof guidanceRows === 'function' ? guidanceRows(partId) : [];
  const rowMap = Object.fromEntries(rows.map(([k, v]) => [k, v]));
  const gambaran =
    rowMap['Gambaran umum'] ||
    rowMap['Arahan bagian'] ||
    (typeof STEP_BY_PART !== 'undefined' ? STEP_BY_PART[partId] : '') ||
    `Penyusunan ${partLabel} untuk Bab ${chRoman} (${chTitle}).`;
  const contoh =
    draftText ||
    (fieldVals.length ? fieldVals.join('\n') : `Rancangan awal ${partLabel} telah tersusun untuk dilanjutkan ke Progres Aktif.`);
  const bahan =
    rowMap['Yang masih perlu kamu lengkapi'] ||
    rowMap['Bahan yang perlu dilengkapi'] ||
    'Lengkapi data pendukung dan rujukan primer dari daftar pustaka yang relevan.';
  const bibItems = (S.biblio?.items || []).slice(0, 4);
  const refsList = bibItems.map(it => {
    const base = `${it.authors || 'Penulis'} (${it.year || 't.t.'}). ${it.title || 'Judul referensi'}.${it.journal ? ` ${it.journal}.` : ''}`;
    return it.doi ? `${base} DOI: ${it.doi}` : base;
  });

  const sections = [
    { heading: 'Gambaran Penyusunan', paragraphs: [gambaran] },
    { heading: 'Contoh Penulisan', paragraphs: [contoh] },
    { heading: 'Bahan yang Perlu Kamu Lengkapi', paragraphs: [bahan] },
  ];
  if (refsList.length) {
    sections.push({ heading: 'Referensi yang dikutip', bullets: refsList });
  }
  if (draftSources.length) {
    sections.push({ heading: 'Draf Acuan Terlampir', paragraphs: [draftSources.join(', ')] });
  }

  recordHistoryEntry({
    category: 'mulai',
    rwType: 'mulai-bab',
    title: `Penyusunan Bab ${chRoman}: ${partLabel}`,
    detail: clipHistoryText(`Kerangka, contoh penulisan, dan bahan yang perlu dilengkapi pada ${partLabel}`, 92),
    downloadable: true,
    researchTitle: S.title || S.activeResearch?.title || S.draft?.topic || '',
    sources,
    layout: 'single',
    sections,
  });

  // Cek Analisa Penuh Bab setelah seluruh subbab di bab terkait selesai tersusun
  const activeParts = (chDef?.[2] || []).filter(
    x =>
      partApplies(x[0]) &&
      (chNum !== 1 || x[0] !== 'boundaries' || Boolean(S.guide?.saved?.boundaries)),
  );
  const allSaved = activeParts.length > 0 && activeParts.every(([pid]) => Boolean(S.guide?.saved?.[pid]));
  if (allSaved) {
    const subSummary = activeParts.map(([pid, pName]) => {
      const f = S.guide?.fields?.[pid] || {};
      const val = String(f.draft || Object.values(f).find(v => String(v || '').trim()) || '').trim();
      const nm = typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(pid, pName) : pName;
      return `${nm}: ${clipHistoryText(val || 'Tersusun', 90)}`;
    });
    const sig = `${chNum}:${activeParts.map(([pid]) => `${pid}@${S.guide?.saved?.[pid] || ''}`).join('|')}`;
    recordHistoryEntry({
      category: 'mulai',
      rwType: 'mulai-analisa',
      title: `Analisa Penuh Bab ${chRoman}`,
      detail: `Analisa keselarasan penuh Bab ${chRoman} (${activeParts.length} subbab) selesai disusun`,
      downloadable: false,
      researchTitle: S.title || S.activeResearch?.title || S.draft?.topic || '',
      sources: [],
      layout: 'single',
      versionSig: sig,
      sections: [
        {
          heading: `Keselarasan Bab ${chRoman}`,
          paragraphs: [
            `Seluruh ${activeParts.length} subbab utama pada Bab ${chRoman} (${chTitle}) telah tersusun selaras dengan judul penelitian dan pendekatan yang dipilih.`,
          ],
        },
        {
          heading: 'Saran Bimbingan Alerin',
          paragraphs: [
            `Tinjau keterkaitan antarbagian pada Bab ${chRoman} dan pastikan rujukan pustaka serta data dukung sesuai pedoman skripsimu sebelum diajukan ke dosen pembimbing.`,
          ],
        },
        {
          heading: 'Subbab yang Tersusun',
          bullets: subSummary,
        },
      ],
    });
  }
}

window.recordRancanganDanOpsiJudulHistory = recordRancanganDanOpsiJudulHistory;
window.recordKeputusanPenelitianHistory = recordKeputusanPenelitianHistory;
window.recordPenyusunanBabAndAnalisaHistory = recordPenyusunanBabAndAnalisaHistory;

Object.assign(ACTIONS, {
  'skip-guidance-dismiss': ch => {
    ensureGuide();
    S.guide.skipDismissed ??= {};
    S.guide.skipDismissed[ch] = true;
    persist();
    render();
  },
  'skip-guidance-restore': ch => {
    ensureGuide();
    S.guide.skipDismissed ??= {};
    delete S.guide.skipDismissed[ch];
    persist();
    render();
  },
  'skip-draft-remove': idOrCh => {
    const matched = (S.files || []).filter(
      f => f.id === idOrCh || f.context === `skip-draft-${idOrCh}`,
    );
    if (!matched.length) return;
    const f = matched[0];
    const ext = (f.name.split('.').pop() || 'PDF').toUpperCase();
    const rawCh = Number(String(f.context || '').replace('skip-draft-', '') || 0);
    const chLabel =
      f.context === 'skip-draft-group' && Array.isArray(f.chapters)
        ? formatBabListCompact(f.chapters)
        : rawCh >= 1
          ? `Bab ${CHAPTERS[rawCh - 1]?.[0] || rawCh}`
          : '';
    const badgeHtml =
      typeof pkFileBadgeSvg === 'function'
        ? pkFileBadgeSvg(ext.toLowerCase())
        : `<span class="pdm-uploaded-file-ico" aria-hidden="true">${I('file')}</span>`;
    const sizeText = f.size ? (typeof formatPkSize === 'function' ? formatPkSize(f.size) : fileSize(f.size)) : '';
    const metaText = [chLabel, ext, sizeText].filter(Boolean).join(' • ');
    const body = `
      <div class="pdm-del-confirm-body">
        <div class="pdm-del-file-chip">
          ${badgeHtml}
          <div class="pdm-del-file-meta">
            <strong>${e(f.name)}</strong>
            <span>${e(metaText)}</span>
          </div>
        </div>
        <p class="pdm-del-confirm-desc">Apakah kamu yakin ingin menghapus draf konteks ini? Acuan konteks bab sebelumnya akan dihapus dan tindakan ini tidak dapat dibatalkan.</p>
      </div>
    `;
    const foot = `
      <button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="pdm-del-btn-confirm" data-action="skip-draft-remove-exec:${e(idOrCh)}">Hapus</button>
    `;
    modal('Hapus Draf Konteks?', body, foot, 'pdm-del-modal');
  },
  'skip-draft-remove-exec': idOrCh => {
    const removed = (S.files || []).filter(
      f => f.id === idOrCh || f.context === `skip-draft-${idOrCh}`,
    );
    const removedIds = new Set(removed.map(x => x.id));
    S.files = (S.files || []).filter(f => !removedIds.has(f.id));
    for (const old of removed) {
      try {
        fileStore('delete', old.id).catch(() => {});
      } catch {}
    }
    persist();
    closeModal(true);
    render();
    toast('Draf konteks dihapus.');
  },
  'mulai-pick-mode': arg => {
    mulaiMode = arg === 'belum' ? 'belum' : 'sudah';
    mulaiTitleErr = false;
    const c = ensureKonteks();
    c.entryMode = mulaiMode;
    if (mulaiMode === 'belum' && typeof window.resetMulaiPending5Bab === 'function') {
      window.resetMulaiPending5Bab();
    }
    if (mulaiMode === 'sudah') {
      c.chapter = '1';
    }
    persist();
    render();
  },
  'mulai-cara-pakai': () => {
    const steps = [
      {
        title: 'Pilih kondisi skripsimu',
        desc: 'Pilih belum punya judul atau sudah punya judul dan unggah pedoman skripsi jika ada.',
      },
      {
        title: 'Susun kerangka skripsi',
        desc: 'Alerin membantu menyusun kerangka pembahasan yang bisa kamu sesuaikan lagi.',
      },
      {
        title: 'Gunakan Hasil Alerin',
        desc: 'Semua hasil dapat ditinjau ulang dan diunduh dalam format file sesuai kebutuhanmu.',
      },
    ];
    const titleHtml = `
      <span class="ml-help-title-wrap">
        <span class="ml-help-title-ico" aria-hidden="true">${I('help')}</span>
        <span class="ml-help-title-text">Cara Kerja Mulai Skripsi</span>
      </span>
    `;
    const body = `
      <div class="ml-help-body">
        <p class="ml-help-lead">3 Tahapan Mulai Skripsi untuk mendapatkan hasil Rekomendasi Alerin yang sesuai kebutuhanmu.</p>
        <div class="ml-help-list">
          ${steps
            .map(
              (s, idx) => `
                <div class="ml-help-item">
                  <span class="ml-help-num">${idx + 1}</span>
                  <div class="ml-help-copy">
                    <strong>${e(s.title)}</strong>
                    <p>${s.desc}</p>
                  </div>
                </div>
              `,
            )
            .join('')}
        </div>
      </div>
    `;
    const foot = `
      <button type="button" class="ml-help-ok-btn" data-action="close-modal">Mengerti</button>
    `;
    modal(titleHtml, body, foot, 'ml-help-modal');
  },
  'mulai-pick-bab': arg => {
    const chNum = +arg || 1;
    const c = ensureKonteks();
    const hasPedoman = Boolean((S.files || []).some(f => f.context === 'pedoman') || S.pedoman?.savedAt || S.pedoman?.fileId);
    const minStep = mulaiMinAllowedStep();
    const is5BabUnlocked = Boolean(mulaiSession5Bab || (c.useDefault5Bab && c.savedAt));
    if (!hasPedoman && !is5BabUnlocked && minStep <= 1) {
      toast('Unggah pedoman skripsi atau pilih Pakai 5 Bab Saja terlebih dahulu.', 'info');
      return;
    }
    if (chNum < minStep) {
      toast(`Bab ${CHAPTERS[chNum - 1]?.[0] || chNum} sudah tidak dapat dipilih karena kamu telah menyelesaikan bab berikutnya.`, 'info');
      return;
    }
    c.chapter = String(chNum);
    persist();
    render();
  },
  'mulai-use-5bab': () => {
    const c = ensureKonteks();
    mulaiSession5Bab = true;
    c.susunan = 'umum';
    if (typeof applySusunan === 'function') applySusunan();
    persist();
    render();
    toast('Struktur otomatis 5 Bab siap digunakan.');
  },
  'mulai-focus-pedoman': () => {
    const banner = document.getElementById('ml-pedoman-banner');
    const btn = banner?.querySelector('.ml-pedoman-nav-btn');
    if (!banner) {
      go('pedoman');
      return;
    }
    banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
    banner.classList.remove('is-spotlight');
    if (btn) btn.classList.remove('is-spotlight-btn');
    void banner.offsetWidth;
    banner.classList.add('is-spotlight');
    if (btn) btn.classList.add('is-spotlight-btn');
    clearTimeout(window.__mlPedomanSpotlightTimer);
    window.__mlPedomanSpotlightTimer = setTimeout(() => {
      banner.classList.remove('is-spotlight');
      if (btn) btn.classList.remove('is-spotlight-btn');
    }, 2000);
  },
  'mulai-remove-file': id => {
    if (!id) return;
    const f = (S.files || []).find(x => x.id === id);
    if (!f) return;
    const ext = (f.name.split('.').pop() || 'FILE').toUpperCase();
    const metaText = [ext, f.size ? fileSize(f.size) : ''].filter(Boolean).join(' • ');
    const body = `
      <div class="pdm-del-confirm-body">
        <div class="pdm-del-file-chip">
          <span class="pdm-uploaded-file-ico" aria-hidden="true">${I('file')}</span>
          <div class="pdm-del-file-meta">
            <strong>${e(f.name)}</strong>
            <span>${e(metaText)}</span>
          </div>
        </div>
        <p class="pdm-del-confirm-desc">Apakah kamu yakin ingin menghapus berkas ini? Tindakan ini tidak dapat dibatalkan.</p>
      </div>
    `;
    const foot = `
      <button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="pdm-del-btn-confirm" data-action="mulai-remove-file-exec:${e(f.id)}">Hapus</button>
    `;
    modal('Hapus Berkas?', body, foot, 'pdm-del-modal');
  },
  'mulai-remove-file-exec': id => {
    if (!id) {
      closeModal(true);
      return;
    }
    S.files = (S.files || []).filter(f => f.id !== id);
    if (S.pedoman?.fileId === id) {
      S.pedoman = { name: '', size: 0, text: '', savedAt: '', fileId: '' };
    }
    try {
      fileStore('delete', id).catch(() => {});
    } catch {}
    persist();
    closeModal(true);
    render();
    toast('Berkas dihapus.');
  },
  'mulai-change-title': () => {
    const activeTitle = S.activeResearch?.title || S.title || S.draft?.topic || 'Penelitian tanpa judul';
    const titleHtml = `
      <span class="cfg-m-title-wrap">
        <span class="cfg-m-title-ico is-blue" aria-hidden="true">${I('edit')}</span>
        <span class="cfg-m-title-text">Dospem Minta Ganti Judul?</span>
      </span>
    `;
    const body = `
      <div class="cfg-m-body">
        <p class="cfg-m-lead">Gunakan fitur ini jika ada perubahan atau pergantian judul dari dosen pembimbing.</p>
        <div class="cfg-m-summary">
          <div class="cfg-m-summary-kicker">Judul Aktif Saat Ini</div>
          <div class="cfg-m-summary-title">${e(activeTitle)}</div>
        </div>
        <div class="cfg-m-note">
          ${I('info')}
          <span>Seluruh progres bab dan catatan yang sudah kamu kerjakan akan terhapus. Jika ingin disimpan, gunakan fitur <a href="#pengaturan" class="cfg-m-inline-link" data-action="mulai-go-data-penggunaan">Mulai Penelitian Baru</a>.</span>
        </div>
      </div>
    `;
    const foot = `
      <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="mulai-change-title-confirm">Lanjut Ganti Judul</button>
    `;
    modal(titleHtml, body, foot, 'cfg-confirm-modal ml-change-title-modal');
  },
  'mulai-go-data-penggunaan': () => {
    go('pengaturan');
  },
  'mulai-change-title-confirm': () => {
    closeModal(true);
    ensureGuide();
    const c = ensureKonteks();
    c.entryMode = '';
    mulaiChangingTitle = true;
    mulaiMode = S.title ? 'sudah' : 'belum';
    if (S.title && !c.title) c.title = S.title;
    S.guide.view = 'konteks';
    persist();
    if (route !== 'mulai') go('mulai');
    else render();
    $('#mulai-title-input')?.focus();
  },
  'mulai-next': () => {
    ensureGuide();
    mulaiChangingTitle = false;
    if (mulaiMode === 'belum') {
      const c = ensureKonteks();
      c.entryMode = 'belum';
      const topicEl = $('#mulai-topic-input');
      const topicTxt = (topicEl?.value || '').trim();
      if (topicTxt) {
        S.draft ??= {};
        S.draft.topic = topicTxt;
        S.draftSample = false;
      }
      S.guide.view = 'idea';
      markMulaiProgress('idea', 'mulai');
      persist();
      render();
      window.scrollTo({ top: 0 });
      return;
    }
    const c = ensureKonteks();
    const rawTitle = ($('#mulai-title-input')?.value || c.title || '').trim();
    if (!rawTitle) {
      mulaiTitleErr = true;
      render();
      const inp = $('#mulai-title-input');
      if (inp) {
        inp.focus({ preventScroll: false });
        inp.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      }
      toast('Judul Skripsi wajib diisi terlebih dahulu sebelum melanjutkan.', 'warn');
      return;
    }
    mulaiTitleErr = false;
    c.entryMode = 'sudah';
    if (rawTitle) {
      const nt = titleCase(rawTitle);
      if (nt !== S.title) {
        const old = S.title;
        if (old) {
          (S.titleVersions ??= []).push({ title: old, time: new Date().toISOString() });
          S.needsReview = true;
        }
        S.title = nt;
        S.review.title = S.title;
        S.sample = false;
        S.stageLog = [
          { stage: 0, text: 'Judul dipilih', by: 'menurut pengguna', date: isoToday() },
          ...(S.stageLog || []).filter(x => x.stage !== 0),
        ];
        if (typeof recordKeputusanPenelitianHistory === 'function') {
          recordKeputusanPenelitianHistory({
            kind: old ? 'change-title' : 'set-title',
            title: S.title,
            before: old,
            after: S.title,
          });
        }
      }
      c.title = nt;
    }
    const chapters = susunanChapters(susunanId());
    const minStep = Math.max(1, mulaiMinAllowedStep());
    const hasPedoman = Boolean((S.files || []).some(f => f.context === 'pedoman') || S.pedoman?.savedAt || S.pedoman?.fileId);
    const is5BabUnlocked = Boolean(mulaiSession5Bab || (c.useDefault5Bab && c.savedAt));
    if (!hasPedoman && !is5BabUnlocked && minStep <= 1) {
      toast('Unggah pedoman skripsi atau pilih Pakai 5 Bab Saja terlebih dahulu.', 'info');
      return;
    }
    if (!hasPedoman && mulaiSession5Bab) c.useDefault5Bab = true;
    mulaiSession5Bab = false;
    const chNum = Math.min(Math.max(+c.chapter || 1, minStep), chapters.length);
    c.chapter = String(chNum);
    c.savedAt = c.savedAt || new Date().toISOString();
    S.guide.initialChapter = Math.max(Number(S.guide.initialChapter || 0), chNum);
    const firstPart = CHAPTERS[chNum - 1]?.[2]?.map(x => x[0]).find(partApplies);
    if (firstPart) S.guide.part = firstPart;
    S.guide.view = 'guide';
    markMulaiProgress('guide', 'mulai');
    syncTasksForChapter(chNum);
    synchronizeResearch();
    persist();
    render();
    window.scrollTo({ top: 0 });
  },
  'bab-bantuan-alerin': () => {
    if (bantuanLoadingAction) return;
    ensureGuide();
    const id = PARTS[S.guide.part] && partApplies(S.guide.part) ? S.guide.part : 'background';
    S.guide.bantuanUsed ??= {};
    if (S.guide.bantuanUsed[id]) {
      openBantuanBaruModal('bab-bantuan-alerin-confirm:' + id);
      return;
    }
    applyBabBantuan(id, false);
  },
  'bab-bantuan-alerin-confirm': arg => {
    closeModal(true);
    applyBabBantuan(arg, true);
  },
  'idea-bantuan-alerin': () => {
    if (bantuanLoadingAction) return;
    if (S.draft?.bantuanUsed) {
      openBantuanBaruModal('idea-bantuan-alerin-confirm');
      return;
    }
    applyIdeaBantuan(false);
  },
  'idea-bantuan-alerin-confirm': () => {
    closeModal(true);
    applyIdeaBantuan(true);
  },
  'use-topic': arg => {
    S.draft.topic = arg;
    S.draftSample = false;
    persist();
    closeModal(true);
    render();
    $('#draft-phenomenon')?.focus();
  },
  'enter-wizard': () => {
    closeModal(true);
    if (route === 'mulai') render();
    else go('mulai');
  },
  'guide-view': arg => {
    cancelBantuanAnim();
    ensureGuide();
    const nextView = ['konteks', 'idea', 'guide', 'saran'].includes(arg) ? arg : 'konteks';
    if (nextView === 'idea' && isJudulStepLocked()) {
      toast('Penyusunan Judul Penelitian tidak dapat dipilih karena kamu sudah memiliki judul penelitian aktif.', 'info');
      return;
    }
    if (nextView === 'konteks' && hasMulaiProgress() && !mulaiChangingTitle) {
      openMulaiLastProgress();
      closeModal(true);
      return;
    }
    S.guide.view = nextView;
    if (['idea', 'guide', 'saran'].includes(nextView)) markMulaiProgress(nextView, 'mulai');
    persist();
    closeModal(true);
    if (route !== 'mulai') go('mulai');
    else render();
  },
  'konteks-save': () => {
    clearErrors();
    const c = ensureKonteks();
    let ok = true;
    const sem = $('#ctx-semester').value;
    if (!(+sem >= 1 && +sem <= 14)) ok = fieldError('ctx-semester', 'Pilih semester 1–14.');
    if (!$('#ctx-method').value)
      ok = fieldError('ctx-method', 'Pilih metode dulu. Kalau belum yakin, pilih “Belum ditentukan”.');
    if (!checkFutureDate('ctx-deadline')) ok = false;
    const kendala = $('#ctx-kendala').value.trim();
    if (kendala && isAsalShort(kendala))
      ok = fieldError('ctx-kendala', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
    const title = ($('#ctx-title')?.value || '').trim();
    if (title && (isAsal(title) || title.split(/\s+/).length < 4))
      ok = fieldError('ctx-title', 'Judul terlalu pendek. Tulis judul lengkap, atau kosongkan dulu.');
    if (!ok) return focusFirstError();
    S.profile.semester = String(+sem);
    const prevMethod = String(S.konteks?.method || S.profile?.method || '').trim();
    Object.assign(c, {
      method: $('#ctx-method').value,
      chapter: $('#ctx-chapter').value,
      deadline: $('#ctx-deadline').value,
      kendala: capitalize(kendala),
      title: '',
      savedAt: new Date().toISOString(),
    });
    S.profile.method = c.method === 'Belum ditentukan' ? '' : c.method;
    if (c.deadline) S.profile.deadline = c.deadline;
    const nt = title ? titleCase(title) : '';
    if (nt && nt !== S.title) {
      const old = S.title;
      if (old) {
        (S.titleVersions ??= []).push({ title: old, time: new Date().toISOString() });
        S.needsReview = true;
      }
      S.title = nt;
      S.review.title = S.title;
      S.sample = false;
      S.stageLog = [
        { stage: 0, text: 'Judul dipilih', by: 'menurut pengguna', date: isoToday() },
        ...(S.stageLog || []).filter(x => x.stage !== 0),
      ];
      if (typeof recordKeputusanPenelitianHistory === 'function') {
        recordKeputusanPenelitianHistory({
          kind: old ? 'change-title' : 'set-title',
          title: S.title,
          before: old,
          after: S.title,
        });
      }
    }
    if (prevMethod && c.method && prevMethod !== c.method && typeof recordKeputusanPenelitianHistory === 'function') {
      recordKeputusanPenelitianHistory({
        kind: 'change-method',
        before: prevMethod,
        after: c.method,
      });
    }
    ensureGuide();
    S.guide.view = 'idea';
    if (c.chapter) {
      const first = CHAPTERS[+c.chapter - 1][2].map(x => x[0]).find(partApplies);
      if (PARTS[S.guide.part]?.chapter !== +c.chapter && first) S.guide.part = first;
      syncTasksForChapter(+c.chapter);
    }
    synchronizeResearch();
    persist();
    render();
    window.scrollTo({ top: 0 });
    toast('Konteks tersimpan. Lanjutkan dengan Penyusunan Judul Penelitian.');
  },
  'pick-susunan': arg => {
    const k = SUSUNAN[arg] ? arg : 'umum';
    const c = ensureKonteks();
    const prev = susunanId();
    if (prev !== k) {
      const first = CHAPTERS[+c.chapter - 1]?.[2][0]?.[0];
      c.susunan = k;
      applySusunan();
      if (first) c.chapter = String(PARTS[first].chapter);
      persist();
      openSusunanKey = k;
    } else {
      openSusunanKey = openSusunanKey === k ? '' : k;
    }
    refreshSusunanField();
  },
  'guide-bab': arg => {
    cancelBantuanAnim();
    ensureGuide();
    const chNum = +arg || 1;
    const minStep = mulaiMinAllowedStep();
    const curCh = PARTS[S.guide.part]?.chapter || 1;
    const babMeta = S.progresMeta?.[`mulai-bab:${chNum}`];
    const isBabDone =
      isMulaiChapterCompleted(chNum) || Boolean(babMeta && (babMeta.applied || babMeta.fit === 'yes'));
    if (chNum < minStep || (chNum !== curCh && isBabDone)) {
      toast(`Bab ${CHAPTERS[chNum - 1]?.[0] || chNum} sudah selesai dan tidak dapat dibuka kembali dari Timeline Skripsi.`, 'info');
      return;
    }
    const list = CHAPTERS[chNum - 1][2].map(x => x[0]).filter(partApplies);
    if (PARTS[S.guide.part]?.chapter !== chNum) S.guide.part = list[0];
    S.guide.view = 'guide';
    markMulaiProgress('guide', 'mulai');
    if (!S.konteks) S.konteks = {};
    S.konteks.chapter = String(chNum);
    syncTasksForChapter(chNum);
    persist();
    if (typeof route !== 'undefined' && route !== 'mulai') go('mulai');
    else render();
    $(`[data-action="guide-bab:${chNum}"]`)?.focus({ preventScroll: true });
  },
  'guide-part': arg => {
    cancelBantuanAnim();
    ensureGuide();
    const ch = PARTS[arg]?.chapter;
    const minStep = mulaiMinAllowedStep();
    if (ch && ch < minStep) {
      toast(`Bab ${CHAPTERS[ch - 1]?.[0] || ch} tidak dapat dipilih karena kamu sudah menyelesaikan bab berikutnya.`, 'info');
      return;
    }
    S.guide.part = arg;
    S.guide.view = 'guide';
    markMulaiProgress('guide', 'mulai');
    if (ch) {
      if (!S.konteks) S.konteks = {};
      S.konteks.chapter = String(ch);
      syncTasksForChapter(ch);
    }
    persist();
    closeModal(true);
    if (route !== 'mulai') go('mulai');
    else {
      render();
      $(`[data-action="guide-part:${arg}"]`)?.focus({ preventScroll: true });
    }
  },
  'guide-next': arg => {
    closeModal(true);
    ensureGuide();
    const ch = PARTS[arg]?.chapter;
    if (ch && ch < mulaiMinAllowedStep()) {
      toast(`Bab ${CHAPTERS[ch - 1]?.[0] || ch} tidak dapat dipilih karena kamu sudah menyelesaikan bab berikutnya.`, 'info');
      return;
    }
    S.guide.part = arg;
    S.guide.view = 'guide';
    persist();
    if (route !== 'mulai') go('mulai');
    else render();
    toast(`Isi ${PARTS[arg].name}, lalu klik Kerjakan.`);
  },
  /* Kerjakan & Simpan ke Progres Aktif: periksa isian, simpan pekerjaan, lalu arahkan langsung ke Progres Aktif. */
  'guide-task': () => {
    ensureGuide();
    const id = S.guide.part;
    if (!validatePart(id)) return;
    S.guide.saved[id] = new Date().toISOString();
    const exist = S.tasks.find(x => x.part === id && x.status !== 'done');
    const t = exist || partTask(id, { source: 'mulai' });
    if (!exist) {
      reorderTasks(false);
      fillSlots();
    }
    if (typeof recordPenyusunanBabAndAnalisaHistory === 'function') {
      recordPenyusunanBabAndAnalisaHistory(id);
    }
    const chNum = PARTS[id]?.chapter || 0;
    let returnedFromDone = false;
    if (chNum >= 1) {
      if (!S.progresMeta || typeof S.progresMeta !== 'object') S.progresMeta = {};
      const babKey = `mulai-bab:${chNum}`;
      const prevBabMeta = S.progresMeta[babKey] || {};
      returnedFromDone = Boolean(prevBabMeta.applied || prevBabMeta.fit === 'yes');
      S.progresMeta[babKey] = {
        ...prevBabMeta,
        applied: false,
        fit: '',
        confirmed: false,
      };
    }
    S.guide.view = 'guide';
    persist();
    const i = activeTasks().indexOf(t);
    toast(
      returnedFromDone
        ? `“${t.title}” disimpan dan kartu Bab dikembalikan ke Sedang Dikerjakan.`
        : exist
          ? 'Bagian ini sudah ada di Progres Aktif.'
          : i >= 0
            ? `“${t.title}” masuk ke Progres Aktif sebagai ${slotName(t)}.`
            : `“${t.title}” masuk ke antrean Progres Aktif.`,
    );
    focusTaskInProgres(t.id);
  },
  'guide-panduan': () => {
    ensureGuide();
    S.guide.guidance[S.guide.part] = true;
    persist();
    render();
    const box = $('#panduan-box');
    box?.scrollIntoView({ block: 'nearest', behavior: S.settings.motion ? 'smooth' : 'auto' });
    box?.focus({ preventScroll: true });
  },
  'guide-panduan-tutup': () => {
    ensureGuide();
    S.guide.guidance[S.guide.part] = false;
    persist();
    render();
    $('[data-action="guide-panduan"]')?.focus({ preventScroll: true });
  },
  'lihat-pekerjaan': arg => {
    focusTaskInProgres(arg);
  },
  'build-draft': () => {
    clearErrors();
    const t = $('#draft-topic')?.value?.trim();
    const p = $('#draft-phenomenon')?.value?.trim();
    const loc = $('#draft-location')?.value?.trim() || '';
    const idea = $('#draft-idea')?.value?.trim() || '';

    const fallbackMajor =
      (typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile?.major) || 'Manajemen';
    const fallbackPreset = topicPresetsForMajor(fallbackMajor)[0] || buildFallbackPresetsForMajor(fallbackMajor)[0];

    if (t) S.draft.topic = t;
    else if (!S.draft.topic) {
      S.draft.topic = fallbackPreset.topic;
    }

    if (p) S.draft.phenomenon = p;
    else if (!S.draft.phenomenon) {
      S.draft.phenomenon = fallbackPreset.phenomenon;
    }

    if (loc) S.draft.location = loc;
    else if (!S.draft.location) {
      S.draft.location = fallbackPreset.location;
    }

    if (idea) S.draft.idea = idea;
    else if (!S.draft.idea) {
      S.draft.idea = fallbackPreset.idea;
    }

    S.draftReady = true;
    S.draftSample = false;
    S.researchBundles = {};
    S.activeResearch = null;
    delete S.titleChosenAt;
    outputTab = 'design';
    if (typeof recordRancanganDanOpsiJudulHistory === 'function') {
      recordRancanganDanOpsiJudulHistory();
    }
    persist();
    go('hasil-awal');
  },
});
