'use strict';
/* Halaman Progres Aktif (Revisi 18 November).
   Mahasiswa melihat apa yang bisa dikerjakan sekarang, apa yang masih menunggu, mengapa urutannya demikian,
   dan hasil seperti apa yang dianggap selesai. Kartu antrean dan kartu yang menunggu prasyarat hanya bisa
   dipratinjau; pengerjaan, Tinjauan Alerin, dan penyelesaian tersedia setelah kartu aktif dan siap. */
function relatedBlocks(t, compact = false, inModal = false) {
  const revs = taskRevs(t),
    fs = taskFindings(t);
  const revItem = r => {
    const kutipan = r.text;
    const status =
      r.status === 'done'
        ? `<p class="small ok-line">${I('check')} Sudah ditindaklanjuti · ${dateLong(r.doneAt)}</p>`
        : !revUnderstood(r)
          ? `<p class="small wait-line">Pemahaman Alerin belum kamu setujui</p>`
          : '';
    return `<div class="v6-direction-excerpt"><p class="small muted">Catatan asli · Bimbingan ${dateLong(r.date)}</p><p>“${e(kutipan)}”</p>${compact ? '' : `<p class="small"><strong>Pemahaman:</strong> ${e(r.understanding?.maksud || '')}</p>`}${status}</div>`;
  };
  const allDone = revs.length && revs.every(r => r.status === 'done');
  const rev = `<section class="v6-linked-directions"><div class="between"><h4>Arahan dosen terkait (${revs.length})</h4>${revs.length ? badge(allDone ? 'Sudah ditindaklanjuti' : 'Menunggu tindak lanjut', allDone ? 'green' : 'amber') : ''}</div>${revs.length ? revs.map(revItem).join('') : '<p class="small muted">Tidak ada arahan tertaut.</p>'}<div class="actions">${inModal || ['done', 'queued'].includes(t.status) ? '' : B('Tambah arahan', 'add-revision:' + t.id, 'text', 'plus')}</div></section>`;
  const fin = fs.length
    ? `<section class="v6-linked-directions"><h4>Temuan pemeriksaan terkait (${fs.length})</h4>${fs.map(f => `<div class="v6-direction-excerpt"><strong>${e(f.title)}</strong><p class="small">${e(f.fix)}</p><p class="small muted">${e(f.location || '')}</p></div>`).join('')}${B('Lihat Pemeriksaan', 'nav:hasil-periksa', 'text', 'link')}</section>`
    : '';
  return rev + fin;
}
/* Tombol "Catat Sebagai Selesai". Saat terkunci tetap bisa ditekan supaya syarat yang belum terpenuhi muncul. */
function completeButton(t, cls, locked) {
  return locked
    ? `<button type="button" class="btn ${cls} locked" data-action="complete:${t.id}" aria-disabled="true">${I('check')}Catat Sebagai Selesai</button>`
    : B('Catat Sebagai Selesai', 'complete:' + t.id, cls, 'check');
}
const critList = t => taskCriteria(t);
/* Fakta tugas yang selalu tampil sebelum pengguna mengisi hasil: Yang Dikerjakan, Hasil yang Disiapkan, Selesai Bila. */
function taskFacts(t, tag = 'dl') {
  const crit = critList(t);
  const items = [
    ['Yang dikerjakan', e(t.doing || t.reason || '')],
    ['Hasil yang disiapkan', e(t.deliverable || '')],
    ['Selesai bila', crit.length ? `<ul class="b19-criteria">${crit.map(c => `<li>${e(c)}</li>`).join('')}</ul>` : 'Belum ada kriteria.'],
  ];
  return tag === 'dl'
    ? `<dl class="v6-task-facts">${items.map(([h, v]) => `<dt>${h}</dt><dd>${v}</dd>`).join('')}</dl>`
    : `<div class="v6-task-facts">${items.map(([h, v]) => `<strong>${h}</strong><div class="b19-fact">${v}</div>`).join('')}</div>`;
}
function approvalLine(t) {
  return t.approval
    ? `<p class="small ok-line">${I('check')} Disetujui pembimbing · ${dateLong(t.approval.date)} · dicatat pengguna</p>`
    : `<p class="small muted">Persetujuan dosen: belum dicatat. Selesai Dikerjakan tidak sama dengan persetujuan dosen.</p>`;
}
function taskCard(t, role = '') {
  const st = taskState(t),
    ph = +t.phase || 0,
    ready = taskReady(t),
    active = !!role;
  const eyebrow = t.status === 'done' ? 'SELESAI DIKERJAKAN' : t.status === 'deferred' ? 'DITUNDA' : active ? role.toUpperCase() : 'ANTREAN';
  const nFiles = S.files.filter(f => f.context === 'task-' + t.id).length;
  const reason = priorityReason(t, role),
    early = earlierStageNote(t);
  const crit = critList(t);
  const revs = taskRevs(t);
  const block = completionBlock(t);
  const limit = t.kind === 'parallel' && t.limit && t.status !== 'done' ? `<p class="small b19-limit"><strong>Batas pekerjaan:</strong> ${e(t.limit)}</p>` : '';
  const dotCls = st[0] ? st[0] : (t.status === 'done' ? 'ok' : 'grey');

  return `
    <article class="card b18-task-card ${role === SLOTS[0] ? 'lead' : ''} ${t.status} ${!ready && t.status !== 'done' ? 'b19-waiting' : ''}" data-task="${e(t.id)}">
      <div class="b18-task-top-bar"></div>
      <div class="b18-task-body">
        <div class="b18-task-badges-row">
          <div class="b18-badges-left">
            <div class="b18-task-role-pill">
              <span class="b18-role-dot"></span>
              <span>${e(eyebrow)}</span>
            </div>
            <button type="button" class="b18-task-stage-pill" data-action="peta-focus:${ph}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
              </svg>
              <span>Tahap ${e(stageName(ph))}</span>
            </button>
          </div>
          <div class="b18-task-status-pill">
            <span class="b18-status-dot ${dotCls}"></span>
            <span>${e(st[1])}</span>
          </div>
        </div>

        <div class="b18-task-title-group">
          <h2 class="b18-task-title">${e(t.title)}</h2>
          <div class="b18-task-meta-row">
            <div class="b18-meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
              </svg>
              <span class="b18-meta-label">Bagian:</span>
              <span class="b18-meta-val">${e(taskBagian(t))}</span>
            </div>
            <span class="b18-meta-sep">·</span>
            <div class="b18-meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span class="b18-meta-label">Sumber:</span>
              <span class="b18-meta-val">${e(taskSource(t).charAt(0).toUpperCase() + taskSource(t).slice(1))}</span>
            </div>
            <span class="b18-meta-sep">·</span>
            <div class="b18-meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
              <span class="b18-meta-val">${nFiles} berkas bukti</span>
            </div>
          </div>
        </div>

        ${reason ? `
          <div class="b18-task-reason-box">
            <div class="b18-reason-icon-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            </div>
            <div class="b18-reason-content">
              <span class="b18-reason-lead">Alasan prioritas: </span>
              <span class="b18-reason-body">${e(reason)}</span>
            </div>
          </div>
        ` : ''}

        ${early ? `<p class="small muted b19-early">${e(early)}</p>` : ''}
        ${limit}

        <div class="b18-task-facts-duo">
          <div class="b18-duo-card">
            <div class="b18-duo-head">
              <div class="b18-duo-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </div>
              <span class="b18-duo-label">YANG DIKERJAKAN</span>
            </div>
            <div class="b18-duo-desc">${e(t.doing || t.reason || 'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.')}</div>
          </div>
          <div class="b18-duo-card">
            <div class="b18-duo-head">
              <div class="b18-duo-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <span class="b18-duo-label">HASIL YANG DISIAPKAN</span>
            </div>
            <div class="b18-duo-desc">${e(t.deliverable || 'Laporan perubahan yang menjawab arahan dosen, beserta letaknya di naskah.')}</div>
          </div>
        </div>

        <div class="b18-task-criteria-box">
          <div class="b18-criteria-head">
            <div class="b18-criteria-title">
              <div class="b18-criteria-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 11 12 14 22 4"></polyline>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
              </div>
              <span class="b18-criteria-label">SELESAI BILA</span>
            </div>
            <span class="b18-criteria-pill">${(crit.length || 3)} kriteria evaluasi</span>
          </div>
          <ul class="b18-criteria-list">
            ${(crit.length ? crit : [
              'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.',
              'Perubahan menjawab seluruh catatan asli dosen.',
              'Letak perubahannya di ' + taskBagian(t) + ' bisa ditunjukkan.'
            ]).map(c => `
              <li>
                <span class="b18-crit-dot"></span>
                <span class="b18-crit-text">${e(c)}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        ${revs.length ? revs.map(r => `
          <div class="b18-task-arahan-box">
            <div class="b18-arahan-head">
              <div class="b18-arahan-left">
                <div class="b18-arahan-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                </div>
                <span class="b18-arahan-title">Arahan dosen</span>
                <span class="b18-arahan-dot">·</span>
                <span class="b18-arahan-sub">Catatan asli dosen · tidak diubah</span>
              </div>
              <div class="b18-arahan-right">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>Bimbingan ${dateLong(r.date)}</span>
              </div>
            </div>
            <div class="b18-arahan-quote">
              <p>“${e(r.text)}”</p>
            </div>
          </div>
        `).join('') : ''}

        <div class="b18-task-actions">
          ${t.status === 'done' ? `
            <button type="button" class="btn b18-btn-kerjakan" data-action="task:${t.id}"><span>Lihat Pekerjaan</span></button>
            <button type="button" class="btn b18-btn-tunda" data-action="reopen:${t.id}"><span>Buka Lagi</span></button>
            ${t.approval ? '' : `<button type="button" class="btn b18-btn-tunda" data-action="approve:${t.id}"><span>Catat Persetujuan Dosen</span></button>`}
          ` : t.status === 'deferred' ? `
            <button type="button" class="btn b18-btn-kerjakan" data-action="restore:${t.id}"><span>Lanjutkan</span></button>
            <button type="button" class="btn b18-btn-tunda" data-action="task-preview:${t.id}"><span>Lihat</span></button>
          ` : !active ? `
            <button type="button" class="btn b18-btn-kerjakan" data-action="task-preview:${t.id}"><span>Lihat</span></button>
          ` : !ready ? `
            <button type="button" class="btn b18-btn-kerjakan" data-action="task-preview:${t.id}"><span>Lihat Detail</span></button>
            <button type="button" class="btn b18-btn-complete locked" data-action="complete:${t.id}" aria-disabled="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Catat Sebagai Selesai</span>
            </button>
            <button type="button" class="btn b18-btn-tunda" data-action="defer:${t.id}"><span>Tunda</span></button>
          ` : `
            <button type="button" class="btn b18-btn-kerjakan" data-action="task:${t.id}"><span>Kerjakan</span></button>
            <button type="button" class="btn b18-btn-complete ${block ? 'locked' : 'active-ready'}" data-action="complete:${t.id}" ${block ? 'aria-disabled="true"' : ''}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Catat Sebagai Selesai</span>
            </button>
            <button type="button" class="btn b18-btn-tunda" data-action="defer:${t.id}"><span>Tunda</span></button>
          `}
        </div>

        ${active && block && t.status !== 'done' && t.status !== 'deferred' ? `
          <div class="b18-task-block-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <div class="b18-block-text">
              <span class="b18-block-label">Belum bisa dicatat selesai:</span>
              <span class="b18-block-desc"> ${e(block.text)}</span>
            </div>
          </div>
        ` : ''}

        ${t.status === 'done' ? approvalLine(t) : ''}
      </div>
    </article>
  `;
}
/* Dua tab utama Progres Aktif (Sedang Dikerjakan & Selesai Dikerjakan). */
const PROGRESS_TABS = [
  ['sedang', 'Sedang Dikerjakan'],
  ['selesai', 'Selesai Dikerjakan'],
];
const PA_FILTERS = [
  ['all', 'Semua'],
  ['mulai', 'Mulai Skripsi'],
  ['periksa', 'Periksa Skripsi'],
];
let paFilter = 'all';
let paSelectedId = '';
let paMobileOpenId = '';
let paSelectMode = false;
let paCheckedIds = [];
let paUsedSelectAll = false;
let paPendingDeletePayload = null;
let paDeleteModalIds = [];
let paDeleteModalTabKey = '';
let paSavingRevisionId = '';
let paRevisionDraftInput = {};
let paUpdatedBannerItemId = '';
let paDismissUpdatedBannerOnClose = false;
let paFitTransition = null;
let paFitTransitionTimer = 0;
let paApplyModalState = null;
let paNewResearchReveal = false;
let paNewResearchRevealTimer = 0;

function hasMulaiBabProgressCard(chNum) {
  const num = Number(chNum || 0);
  if (!num || !CHAPTERS[num - 1]) return false;
  const chParts = CHAPTERS[num - 1][2].filter(
    x =>
      partApplies(x[0]) &&
      (num !== 1 ||
        x[0] !== 'boundaries' ||
        Boolean(S.guide?.saved?.boundaries) ||
        (S.tasks || []).some(t => t.part === 'boundaries')),
  );
  if (!chParts.length) return false;
  const hasSaved = chParts.some(([pid]) => Boolean(S.guide?.saved?.[pid]));
  if (hasSaved) return true;
  return (S.tasks || []).some(
    t =>
      t.source === 'mulai' &&
      t.part &&
      PARTS[t.part]?.chapter === num &&
      (t.status === 'done' || Boolean(t.approval) || Boolean(t.workDone) || Boolean(String(t.result || '').trim())),
  );
}
if (typeof window !== 'undefined') window.hasMulaiBabProgressCard = hasMulaiBabProgressCard;

function paClassifyPeriksaCard(r, chNum, chRoman, meta = {}) {
  const scopeStr = String(r?.scope || '');
  const isWholeScope =
    r?.chapter === 'proposal' ||
    r?.chapter === 'all' ||
    r?.chapter === 'title' ||
    r?.mode === 'prep' ||
    /Keseluruhan Proposal|Keseluruhan Naskah|Kesiapan seminar|Kesiapan sidang|Judul penelitian/i.test(scopeStr);

  const activeTitle = String(S.activeResearch?.title || S.title || S.draft?.topic || '').trim();
  const revTitle = String(r?.sentTitle || r?.title || '').trim();
  const titleMismatch = Boolean(
    activeTitle && revTitle && paNormalizeTopicTitle(activeTitle) !== paNormalizeTopicTitle(revTitle),
  );

  const curBabCount = CHAPTERS.length;
  const curSusunan = typeof susunanId === 'function' ? susunanId() : 'umum';
  const revBabCount = Number(r?.sentBabCount || r?.babCountAtCheck || 0);
  const revSusunan = String(r?.sentSusunanKey || r?.susunanAtCheck || '');
  const guidelineMismatch = Boolean(
    (revBabCount && revBabCount !== curBabCount) || (revSusunan && revSusunan !== curSusunan),
  );

  const hasBabNow = chNum > 0 && hasMulaiBabProgressCard(chNum);
  const missingBabCard = !chNum || r?.hadMulaiBabAtSend === false || !hasBabNow;

  const isApplied = Boolean(meta?.appliedToMulai);
  const isMandiri = !isApplied && (isWholeScope || titleMismatch || guidelineMismatch || missingBabCard);
  const isTerhubung = !isMandiri && chNum > 0;

  let linkBadge = 'Mandiri';
  let linkBadgeTone = 'is-mandiri';
  if (isApplied) {
    linkBadge = 'Diterapkan';
    linkBadgeTone = 'is-applied';
  } else if (isTerhubung) {
    linkBadge = `Terhubung ke Bab ${chRoman}`;
    linkBadgeTone = 'is-linked';
  }

  let mandiriInfoLine = '';
  if (isMandiri && (titleMismatch || guidelineMismatch)) {
    mandiriInfoLine = `Judul penelitian atau struktur Pedoman Skripsi (${curBabCount} bab) berbeda dari penelitian aktif di Mulai Skripsi, sehingga hasil perbaikan tidak dapat diterapkan langsung ke draf bab aktif.`;
  }

  return {
    isMandiri,
    isTerhubung,
    isApplied,
    linkBadge,
    linkBadgeTone,
    mandiriInfoLine,
    metaLine: isMandiri ? 'Berdiri mandiri' : 'Judul & pedoman cocok',
  };
}

function paFilterFindingsForChapter(findings, chNum) {
  const list = Array.isArray(findings) ? findings : [];
  if (!chNum || chNum <= 0) return list;
  const scoped = list.filter(f => !f?.part || !PARTS[f.part] || PARTS[f.part].chapter === chNum);
  return scoped.length ? scoped : list.filter(f => !f?.part || !PARTS[f.part]);
}

function paBuildPeriksaDiffPairs(r, item, chNum) {
  const pairs = [];
  const findings = paFilterFindingsForChapter(r?.findings, chNum);
  const matchedRevs = (S.revisions || []).filter(
    rv => !chNum || (rv.part && PARTS[rv.part]?.chapter === chNum) || (r?.sample && rv.sample),
  );

  for (const rv of matchedRevs) {
    const partId = rv.part && PARTS[rv.part] ? rv.part : '';
    const subIdx = partId && chNum ? Math.max(1, (CHAPTERS[chNum - 1]?.[2] || []).findIndex(x => x[0] === partId) + 1) : 0;
    const partName = partId ? PARTS[partId].name : rv.topic || 'Arahan Dosen';
    const subLabel = chNum && subIdx ? `${chNum}.${subIdx} ${partName}` : partName;
    const fieldDraft = partId ? String(S.guide?.fields?.[partId]?.draft || '').trim() : '';
    const beforeRaw = fieldDraft
      ? paClip(fieldDraft, 160)
      : paClip(rv.text || r?.docExcerpt || `Isian awal bagian ${partName}.`, 160);
    const afterRaw = paClip(rv.understanding?.langkah || rv.understanding?.maksud || rv.text, 200);
    pairs.push({
      id: `rv:${rv.id || pairs.length}`,
      partId,
      subLabel,
      tag: 'Arahan Dosen',
      tagTone: 'blue',
      beforeText: beforeRaw,
      afterText: afterRaw,
    });
  }

  for (const f of findings) {
    if (pairs.length >= 4) break;
    const partId = f.part && PARTS[f.part] ? f.part : '';
    const subIdx = partId && chNum ? Math.max(1, (CHAPTERS[chNum - 1]?.[2] || []).findIndex(x => x[0] === partId) + 1) : 0;
    const partName = partId ? PARTS[partId].name : 'Temuan Alerin';
    const subLabel = chNum && subIdx ? `${chNum}.${subIdx} ${partName}` : partName;
    const fieldDraft = partId ? String(S.guide?.fields?.[partId]?.draft || '').trim() : '';
    const locClean = String(f.location || '').trim();
    const beforeRaw = locClean
      ? paClip(locClean.replace(/^[“"]|[”"]$/g, ''), 160)
      : fieldDraft
        ? paClip(fieldDraft, 160)
        : paClip(r?.docExcerpt || `${f.title}. ${f.why || ''}`, 160);
    const afterRaw = paClip(f.fix || f.why || f.title, 200);
    pairs.push({
      id: `fn:${f.id || pairs.length}`,
      findingId: f.id || '',
      partId,
      subLabel,
      tag: matchedRevs.length ? 'Temuan Tambahan Alerin' : 'Temuan Alerin',
      tagTone: matchedRevs.length ? 'slate' : 'blue',
      beforeText: beforeRaw,
      afterText: afterRaw,
    });
  }

  if (!pairs.length && typeof buildHasilPeriksaItems === 'function' && r) {
    for (const hp of buildHasilPeriksaItems(r).slice(0, 2)) {
      const partId = hp.part && PARTS[hp.part] ? hp.part : '';
      const subIdx = partId && chNum ? Math.max(1, (CHAPTERS[chNum - 1]?.[2] || []).findIndex(x => x[0] === partId) + 1) : 0;
      const partName = partId ? PARTS[partId].name : hp.title || 'Bagian Naskah';
      pairs.push({
        id: `hp:${pairs.length}`,
        partId,
        subLabel: chNum && subIdx ? `${chNum}.${subIdx} ${partName}` : partName,
        tag: hp.title || 'Saran Perbaikan',
        tagTone: 'blue',
        beforeText: paClip(hp.review?.[0] || r.docExcerpt || `Draf awal pada ${partName}.`, 160),
        afterText: paClip(hp.review?.[1] || item?.saran || 'Sesuaikan uraian dengan masukan pemeriksaan.', 200),
      });
    }
  }

  if (!pairs.length) {
    const firstPart = chNum ? (CHAPTERS[chNum - 1]?.[2] || []).find(x => partApplies(x[0])) : null;
    pairs.push({
      id: 'default:0',
      partId: firstPart?.[0] || '',
      subLabel: firstPart ? `${chNum}.1 ${firstPart[1]}` : item?.scopeText || 'Naskah Skripsi',
      tag: 'Saran Perbaikan',
      tagTone: 'blue',
      beforeText: paClip(item?.compareBefore || `Draf awal pada ${item?.scopeText || 'bagian ini'}.`, 160),
      afterText: paClip(item?.saran || 'Perjelas paparan agar selaras dengan tujuan penelitian.', 200),
    });
  }
  return pairs;
}

function triggerPaFitTransition(id, kind) {
  clearTimeout(paFitTransitionTimer);
  paFitTransition = { id, kind };
  paFitTransitionTimer = setTimeout(() => {
    paFitTransition = null;
  }, 850);
}

if (typeof window !== 'undefined') {
  window.onProgresModalClosed = () => {
    if (paDismissUpdatedBannerOnClose) {
      paDismissUpdatedBannerOnClose = false;
      paUpdatedBannerItemId = '';
      if (typeof render === 'function') render();
    }
  };
}

if (typeof document !== 'undefined' && !window.__paDeleteBindings) {
  window.__paDeleteBindings = true;
  document.addEventListener('change', ev => {
    const chk = ev.target;
    if (chk?.id === 'pa-del-all-check') {
      const btn = document.getElementById('pa-del-all-submit');
      if (btn) btn.disabled = !chk.checked;
      chk.closest('.pa-del-check-row')?.classList.toggle('is-checked', Boolean(chk.checked));
    }
    if (chk?.id === 'pa-newres-check') {
      const btn = document.getElementById('pa-newres-submit');
      if (btn) btn.disabled = !chk.checked;
      chk.closest('.pa-del-check-row')?.classList.toggle('is-checked', Boolean(chk.checked));
    }
    if (chk?.classList?.contains('pa-apply-chk') && paApplyModalState) {
      const sid = String(chk.value || '');
      if (chk.checked) paApplyModalState.selectedIds.add(sid);
      else paApplyModalState.selectedIds.delete(sid);
      chk.closest('.pa-apply-sugg-card')?.classList.toggle('is-selected', Boolean(chk.checked));
      const count = paApplyModalState.selectedIds.size;
      const total = paApplyModalState.suggestions.length;
      const countEl = document.getElementById('pa-apply-count-text');
      if (countEl) countEl.textContent = `${count} dari ${total} saran dipilih`;
      const execBtn = document.getElementById('pa-apply-exec-btn');
      if (execBtn) {
        execBtn.disabled = count === 0;
        execBtn.textContent = `Terapkan ${count} Saran ke Draf Bab ${paApplyModalState.roman}`;
      }
      const ignoreBtn = document.getElementById('pa-apply-ignore-btn');
      if (ignoreBtn) {
        ignoreBtn.style.display = count < total ? '' : 'none';
      }
    }
  });
  document.addEventListener('keydown', ev => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target?.classList?.contains('pa-list-card')) {
      const action = ev.target.getAttribute('data-action');
      if (action && typeof runAction === 'function') {
        ev.preventDefault();
        runAction(action, ev.target);
      }
    }
  });
}

const isPaMobileViewport = () =>
  typeof window !== 'undefined' && typeof window.innerWidth === 'number' && window.innerWidth <= 760;

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !window.__paMediaBound) {
  window.__paMediaBound = true;
  const mq = window.matchMedia('(max-width: 760px)');
  const onMqChange = () => {
    if (typeof route !== 'undefined' && route === 'progres' && typeof render === 'function') render();
  };
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onMqChange);
  else if (typeof mq.addListener === 'function') mq.addListener(onMqChange);
}

function paRelTime(iso) {
  if (!iso) return 'Baru saja diperbarui';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Baru saja diperbarui';
  const diffMin = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (diffMin < 2) return 'Baru saja diperbarui';
  if (diffMin < 60) return `Terakhir diperbarui ${diffMin} menit lalu`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `Terakhir diperbarui ${diffHr} jam lalu`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return 'Terakhir diperbarui kemarin';
  return `Terakhir diperbarui ${diffDay} hari lalu`;
}

function paClip(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function ensureProgresMeta() {
  if (!S.progresMeta || typeof S.progresMeta !== 'object') S.progresMeta = {};
  return S.progresMeta;
}

function buildProgresRecapItems() {
  const metaMap = ensureProgresMeta();
  const items = [];

  /* 1. Rekap dari Periksa Skripsi (S.reviews yg dikirim ke Progres Aktif, deduplikasi inspectionId) */
  const seenInspectionIds = new Set();
  for (const r of S.reviews || []) {
    if (!r || (!r.sentToProgres && !r.sample)) continue;
    const inspKey = String(r.inspectionId || r.id || '');
    if (!inspKey || seenInspectionIds.has(inspKey)) continue;
    seenInspectionIds.add(inspKey);
    const id = 'rv:' + r.id;
    const meta = metaMap[id] || {};
    const chNum = /^\d+$/.test(String(r.chapter || '')) ? +r.chapter : 0;
    const chRoman = chNum && CHAPTERS[chNum - 1] ? CHAPTERS[chNum - 1][0] : '';
    const hasFile = Array.isArray(r.files) && r.files.length > 0;
    const hasNote = Boolean(r.pasted || (r.noteText && String(r.noteText).trim()));
    const classify = paClassifyPeriksaCard(r, chNum, chRoman, meta);

    const matchedRevs = (S.revisions || []).filter(
      rv => !chNum || (rv.part && PARTS[rv.part]?.chapter === chNum) || (r.sample && rv.sample),
    );
    const findings = paFilterFindingsForChapter(r.findings, chNum);
    const points = [];

    for (const rv of matchedRevs.slice(0, 2)) {
      const text = rv.understanding?.langkah || rv.understanding?.maksud || rv.text;
      const prefix = rv.part && PARTS[rv.part] ? `${PARTS[rv.part].name}: ` : '';
      points.push({ tag: 'Arahan Dosen', tone: 'blue', text: prefix + paClip(text, 115) });
    }
    for (const f of findings.slice(0, Math.max(1, 4 - points.length))) {
      const prefix = f.part && PARTS[f.part] ? `${PARTS[f.part].name}: ` : '';
      const fTitle = String(f.title || '').trim();
      const fWhy = String(f.why || '').trim();
      const sep = fTitle && fWhy ? (/[.!?]$/.test(fTitle) ? ' ' : '. ') : '';
      points.push({ tag: 'Temuan Alerin', tone: 'slate', text: prefix + paClip(fTitle + sep + fWhy, 115) });
    }
    if (!points.length && typeof buildHasilPeriksaItems === 'function') {
      for (const hp of buildHasilPeriksaItems(r).slice(0, 3)) {
        points.push({ tag: hp.title, tone: 'blue', text: paClip(hp.review?.[0] || '', 115) });
      }
    }

    const priorityKind = matchedRevs.length ? 'Arahan Dosen' : findings.length ? 'Temuan Alerin' : 'Kelengkapan Bagian';
    const scopeText = r.scope || (chRoman ? `Bab ${chRoman} · ${CHAPTERS[chNum - 1][1]}` : 'Naskah Skripsi');
    const title = scopeText.startsWith('Perbaikan') ? scopeText : `Perbaikan ${scopeText}`;

    const keselarasan = findings.length
      ? `Struktur utama ${scopeText} sudah terbaca, namun terdapat ${findings.length} temuan penting yang perlu dipertajam agar selaras dengan ${r.title ? `judul “${paClip(r.title, 52)}”` : 'judul aktif'}.`
      : `Isi ${scopeText} sudah terbaca konsisten${r.wordCount ? ` (${r.wordCount.toLocaleString('id-ID')} kata)` : ''}. Pastikan alur pembahasan tetap terhubung dengan rumusan masalah dan tujuan penelitian.`;

    const saran = findings.length
      ? `Fokuskan perbaikan awal pada ${findings[0].location && !String(findings[0].location).startsWith('“') ? findings[0].location : PARTS[findings[0].part]?.name || scopeText}, lalu verifikasi ulang seluruh angka serta rujukan sebelum bimbingan.`
      : 'Periksa kembali sitasi, kesesuaian istilah antarbagian, dan lampirkan bukti pendukung terbaru sebelum konsultasi dengan pembimbing.';

    const allFindingsDone =
      findings.length > 0 && findings.every(f => f.resolved || (f.taskId && S.tasks?.find(t => t.id === f.taskId)?.status === 'done'));

    const isDone = meta.fit !== 'no' && meta.applied !== false && (Boolean(meta.applied) || allFindingsDone);
    const statusTone = meta.fit === 'no' ? 'warn' : isDone || meta.fit === 'yes' ? 'done' : 'blue';

    const sourceMetaLabel = classify.metaLine;
    const statusBadge = classify.linkBadge;
    const diffPairs = paBuildPeriksaDiffPairs(r, { scopeText, saran }, chNum);

    items.push({
      id,
      kind: 'periksa',
      sourceId: r.id,
      inspectionId: inspKey,
      chapterNum: chNum,
      roman: chRoman,
      scopeText,
      sourceMetaLabel,
      hasFile,
      isMandiri: classify.isMandiri,
      isTerhubung: classify.isTerhubung,
      isAppliedToMulai: classify.isApplied,
      linkBadge: classify.linkBadge,
      linkBadgeTone: classify.linkBadgeTone,
      mandiriInfoLine: classify.mandiriInfoLine,
      diffPairs,
      badgeLeft: 'Periksa Skripsi',
      badgeRight: statusBadge,
      statusTone,
      title,
      subtitle: String(r.title || S.title || '').trim(),
      detailTitle: title,
      updatedAt: r.date,
      updatedLabel: paRelTime(r.date),
      prioritySummary: `${points.length} poin perbaikan siap ditinjau · Prioritas: ${priorityKind}`,
      points,
      keselarasan,
      saran,
      applyLabel: chRoman ? `Unduh Draf Bab ${chRoman} (.docx)` : 'Unduh Draf Perbaikan (.docx)',
      viewAction: `pa-periksa-preview:${r.id}`,
      compareBefore:
        r.docExcerpt ||
        r.noteText ||
        (hasFile ? `Berkas terunggah: ${r.files.map(f => f.name).join(', ')}` : `Draf awal pada ${scopeText}.`),
      compareAfter: points.map((pt, i) => `${i + 1}. [${pt.tag}] ${pt.text}`).join('\n') + `\n\nSaran: ${saran}`,
      pct: isDone ? 100 : meta.confirmed ? 85 : meta.fit === 'yes' ? 75 : findings.length ? 35 : 50,
      isDone,
      meta,
    });
  }

  /* 2. Rekap dari Mulai Skripsi (penyusunan bab & rancangan judul) */
  for (let chIdx = 1; chIdx <= CHAPTERS.length; chIdx++) {
    const ch = CHAPTERS[chIdx - 1];
    const chParts = ch[2].filter(
      x =>
        partApplies(x[0]) &&
        (chIdx !== 1 ||
          x[0] !== 'boundaries' ||
          Boolean(S.guide?.saved?.boundaries) ||
          (S.tasks || []).some(t => t.part === 'boundaries')),
    );
    if (!chParts.length) continue;

    const savedParts = chParts.filter(([pid]) => Boolean(S.guide?.saved?.[pid]));
    const workedMulaiTasks = (S.tasks || []).filter(
      t =>
        t.source === 'mulai' &&
        t.part &&
        PARTS[t.part]?.chapter === chIdx &&
        (t.status === 'done' || Boolean(t.approval) || Boolean(t.workDone) || Boolean(String(t.result || '').trim())),
    );
    if (!savedParts.length && !workedMulaiTasks.length) continue;

    const id = 'mulai-bab:' + chIdx;
    const meta = metaMap[id] || {};
    const doneCount = chParts.filter(
      ([pid]) => Boolean(S.guide?.saved?.[pid]) || S.tasks?.some(t => t.part === pid && t.status === 'done'),
    ).length;

    let latestIso = '';
    for (const [pid] of savedParts) {
      const ts = S.guide?.saved?.[pid];
      if (ts && (!latestIso || ts > latestIso)) latestIso = ts;
    }
    if (!latestIso) latestIso = S.konteks?.savedAt || '';

    const points = chParts.slice(0, 4).map(([pid, pName]) => {
      const fields = S.guide?.fields?.[pid] || {};
      const firstVal = Object.values(fields).find(v => String(v || '').trim());
      const isSaved = Boolean(S.guide?.saved?.[pid]) || S.tasks?.some(t => t.part === pid && t.status === 'done');
      const desc = firstVal
        ? paClip(firstVal, 115)
        : STEP_BY_PART[pid] || `Lengkapi bagian ${pName.toLowerCase()}.`;
      return { tag: pName, tone: isSaved ? 'green' : 'slate', text: desc };
    });

    const nextPending = chParts.find(([pid]) => !S.guide?.saved?.[pid]);
    const activeTitle = S.title || S.activeResearch?.title || S.draft?.topic || '';
    const hasPedoman = Boolean(S.files?.some(f => f.context === 'pedoman') || S.pedoman?.uploaded);
    const isDone =
      meta.fit !== 'no' &&
      (Boolean(meta.applied) ||
        (meta.applied !== false &&
          chParts.length > 0 &&
          chParts.every(([pid]) => S.tasks?.some(t => t.part === pid && t.status === 'done'))));
    const statusBadge = meta.updatedFromPeriksa
      ? 'Diperbarui dari Periksa Skripsi'
      : isDone
        ? 'Sudah Diterapkan'
        : meta.fit === 'no'
          ? 'Perlu Perbaikan'
          : meta.fit === 'yes'
            ? 'Sudah Sesuai'
            : `${Math.max(1, doneCount)}/${chParts.length} Tahap Selesai`;
    const linkBadge = meta.updatedFromPeriksa
      ? 'Diperbarui dari Periksa Skripsi'
      : meta.fit === 'no'
        ? 'Perlu Perbaikan'
        : '';
    const linkBadgeTone = meta.updatedFromPeriksa ? 'is-linked' : meta.fit === 'no' ? 'is-warn' : '';
    const statusTone = meta.fit === 'no' ? 'warn' : isDone || doneCount === chParts.length || meta.fit === 'yes' ? 'done' : 'blue';
    const subParts = chParts.map(([pid, pName]) => {
      const f = S.guide?.fields?.[pid] || {};
      const val = String(f.draft || Object.values(f).find(v => String(v || '').trim()) || '').trim();
      const saved = Boolean(S.guide?.saved?.[pid]) || S.tasks?.some(t => t.part === pid && t.status === 'done');
      return {
        id: pid,
        name: PARTS[pid]?.name || pName,
        isSaved: saved,
        summary: val ? paClip(val, 115) : '',
      };
    });

    items.push({
      id,
      kind: 'mulai',
      isMulaiBab: true,
      hasPedoman,
      chapterNum: chIdx,
      roman: ch[0],
      chapterTitle: ch[1],
      rawDoneCount: doneCount,
      doneCount: Math.max(1, doneCount),
      totalParts: chParts.length,
      allSubPartsDone: chParts.length > 0 && doneCount >= chParts.length,
      subParts,
      nextPending: nextPending ? { id: nextPending[0], name: PARTS[nextPending[0]]?.name || nextPending[1] } : null,
      badgeLeft: `Bab ${ch[0]} · ${ch[1]}`,
      badgeRight: statusBadge,
      linkBadge,
      linkBadgeTone,
      statusTone,
      title: `Hasil Penyusunan Bab ${ch[0]}`,
      subtitle: activeTitle,
      detailTitle: `Hasil Penyusunan Bab ${ch[0]}`,
      updatedAt: latestIso,
      updatedLabel: paRelTime(latestIso),
      prioritySummary: `${chParts.length} bagian penyusunan · Progres ${Math.max(1, doneCount)}/${chParts.length} tahap`,
      points,
      keselarasan: `Penyusunan Bab ${ch[0]} (${ch[1]}) sudah mencakup ${Math.max(1, doneCount)} dari ${chParts.length} subbagian${activeTitle ? ` dan terarah ke fokus “${paClip(activeTitle, 52)}”` : ''}.`,
      saran: nextPending
        ? `Analisa keselarasan penuh Bab ${ch[0]} akan otomatis disusun Alerin setelah seluruh tahap (${chParts.filter(([pid]) => !S.guide?.saved?.[pid]).map(([pid, pName]) => PARTS[pid]?.name || pName).join(', ')}) selesai dilengkapi.`
        : `Seluruh subbagian utama Bab ${ch[0]} sudah tersusun. Tinjau ulang kesesuaian antarparagraf sebelum berlanjut ke bimbingan.`,
      applyLabel: `Unduh Draf Bab ${ch[0]} (.docx)`,
      viewAction: `pa-draft-preview:${id}`,
      compareBefore: `Isian Bab ${ch[0]} (${Math.max(1, doneCount)}/${chParts.length} subbagian tersimpan di Mulai Skripsi).`,
      compareAfter: points.map((pt, i) => `${i + 1}. [${pt.tag}] ${pt.text}`).join('\n') + `\n\nSaran: ${nextPending ? `Lengkapi ${nextPending[1]}.` : 'Siap ditinjau pembimbing.'}`,
      pct: Math.round((doneCount / Math.max(1, chParts.length)) * 100),
      isDone,
      meta,
    });
  }

  /* 3. Penyusunan Judul & Sampul dari Mulai Skripsi (tampil bersama progress bab maupun sebelum mulai bab) */
  const chosenTitle = S.title || S.activeResearch?.title || S.draft?.topic || '';
  if ((S.draftReady || S.titleChosenAt || S.activeResearch?.title) && chosenTitle) {
    const id = 'mulai-judul';
    const meta = metaMap[id] || {};
    const isDone = Boolean(meta.applied);
    const hasPedoman = Boolean(S.files?.some(f => f.context === 'pedoman') || S.pedoman?.uploaded);
    const statusBadge = isDone
      ? 'Sudah Diterapkan'
      : meta.fit === 'no'
        ? 'Perlu Perbaikan'
        : meta.fit === 'yes'
          ? 'Sudah Sesuai'
          : '';
    const statusTone = meta.fit === 'no' ? 'warn' : isDone || meta.fit === 'yes' ? 'done' : 'blue';
    const points = [
      { tag: 'Topik & Masalah', tone: 'blue', text: paClip(S.draft?.phenomenon || chosenTitle, 115) },
      { tag: 'Subjek & Lokasi', tone: 'slate', text: paClip(S.draft?.location || 'Subjek dan konteks penelitian pada rancangan awal.', 115) },
      { tag: 'Metode & Teori', tone: 'green', text: paClip(S.draft?.idea || S.draft?.method || 'Arah teori dan pendekatan awal dari Mulai Skripsi.', 115) },
    ];
    items.unshift({
      id,
      kind: 'mulai',
      isCoverTask: true,
      chapterNum: 0,
      hasPedoman,
      badgeLeft: 'Penyusunan Judul - Cover Skripsi',
      badgeRight: statusBadge,
      statusTone,
      title: 'Penyusunan Judul Penelitian',
      subtitle: chosenTitle,
      detailTitle: 'Penyusunan Judul Penelitian',
      updatedAt: S.titleChosenAt || S.konteks?.savedAt || '',
      updatedLabel: paRelTime(S.titleChosenAt || S.konteks?.savedAt),
      prioritySummary: '3 poin arah penelitian siap ditinjau · Prioritas: Penyusunan Judul',
      points,
      fokusText: 'Variabel, objek audiens, dan lokasi penelitian sudah tergambar jelas sehingga siap diturunkan ke Bab I.',
      saranText: 'Pastikan judul dan outline awal ini didiskusikan dengan dosen pembimbing sebelum masuk ke pengumpulan data.',
      keselarasan: `Arah penelitian awal untuk “${paClip(chosenTitle, 58)}” sudah terbentuk dan siap diturunkan ke penyusunan Bab I.`,
      saran: 'Pastikan judul dan outline awal ini didiskusikan dengan dosen pembimbing sebelum masuk ke pengumpulan data.',
      applyLabel: 'Unduh Draf Sampul & Outline (.docx)',
      viewAction: `pa-cover-preview:${id}`,
      compareBefore: `Topik awal: ${chosenTitle}`,
      compareAfter: `Judul Skripsi: ${chosenTitle}\n` + points.map((pt, i) => `${i + 1}. [${pt.tag}] ${pt.text}`).join('\n'),
      pct: isDone ? 100 : meta.confirmed ? 90 : meta.fit === 'yes' ? 75 : 50,
      isDone,
      meta,
    });
  }

  return items;
}

function progressLists() {
  const all = buildProgresRecapItems();
  return {
    sedang: all.filter(item => !item.isDone),
    selesai: all.filter(item => item.isDone),
  };
}
/* Tiga slot: Prioritas Utama, Prioritas Berikutnya, Pekerjaan Paralel. Slot tanpa calon yang siap dibiarkan kosong. */
function activeSlots(list) {
  const r = slotRoles(list);
  const cells = [];
  if (r.pu) cells.push([r.pu, SLOTS[0]]);
  r.pb.forEach(t => cells.push([t, SLOTS[1]]));
  r.par.forEach(t => cells.push([t, SLOTS[2]]));
  list.forEach(t => {
    if (!cells.some(c => c[0] === t)) cells.push([t, slotName(t) || 'Prioritas']);
  });
  const readyPar = r.par.find(taskReady);
  const noPu = !r.pu && list.length
    ? `<div class="mb">${note(`<strong>Belum ada Prioritas Utama yang siap dikerjakan.</strong> ${r.pb[0] ? e(`“${r.pb[0].title}” ${waitLabel(r.pb[0]).charAt(0).toLowerCase() + waitLabel(r.pb[0]).slice(1)}.`) : ''} ${readyPar ? e(`Kerjakan dulu “${readyPar.title}” di slot Pekerjaan Paralel.`) : ''}`, 'amber')}</div>`
    : '';
  return `${noPu}<div class="task-grid b18-task-list">${cells.map(([t, n]) => taskCard(t, n)).join('')}</div>`;
}
function progresGuideCard() {
  if (S.settings.hideProgresGuide) return '';
  return `
    <section class="card b18-progres-guide" aria-label="Membaca Progres Aktif">
      <div class="b18-guide-header">
        <div class="b18-guide-header-text">
          <h2>Membaca Progres Aktif</h2>
          <p>Pahami urutan prioritas agar pengerjaan skripsi tetap fokus, teratur, dan selesai tepat waktu.</p>
        </div>
        <button type="button" class="btn b18-btn-mengerti b18-btn-mengerti-desktop" data-action="dismiss-progres-guide">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3.33 8.5L6.67 11.5L12.67 4.5" stroke="#125AB5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>Mengerti</span>
        </button>
      </div>
      <div class="b18-guide-cards">
        <div class="b18-guide-card">
          <div class="b18-guide-bar"></div>
          <div class="b18-guide-card-content">
            <div class="b18-guide-card-head">
              <div class="b18-guide-icon-box">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6.5" stroke="#125AB5" stroke-width="1.33"/>
                  <circle cx="8" cy="8" r="3.5" stroke="#125AB5" stroke-width="1.33"/>
                  <circle cx="8" cy="8" r="1" fill="#125AB5"/>
                </svg>
              </div>
              <span class="b18-guide-badge">1 · PRIORITAS UTAMA</span>
            </div>
            <p class="b18-guide-desc">Pekerjaan yang bisa langsung kamu kerjakan dan paling menentukan langkah berikutnya. Alerin memilihnya dari pekerjaan yang membuka pekerjaan lain, arahan dosen yang menghambat, atau tenggat terdekat.</p>
          </div>
        </div>
        <div class="b18-guide-card">
          <div class="b18-guide-bar"></div>
          <div class="b18-guide-card-content">
            <div class="b18-guide-card-head">
              <div class="b18-guide-icon-box">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="#125AB5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="b18-guide-badge">2 · PRIORITAS BERIKUTNYA</span>
            </div>
            <p class="b18-guide-desc">Pekerjaan yang paling dekat setelah Prioritas Utama. Kalau masih menunggu pekerjaan lain selesai, kamu tetap bisa melihat detailnya. Periksa Pekerjaan dan Catat Sebagai Selesai baru terbuka setelah pekerjaan sebelumnya selesai.</p>
          </div>
        </div>
        <div class="b18-guide-card">
          <div class="b18-guide-bar"></div>
          <div class="b18-guide-card-content">
            <div class="b18-guide-card-head">
              <div class="b18-guide-icon-box">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 5L8 2L14 5L8 8L2 5Z" stroke="#125AB5" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M2 8.5L8 11.5L14 8.5" stroke="#125AB5" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M2 12L8 15L14 12" stroke="#125AB5" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="b18-guide-badge">3 · BAGIAN BERIKUTNYA</span>
            </div>
            <p class="b18-guide-desc">Bagian skripsi selanjutnya, diambil dari struktur Mulai Skripsi sesuai urutannya. Jadi kamu sudah tahu apa yang menyusul setelah dua pekerjaan di atas. Kalau bagian ini masih bergantung pada bagian sebelumnya, aturannya sama seperti Prioritas Berikutnya.</p>
          </div>
        </div>
        <button type="button" class="btn b18-btn-mengerti b18-btn-mengerti-mobile" data-action="dismiss-progres-guide">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3.33 8.5L6.67 11.5L12.67 4.5" stroke="#125AB5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>Mengerti</span>
        </button>
      </div>
    </section>
  `;
}

function progresPositionStrip() {
  const st = stageInfo();
  const title = st.confirmed ? positionLabel(st.idx) : 'Pilih Tahap Terakhir';
  const meta = st.confirmed ? positionSource() : 'Belum dikonfirmasi';
  return `
    <section class="card b18-progres-pos-strip" aria-label="Posisi Penelitian">
      <div class="b18-pos-strip-text">
        <span class="b18-pos-eyebrow">POSISI PENELITIANMU</span>
        <strong class="b18-pos-strong">${e(title)}</strong>
        <span class="b18-pos-meta">${e(meta)}</span>
      </div>
      <button type="button" class="btn b18-pos-btn" data-action="pos-edit">
        <span>Perbarui Posisi</span>
      </button>
    </section>
  `;
}

function progresSyncContext(tabs) {
  return `
    <div class="card b18-sync-context" aria-label="Konteks pekerjaan penting">
      <div class="b18-sync-text">
        <strong>Tiga hal yang paling penting dikerjakan</strong>
        <p>${tabs.aktif.length}/3 pekerjaan aktif · ${tabs.antre.length} di antrean. Arahan dosen dan temuan pemeriksaan terhubung ke pekerjaan yang sama.</p>
      </div>
      <button type="button" class="btn b18-btn-peta" data-action="nav:peta">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
          <line x1="8" y1="2" x2="8" y2="18"></line>
          <line x1="16" y1="6" x2="16" y2="22"></line>
        </svg>
        <span>Buka Timeline Skripsi</span>
      </button>
    </div>
  `;
}

function paToolbar(tabs) {
  const animateTab =
    paFitTransition && (paFitTransition.kind === 'to-selesai' || paFitTransition.kind === 'to-sedang-reason');
  return `
    <div class="pa-toolbar">
      <div class="pa-tabs" role="tablist" aria-label="Status progres aktif">
        ${PROGRESS_TABS.map(([k, l]) => `
          <button type="button" class="pa-tab-btn${progressTab === k ? ' is-active' : ''}${progressTab === k && animateTab ? ' is-tab-entering' : ''}" data-action="pa-tab:${k}" role="tab" aria-selected="${progressTab === k}">
            ${l} (${tabs[k].length})
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function paEmptyView(tabKey, totalCount, activeFilter = 'all') {
  if (!totalCount) {
    const hasHistory = Array.isArray(S.history) && S.history.length > 0;
    const descHtml = hasHistory
      ? 'Ruang kerjamu sedang kosong dan siap dipakai untuk penelitian baru.<br class="pk-dt-only"> Catatan hasil sebelumnya tetap tersimpan di halaman Riwayat.'
      : 'Rekap hasil dari Mulai Skripsi dan Periksa Skripsi akan muncul di sini.<br class="pk-dt-only"> Seluruh catatan aktivitasmu tetap tersimpan di halaman Riwayat.';
    return `
      <div class="pa-empty-card" aria-label="Belum ada progres aktif">
        <div class="pa-empty-ico" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
            <path d="M9 12h6" />
            <path d="M9 16h4" />
          </svg>
        </div>
        <h2 class="pa-empty-title">Belum Ada Progres Aktif</h2>
        <p class="pa-empty-desc">${descHtml}</p>
        <div class="pa-empty-actions">
          <button type="button" class="btn primary pa-empty-btn-primary" data-action="nav:mulai">Mulai Skripsi</button>
          <button type="button" class="btn pa-empty-btn-secondary" data-action="nav:periksa">Periksa Skripsi</button>
          <button type="button" class="btn pa-empty-btn-secondary pa-empty-btn-riwayat" data-action="nav:riwayat">${I('history')}<span>Buka Riwayat</span></button>
        </div>
      </div>
    `;
  }
  if (activeFilter === 'mulai') {
    return `
      <div class="pa-empty-card" aria-label="Belum ada progres dari Mulai Skripsi">
        <div class="pa-empty-ico" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>
        <h2 class="pa-empty-title">Belum Ada Progres dari Mulai Skripsi</h2>
        <p class="pa-empty-desc">${tabKey === 'selesai' ? 'Belum ada hasil penyusunan dari Mulai Skripsi yang ditandai selesai.' : 'Hasil penyusunan judul atau bab dari Mulai Skripsi akan muncul di sini setelah kamu mengerjakannya.'}</p>
        <div class="pa-empty-actions">
          <button type="button" class="btn primary pa-empty-btn-primary" data-action="nav:mulai">Mulai Skripsi</button>
          <button type="button" class="btn pa-empty-btn-secondary" data-action="pa-filter:all">Tampilkan Semua</button>
        </div>
      </div>
    `;
  }
  if (activeFilter === 'periksa') {
    return `
      <div class="pa-empty-card" aria-label="Belum ada progres dari Periksa Skripsi">
        <div class="pa-empty-ico" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        </div>
        <h2 class="pa-empty-title">Belum Ada Progres dari Periksa Skripsi</h2>
        <p class="pa-empty-desc">${tabKey === 'selesai' ? 'Belum ada hasil perbaikan dari Periksa Skripsi yang ditandai selesai.' : 'Temuan dan saran perbaikan dari Periksa Skripsi akan muncul di sini setelah kamu memeriksa naskah.'}</p>
        <div class="pa-empty-actions">
          <button type="button" class="btn primary pa-empty-btn-primary" data-action="nav:periksa">Periksa Skripsi</button>
          <button type="button" class="btn pa-empty-btn-secondary" data-action="pa-filter:all">Tampilkan Semua</button>
        </div>
      </div>
    `;
  }
  if (tabKey === 'sedang') {
    return `
      <div class="pa-empty-card" aria-label="Semua progres sudah selesai">
        <div class="pa-empty-ico is-green" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h2 class="pa-empty-title">Semua Progres Sudah Selesai</h2>
        <p class="pa-empty-desc is-desktop-single-line">Seluruh hasil Mulai Skripsi dan Periksa Skripsi saat ini sudah selesai ditinjau dan diterapkan.</p>
        <div class="pa-empty-actions">
          <button type="button" class="btn pa-empty-btn-secondary" data-action="pa-tab:selesai">Lihat Selesai Dikerjakan</button>
        </div>
      </div>
    `;
  }
  return `
    <div class="pa-empty-card" aria-label="Belum ada progres selesai">
      <div class="pa-empty-ico" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
      <h2 class="pa-empty-title">Belum Ada Progres Selesai</h2>
      <p class="pa-empty-desc">Hasil yang sudah kamu konfirmasi dan terapkan dari tab Sedang Dikerjakan akan tercatat rapi di sini.</p>
      <div class="pa-empty-actions">
        <button type="button" class="btn primary pa-empty-btn-primary" data-action="pa-tab:sedang">Lihat Sedang Dikerjakan</button>
      </div>
    </div>
  `;
}

function paCoverData(item) {
  const p = S.profile || {};
  const majorRaw = p.major || 'Manajemen';
  const defaultFaculty = /komunikasi|sosiologi|hukum|psikologi|ilmukom/i.test(majorRaw)
    ? 'Fakultas Ilmu Sosial dan Ilmu Politik'
    : /informatika|komputer|teknik/i.test(majorRaw)
      ? 'Fakultas Ilmu Komputer'
      : 'Fakultas Ekonomi dan Bisnis';
  const nowYear = new Date().getFullYear();
  return {
    docType: p.level === 'S2' ? 'TESIS' : p.level === 'S3' ? 'DISERTASI' : 'SKRIPSI',
    title: item?.subtitle || S.title || S.activeResearch?.title || S.draft?.topic || 'Rancangan Judul Penelitian',
    name: p.name && p.name !== 'Naya' ? p.name : 'Naya Putri',
    nim: p.nim || 'NIM. 22041360xxxx',
    major: majorRaw.toUpperCase(),
    faculty: (p.faculty || defaultFaculty).toUpperCase(),
    campus: (p.campus || '').toUpperCase(),
    year: `${nowYear}/${nowYear + 1}`,
  };
}

function paCoverSheetHtml(cover, logoUrl, isModal = false, opts = {}) {
  const hideNim = Boolean(opts && opts.hideNim);
  const showNim = !hideNim && Boolean(S.profile?.nim);
  return `
    <div class="pa-cover-sheet${isModal ? ' is-modal' : ''}">
      <div class="pa-cover-top-label">${e(cover.docType)}</div>
      <div class="pa-cover-title">${e(String(cover.title || '').toUpperCase())}</div>
      <div class="pa-cover-logo-slot">
        ${
          logoUrl
            ? `<img src="${e(logoUrl)}" alt="Logo kampus" class="pa-cover-logo-img">`
            : '<div class="pa-cover-logo-placeholder"><span>Logo<br>kampus</span></div>'
        }
      </div>
      <p class="pa-cover-purpose">Diajukan untuk memenuhi salah satu syarat memperoleh gelar akademik</p>
      <div class="pa-cover-author-block">
        <span class="pa-cover-author-by">Disusun oleh:</span>
        <strong class="pa-cover-author-name">${e(cover.name)}</strong>
        ${showNim ? `<span class="pa-cover-author-nim">${e(cover.nim)}</span>` : ''}
      </div>
      <div class="pa-cover-footer">
        <div>${e(cover.major)}</div>
        <div>${e(cover.faculty)}</div>
        ${cover.campus ? `<div>${e(cover.campus)}</div>` : ''}
        <div>${e(cover.year)}</div>
      </div>
    </div>
  `;
}

function fileToCoverDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const raw = String(reader.result || '');
      if (file.type === 'image/svg+xml' && typeof document !== 'undefined') {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = 240;
            canvas.height = 240;
            canvas.getContext('2d').drawImage(img, 0, 0, 240, 240);
            resolve(canvas.toDataURL('image/png'));
          } catch {
            resolve(raw);
          }
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      } else {
        resolve(raw);
      }
    };
    reader.readAsDataURL(file);
  });
}

async function handleCoverLogoUpload(itemId, file) {
  if (!file) return;
  const okType = /^image\/(png|jpe?g|webp|svg\+xml)$/i.test(file.type) || /\.(png|jpe?g|webp|svg)$/i.test(file.name);
  if (!okType) {
    toast('Gunakan gambar PNG, JPG, WEBP, atau SVG untuk logo kampus.', 'warn');
    return;
  }
  if (file.size > 5 * 1048576) {
    toast('Ukuran logo maksimal 5 MB.', 'warn');
    return;
  }
  const logoBanner = document.querySelector(`[data-pa-logo-upload="${itemId}"]`)?.closest('.pa-logo-banner');
  const idPrefix = 'pa-logo-up';
  const showLogoProgress = (pct, step, done = false) => {
    if (typeof buildUploadProgressCardHtml !== 'function' || !logoBanner) return;
    let wrap = logoBanner.parentElement?.querySelector('[data-upload-progress="pa-logo"]');
    if (!wrap) {
      logoBanner.insertAdjacentHTML(
        'afterend',
        `<div class="ctx-upload-progress-wrap" data-upload-progress="pa-logo">${buildUploadProgressCardHtml({
          idPrefix,
          name: file.name,
          size: file.size,
          pct,
          done,
          loadingTitle: 'Mengunggah logo kampus…',
          doneTitle: 'Logo siap digunakan',
          step,
        })}</div>`,
      );
      return;
    }
    const card = document.getElementById(`${idPrefix}-card`);
    if (card) {
      card.classList.toggle('is-complete', done);
      const bar = document.getElementById(`${idPrefix}-bar`);
      const pctEl = document.getElementById(`${idPrefix}-pct`);
      const stepEl = document.getElementById(`${idPrefix}-step`);
      const titleEl = document.getElementById(`${idPrefix}-title`);
      if (bar) bar.style.width = `${Math.max(4, pct)}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (stepEl) stepEl.textContent = step;
      if (titleEl) titleEl.textContent = done ? 'Logo siap digunakan' : 'Mengunggah logo kampus…';
    }
  };
  try {
    showLogoProgress(20, 'Memeriksa format gambar…');
    await new Promise(r => setTimeout(r, 420));
    showLogoProgress(58, 'Memproses logo untuk sampul…');
    const [dataUrl] = await Promise.all([
      fileToCoverDataUrl(file),
      new Promise(r => setTimeout(r, 560)),
    ]);
    showLogoProgress(100, 'Logo berhasil ditambahkan', true);
    await new Promise(r => setTimeout(r, 620));
    const map = ensureProgresMeta();
    map[itemId] = { ...(map[itemId] || {}), coverLogo: dataUrl, coverLogoIsSample: false };
    persist();
    render();
    toast('Logo kampus berhasil ditambahkan ke halaman sampul.');
  } catch (err) {
    document.querySelectorAll('[data-upload-progress="pa-logo"]').forEach(el => el.remove());
    toast(err?.message || 'Logo belum dapat diproses.', 'warn');
  }
}
window.handleCoverLogoUpload = handleCoverLogoUpload;

function dataUrlToUint8Array(dataUrl) {
  const idx = String(dataUrl || '').indexOf(',');
  if (idx < 0 || typeof atob !== 'function') return null;
  const bin = atob(dataUrl.slice(idx + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function ensureDocxLibrary() {
  if (typeof window !== 'undefined' && window.docx) return window.docx;
  if (typeof docx !== 'undefined') return docx;
  if (typeof loadScript === 'function') {
    await loadScript('vendor/docx.js');
  }
  const lib = (typeof window !== 'undefined' && window.docx) || (typeof docx !== 'undefined' ? docx : null);
  if (!lib) {
    throw new Error('Pustaka DOCX belum dapat dimuat. Periksa koneksi lalu coba lagi.');
  }
  return lib;
}

function paDocxCoverParagraphs(cover, logoUrl, docxLib, opts = {}) {
  const { Paragraph, TextRun, AlignmentType, ImageRun } = docxLib;
  const hideNim = Boolean(opts && opts.hideNim);
  const center = (text, optsRun = {}, after = 160, before = 0) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before, after },
      children: [new TextRun({ text, font: 'Times New Roman', ...optsRun })],
    });

  let logoChildren = [];
  const imgBytes = logoUrl && /^data:image\/(png|jpe?g)/i.test(logoUrl) ? dataUrlToUint8Array(logoUrl) : null;
  if (imgBytes && ImageRun) {
    const imgType = /^data:image\/jpe?g/i.test(logoUrl) ? 'jpg' : 'png';
    try {
      logoChildren = [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 700, after: 700 },
          children: [new ImageRun({ data: imgBytes, transformation: { width: 115, height: 115 }, type: imgType })],
        }),
      ];
    } catch {
      logoChildren = [center('[ Logo Kampus ]', { size: 22, color: '64748B', italics: true }, 900, 900)];
    }
  } else {
    logoChildren = [center('[ Logo Kampus ]', { size: 22, color: '64748B', italics: true }, 900, 900)];
  }

  return [
    center(cover.docType, { size: 28, bold: true }, 420, 200),
    center(String(cover.title || '').toUpperCase(), { size: 28, bold: true }, 500, 120),
    ...logoChildren,
    center('Diajukan untuk memenuhi salah satu syarat memperoleh gelar akademik', { size: 22 }, 480, 100),
    center('Disusun oleh:', { size: 22 }, 100, 100),
    center(cover.name, { size: 24, bold: true }, hideNim ? 900 : 80, 0),
    ...(hideNim ? [] : [center(cover.nim, { size: 22 }, 900, 0)]),
    center(cover.major, { size: 24, bold: true }, 60, 200),
    center(cover.faculty, { size: 24, bold: true }, 60, 0),
    ...(cover.campus ? [center(cover.campus, { size: 24, bold: true }, 60, 0)] : []),
    center(cover.year, { size: 24, bold: true }, 120, 0),
  ];
}

async function downloadCoverOutlineDocx(item) {
  const cover = paCoverData(item);
  const logoUrl = item.meta?.coverLogo || '';
  const safeName = (cover.title || 'Sampul_Outline_Skripsi').slice(0, 38).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `Sampul_Outline_${safeName}.docx`;

  const docxLib = await ensureDocxLibrary();
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } = docxLib;
  const coverParagraphs = paDocxCoverParagraphs(cover, logoUrl, docxLib, { hideNim: true });

  const bundle = typeof currentBundle === 'function' ? currentBundle(S.activeResearch?.index || 0) : null;
  const outlineLines = bundle?.outline && typeof outlineText === 'function'
    ? outlineText(bundle.outline).split('\n').filter(Boolean)
    : (item.points || []).map((pt, i) => `${i + 1}. ${pt.tag}: ${pt.text}`);

  const outlineParagraphs = [
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ text: 'Outline & Arah Penelitian Awal', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
    new Paragraph({
      spacing: { after: 180 },
      children: [new TextRun({ text: 'Judul Terpilih: ', font: 'Times New Roman', bold: true }), new TextRun({ text: cover.title, font: 'Times New Roman' })],
    }),
    ...outlineLines.map(
      line =>
        new Paragraph({
          spacing: { after: 120 },
          children: [new TextRun({ text: line, font: 'Times New Roman' })],
        }),
    ),
    new Paragraph({
      spacing: { before: 220, after: 100 },
      children: [new TextRun({ text: 'Analisa & Saran Alerin', font: 'Times New Roman', bold: true })],
    }),
    new Paragraph({
      spacing: { after: 100 },
      children: [new TextRun({ text: '• Fokus Judul: ', font: 'Times New Roman', bold: true }), new TextRun({ text: item.fokusText || '', font: 'Times New Roman' })],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [new TextRun({ text: '• Saran Bimbingan: ', font: 'Times New Roman', bold: true }), new TextRun({ text: item.saranText || '', font: 'Times New Roman' })],
    }),
  ];

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: `Sampul & Outline - ${cover.title}`,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children: [...coverParagraphs, ...outlineParagraphs] }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

function buildMulaiManuscriptData(focusChIdx = 1) {
  const cover = paCoverData(null);
  const metaMap = ensureProgresMeta();
  const coverMeta = metaMap['mulai-judul'] || {};
  const d = !S.draftSample && S.draft ? S.draft : {};
  const method = String(S.konteks?.method || '').trim();

  const chapterStates = CHAPTERS.map((ch, idx) => {
    const chIdx = idx + 1;
    const chParts = ch[2].filter(
      x =>
        partApplies(x[0]) &&
        (chIdx !== 1 ||
          x[0] !== 'boundaries' ||
          Boolean(S.guide?.saved?.boundaries) ||
          (S.tasks || []).some(t => t.part === 'boundaries')),
    );
    const hasProgress = chParts.some(([pid]) => {
      const f = S.guide?.fields?.[pid];
      const hasFieldVal = f && (String(f.draft || '').trim() || Object.entries(f).some(([k, v]) => k !== 'draft' && String(v || '').trim()));
      const hasSaved = Boolean(S.guide?.saved?.[pid]);
      const hasTask = (S.tasks || []).some(t => t.source === 'mulai' && t.part === pid);
      return hasFieldVal || hasSaved || hasTask;
    });
    return { chIdx, roman: ch[0], title: ch[1], chParts, hasProgress };
  });

  const highestProgressed = chapterStates.reduce((acc, c) => (c.hasProgress ? Math.max(acc, c.chIdx) : acc), 1);
  const maxChIdx = Math.max(focusChIdx || 1, highestProgressed);

  let composedSubCount = 0;
  let totalSubCount = 0;
  let wordCount = 0;

  const chapters = chapterStates
    .filter(c => c.chIdx <= maxChIdx && c.chParts.length > 0)
    .map(c => {
      let chComposedCount = 0;
      const subs = c.chParts.map(([pid, pName, fieldDefs], subIdx) => {
        totalSubCount += 1;
        const fields = S.guide?.fields?.[pid] || {};
        const isSaved = Boolean(S.guide?.saved?.[pid]);
        const draftText = String(fields.draft || '').trim();
        const fieldPoints = (fieldDefs || [])
          .map((fDef, fi) => {
            const label = String(fDef || '').split('|')[0];
            const val = String(fields['f' + fi] || '').trim();
            return val ? { label, value: val } : null;
          })
          .filter(Boolean);
        const isComposed = isSaved || Boolean(draftText) || fieldPoints.length > 0;
        if (isComposed) {
          chComposedCount += 1;
          composedSubCount += 1;
        }
        const subText = [draftText, ...fieldPoints.map(pt => pt.value)].filter(Boolean).join(' ');
        if (subText) wordCount += subText.trim().split(/\s+/).filter(Boolean).length;
        return {
          id: pid,
          num: `${c.chIdx}.${subIdx + 1}`,
          name: PARTS[pid]?.name || pName,
          isSaved,
          isComposed,
          draftText,
          fieldPoints,
        };
      });

      return {
        chIdx: c.chIdx,
        roman: c.roman,
        title: c.title,
        isFocused: c.chIdx === (focusChIdx || 1),
        chComposedCount,
        totalParts: subs.length,
        subs,
      };
    });

  return {
    focusChIdx: focusChIdx || 1,
    cover,
    coverLogo: coverMeta.coverLogo || '',
    topic: String(d.topic || '').trim(),
    phenomenon: String(d.phenomenon || '').trim(),
    location: String(d.location || '').trim(),
    idea: String(d.idea || '').trim(),
    method,
    chapters,
    composedSubCount,
    totalSubCount,
    wordCount,
  };
}

function paFormatDraftParagraphs(text) {
  const lines = String(text || '')
    .split(/\r?\n+/)
    .map(line => line.trim())
    .filter(Boolean);
  if (!lines.length) return '';

  const blocks = [];
  let listItems = [];
  const flushList = () => {
    if (!listItems.length) return;
    blocks.push(`<ol class="pa-draft-ol">${listItems.map(li => `<li>${e(li)}</li>`).join('')}</ol>`);
    listItems = [];
  };

  for (const line of lines) {
    const numMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (numMatch) {
      listItems.push(numMatch[1]);
    } else {
      flushList();
      blocks.push(`<p class="pa-draft-prose">${e(line)}</p>`);
    }
  }
  flushList();
  return blocks.join('');
}

function renderMulaiDraftPreviewModalBody(ms) {
  const jumpPills = [
    `<button type="button" class="pa-draft-jump-pill${ms.focusChIdx <= 0 ? ' is-active' : ''}" data-action="pa-draft-jump:cover">Sampul</button>`,
    ...ms.chapters.map(
      ch =>
        `<button type="button" class="pa-draft-jump-pill${ch.isFocused ? ' is-active' : ''}" data-action="pa-draft-jump:bab-${ch.chIdx}">Bab ${e(ch.roman)}</button>`,
    ),
  ].join('');

  const chaptersHtml = ms.chapters
    .map(
      ch => `
      <section id="pa-draft-sec-bab-${ch.chIdx}" class="pa-draft-sheet pa-draft-chapter${ch.isFocused ? ' is-focused' : ''}">
        <div class="pa-draft-ch-head">
          <div class="pa-draft-ch-roman">BAB ${e(ch.roman)}</div>
          <div class="pa-draft-ch-name">${e(String(ch.title || '').toUpperCase())}</div>
        </div>
        ${ch.subs
          .map(
            sub => `
          <div class="pa-draft-sub">
            <h4 class="pa-draft-sub-title">${e(sub.num)} ${e(sub.name)}</h4>
            ${
              sub.isComposed
                ? `
                  ${sub.draftText ? paFormatDraftParagraphs(sub.draftText) : ''}
                  ${
                    sub.fieldPoints.length
                      ? `<div class="pa-draft-points-plain">${sub.fieldPoints
                          .map(pt => `<p class="pa-draft-prose"><strong>${e(pt.label)}:</strong> ${e(pt.value)}</p>`)
                          .join('')}</div>`
                      : ''
                  }
                `
                : `<p class="pa-draft-sub-empty">[Bagian ${e(sub.num)} ${e(sub.name)} belum disusun di Mulai Skripsi]</p>`
            }
          </div>
        `,
          )
          .join('')}
      </section>
    `,
    )
    .join('');

  return `
    <div class="pa-draft-topbar">
      <div class="pa-draft-stats">
        <span class="pa-draft-stats-badge">${ms.composedSubCount}/${ms.totalSubCount} subbab tersusun</span>
        <span>${ms.wordCount.toLocaleString('id-ID')} kata draf</span>
      </div>
      <div class="pa-draft-jump-bar" role="navigation" aria-label="Navigasi bab pratinjau draf">
        ${jumpPills}
      </div>
    </div>
    <div class="pa-draft-scroll">
      <article class="pa-draft-paper" aria-label="Pratinjau naskah skripsi">
        <header id="pa-draft-sec-cover" class="pa-draft-sheet pa-draft-cover-sheet-wrap">
          ${paCoverSheetHtml(ms.cover, ms.coverLogo, true)}
        </header>
        ${chaptersHtml}
      </article>
    </div>
  `;
}

function paDraftPreviewPlainText(ms) {
  const lines = [
    ms.cover.docType,
    String(ms.cover.title || '').toUpperCase(),
    `${ms.cover.name} (${ms.cover.nim}) · ${ms.cover.major} · ${ms.cover.faculty} · ${ms.cover.year}`,
  ];
  if (ms.topic) lines.push(`Topik Penelitian: ${ms.topic}`);
  if (ms.method) lines.push(`Pendekatan: ${ms.method}`);
  lines.push('');

  for (const ch of ms.chapters) {
    lines.push(`BAB ${ch.roman}`);
    lines.push(String(ch.title || '').toUpperCase());
    lines.push('');
    for (const sub of ch.subs) {
      lines.push(`${sub.num} ${sub.name}`);
      if (sub.draftText) lines.push(sub.draftText);
      for (const pt of sub.fieldPoints) {
        lines.push(`- ${pt.label}: ${pt.value}`);
      }
      if (!sub.isComposed) {
        lines.push(`[Belum disusun di Mulai Skripsi]`);
      }
      lines.push('');
    }
  }
  return lines.join('\n').trim();
}

function buildPeriksaPreviewData(r) {
  if (!r) return null;
  const cover = paCoverData({ subtitle: r.title || S.title });
  const metaMap = ensureProgresMeta();
  const meta = metaMap['rv:' + r.id] || {};
  const coverLogo = metaMap['mulai-judul']?.coverLogo || meta.coverLogo || '';
  const chNum = /^\d+$/.test(String(r.chapter || '')) ? +r.chapter : 0;
  const chDef = chNum && CHAPTERS[chNum - 1] ? CHAPTERS[chNum - 1] : null;
  const chRoman = chDef ? chDef[0] : '';
  const scopeTitle = r.scope || (chDef ? `Bab ${chDef[0]} · ${chDef[1]}` : 'Naskah Skripsi');
  const classify = paClassifyPeriksaCard(r, chNum, chRoman, meta);
  const isTerhubung = Boolean(classify.isTerhubung || classify.isApplied);
  const isAppliedToMulai = Boolean(meta.appliedToMulai || meta.appliedVia === 'apply');

  const scopedFindings = paFilterFindingsForChapter(r.findings, chNum);
  const matchedRevs = (S.revisions || []).filter(
    rv => !chNum || (rv.part && PARTS[rv.part]?.chapter === chNum) || (r.sample && rv.sample),
  );

  const isBoilerplateSnippet = txt =>
    /(^|\n)\s*(SKRIPSI|TESIS|DISERTASI|PROPOSAL SKRIPSI|Diajukan untuk memenuhi|Disusun oleh\s*:|PROGRAM STUDI|FAKULTAS\s+|UNIVERSITAS\s+|BAB\s+[IVX0-9]+\b)/i.test(
      String(txt || ''),
    );

  let mergedDraftBlocks = [];
  if (isAppliedToMulai && chNum > 0 && typeof buildMulaiManuscriptData === 'function') {
    const unifiedMs = buildMulaiManuscriptData(chNum);
    const chData = unifiedMs?.chapters?.find(c => c.chIdx === chNum);
    if (chData && Array.isArray(chData.subs)) {
      for (const sub of chData.subs) {
        if (!sub.isComposed) continue;
        const paras = [];
        const draftNorm = String(sub.draftText || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (sub.draftText) {
          for (const ln of String(sub.draftText).split(/\r?\n+/).map(x => x.trim()).filter(Boolean)) {
            paras.push(ln);
          }
        }
        for (const pt of sub.fieldPoints || []) {
          const valClean = String(pt.value || '').trim();
          const valNorm = valClean.replace(/\s+/g, ' ').toLowerCase();
          if (!valClean || (draftNorm && draftNorm.includes(valNorm))) continue;
          if (!paras.length) {
            paras.push(`${pt.label}: ${valClean}`);
          }
        }
        if (paras.length) {
          mergedDraftBlocks.push({
            subTitle: `${sub.num} ${sub.name}`,
            paragraphs: paras,
          });
        }
      }
    }
  }

  const draftBlocks = mergedDraftBlocks.length ? mergedDraftBlocks : [];
  if (!isAppliedToMulai) {
    for (const rv of matchedRevs) {
      const partId = rv.part && PARTS[rv.part] ? rv.part : '';
      const subIdx =
        partId && chNum
          ? Math.max(1, (CHAPTERS[chNum - 1]?.[2] || []).findIndex(x => x[0] === partId) + 1)
          : 0;
      const partName = partId ? PARTS[partId].name : rv.topic || 'Arahan Dosen';
      const subTitle = `${chNum && subIdx ? `${chNum}.${subIdx} ` : ''}${partName} — Perbaikan Arahan Dosen`;
      const paras = [];
      const maksud = String(rv.understanding?.maksud || rv.text || '').trim();
      const langkah = String(rv.understanding?.langkah || rv.text || '').trim();
      if (maksud && !isBoilerplateSnippet(maksud)) paras.push(`Poin perhatian: ${maksud}`);
      if (langkah) paras.push(`Rumusan perbaikan: ${langkah}`);
      if (paras.length) draftBlocks.push({ subTitle, paragraphs: paras });
    }

    for (const f of scopedFindings) {
      const partId = f.part && PARTS[f.part] ? f.part : '';
      const subIdx =
        partId && chNum
          ? Math.max(1, (CHAPTERS[chNum - 1]?.[2] || []).findIndex(x => x[0] === partId) + 1)
          : 0;
      const partName = partId ? PARTS[partId].name : 'Temuan Alerin';
      const fTitle = String(f.title || 'Perbaikan Temuan').trim();
      const subTitle = `${chNum && subIdx ? `${chNum}.${subIdx} ` : ''}${partName} — ${fTitle}`;
      const paras = [];
      const loc = String(f.location || '').trim();
      if (loc && loc.length <= 220 && !isBoilerplateSnippet(loc)) {
        paras.push(`Titik temuan: ${loc}`);
      }
      if (f.why) paras.push(`Masalah temuan: ${String(f.why).trim()}`);
      const fixText = String(f.fix || f.why || f.title || '').trim();
      if (fixText) paras.push(`Rumusan perbaikan: ${fixText}`);
      if (paras.length) draftBlocks.push({ subTitle, paragraphs: paras });
    }

    if (r.paRevisionParagraph && String(r.paRevisionParagraph).trim()) {
      const revParas = String(r.paRevisionParagraph)
        .trim()
        .split(/\r?\n+/)
        .map(l => l.trim())
        .filter(l => l && !isBoilerplateSnippet(l));
      if (revParas.length) {
        draftBlocks.push({
          subTitle: `Penyesuaian Draf (${chRoman ? `Bab ${chRoman}` : scopeTitle})`,
          paragraphs: revParas,
        });
      }
    }

    if (!draftBlocks.length && Array.isArray(meta.appliedSuggestionItems) && meta.appliedSuggestionItems.length) {
      for (const sg of meta.appliedSuggestionItems) {
        if (!sg) continue;
        const paras = [];
        if (sg.afterText) paras.push(`Perbaikan diterapkan: ${String(sg.afterText).trim()}`);
        if (paras.length) {
          draftBlocks.push({
            subTitle: `${sg.subLabel || scopeTitle} — Perbaikan Diterapkan`,
            paragraphs: paras,
          });
        }
      }
    }
  }

  const rawHasilItems = !isAppliedToMulai && typeof buildHasilPeriksaItems === 'function' ? buildHasilPeriksaItems(r) : [];
  const hasilItems = chNum
    ? rawHasilItems.filter(hp => !hp?.part || !PARTS[hp.part] || PARTS[hp.part].chapter === chNum)
    : rawHasilItems;

  if (!isAppliedToMulai && !draftBlocks.length) {
    for (const hp of hasilItems) {
      const paras = (hp.review || []).map(p => String(p || '').trim()).filter(Boolean);
      if (paras.length) {
        draftBlocks.push({
          subTitle: `${hp.title || scopeTitle} — Fokus Perbaikan`,
          paragraphs: paras,
        });
      }
    }
  }

  if (!draftBlocks.length && r.noteText && String(r.noteText).trim()) {
    const noteParas = String(r.noteText)
      .trim()
      .split(/\r?\n+/)
      .map(l => l.trim())
      .filter(l => l && !isBoilerplateSnippet(l));
    if (noteParas.length) {
      draftBlocks.push({
        subTitle: isAppliedToMulai ? (chDef ? chDef[1] : scopeTitle) : 'Catatan Perbaikan Pengguna',
        paragraphs: noteParas,
      });
    }
  }

  const fileNames = (r.files || []).filter(f => f.ok !== false).map(f => f.name).filter(Boolean);
  const wordCount = draftBlocks
    .flatMap(b => b.paragraphs)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    reviewId: r.id,
    cover,
    coverLogo,
    chNum,
    chRoman,
    chapterTitle: chDef ? chDef[1] : scopeTitle,
    scopeTitle,
    isTerhubung,
    isAppliedToMulai,
    fileNames,
    wordCount,
    findingsCount: isAppliedToMulai ? 0 : scopedFindings.length || r.findings?.length || 0,
    draftBlocks,
    hasilItems: isAppliedToMulai ? [] : hasilItems,
    findings: isAppliedToMulai ? [] : scopedFindings,
  };
}

function renderPeriksaDraftPreviewModalBody(ms) {
  const isAppliedMerged = Boolean(ms.isAppliedToMulai && ms.chRoman);
  const naskahTabLabel = isAppliedMerged
    ? `Bab ${ms.chRoman}`
    : ms.chRoman
      ? `Perbaikan Bab ${ms.chRoman}`
      : 'Perbaikan Temuan';
  const jumpPills = isAppliedMerged
    ? `<button type="button" class="pa-draft-jump-pill is-active" data-action="pa-draft-jump:bab-${ms.chNum || 1}">${e(naskahTabLabel)}</button>`
    : [
        `<button type="button" class="pa-draft-jump-pill is-active" data-action="pa-draft-jump:bab-${ms.chNum || 1}">${e(naskahTabLabel)}</button>`,
        '<button type="button" class="pa-draft-jump-pill" data-action="pa-draft-jump:perbaikan">Hasil Periksa</button>',
      ].join('');

  const naskahBodyHtml = ms.draftBlocks.length
    ? ms.draftBlocks
        .map(
          blk => `
        <div class="pa-draft-sub">
          <h4 class="pa-draft-sub-title">${e(blk.subTitle)}</h4>
          ${blk.paragraphs.map(p => paFormatDraftParagraphs(p)).join('')}
        </div>
      `,
        )
        .join('')
    : `<p class="pa-draft-sub-empty">[Belum ada temuan khusus yang perlu diperbaiki pada ${e(ms.scopeTitle)}]</p>`;

  const perbaikanSectionHtml = isAppliedMerged
    ? ''
    : `
        <section id="pa-draft-sec-perbaikan" class="pa-draft-sheet pa-draft-chapter">
          <div class="pa-draft-ch-head">
            <div class="pa-draft-ch-roman">HASIL PEMERIKSAAN &amp; REKOMENDASI PERBAIKAN</div>
            <div class="pa-draft-ch-name">${e(String(ms.scopeTitle || '').toUpperCase())}</div>
          </div>
          ${
            ms.hasilItems.length
              ? ms.hasilItems
                  .map(
                    (hp, idx) => `
                  <div class="pa-draft-sub">
                    <h4 class="pa-draft-sub-title">${idx + 1}. ${e(hp.title)}</h4>
                    ${(hp.review || []).map(p => `<p class="pa-draft-prose">${e(p)}</p>`).join('')}
                  </div>
                `,
                  )
                  .join('')
              : ms.findings.length
                ? ms.findings
                    .map(
                      (f, idx) => `
                    <div class="pa-draft-sub">
                      <h4 class="pa-draft-sub-title">${idx + 1}. ${e(f.title)}</h4>
                      ${f.why ? `<p class="pa-draft-prose">${e(f.why)}</p>` : ''}
                      ${f.fix ? `<p class="pa-draft-prose"><strong>Saran perbaikan:</strong> ${e(f.fix)}</p>` : ''}
                    </div>
                  `,
                    )
                    .join('')
                : '<p class="pa-draft-prose">Tidak ada temuan kritis tambahan pada cakupan ini.</p>'
          }
        </section>
      `;

  const scopeHintText = isAppliedMerged
    ? `Revisi telah diterapkan dan disatukan pada naskah Bab ${ms.chRoman} tanpa bagian rekomendasi terpisah.`
    : ms.chRoman
      ? `Fokus perbaikan temuan untuk Bab ${ms.chRoman} saja (sampul dan bagian lain yang sudah ada pada file tidak ditulis ulang).`
      : 'Fokus perbaikan temuan sesuai cakupan pemeriksaan (sampul dan bagian yang sudah ada tidak ditulis ulang).';

  const statsBadgeText = isAppliedMerged
    ? `Diterapkan ke Bab ${ms.chRoman}`
    : `${ms.findingsCount} temuan diperiksa`;
  const wordLabel = isAppliedMerged ? 'kata naskah' : 'kata perbaikan';

  return `
    <div class="pa-draft-topbar">
      <div class="pa-draft-stats">
        <span class="pa-draft-stats-badge">${e(statsBadgeText)}</span>
        <span>${ms.wordCount.toLocaleString('id-ID')} ${wordLabel}</span>
      </div>
      <div class="pa-draft-jump-bar" role="navigation" aria-label="Navigasi pratinjau perbaikan">
        ${jumpPills}
      </div>
    </div>
    <div class="pa-draft-scroll">
      <article class="pa-draft-paper" aria-label="Pratinjau naskah bab diperbarui">
        <section id="pa-draft-sec-bab-${ms.chNum || 1}" class="pa-draft-sheet pa-draft-chapter is-focused">
          <div class="pa-draft-ch-head">
            <div class="pa-draft-ch-roman">${isAppliedMerged ? `BAB ${e(ms.chRoman)}` : ms.chRoman ? `PERBAIKAN BAB ${e(ms.chRoman)}` : e(String(ms.scopeTitle || '').toUpperCase())}</div>
            <div class="pa-draft-ch-name">${e(String(ms.chapterTitle || '').toUpperCase())}</div>
            <p class="pa-draft-scope-note">${e(scopeHintText)}</p>
          </div>
          ${naskahBodyHtml}
        </section>
        ${perbaikanSectionHtml}
      </article>
    </div>
  `;
}

function paPeriksaDraftPlainText(ms) {
  const isAppliedMerged = Boolean(ms.isAppliedToMulai && ms.chRoman);
  const lines = [
    isAppliedMerged
      ? `BAB ${ms.chRoman}`
      : ms.chRoman
        ? `PERBAIKAN BAB ${ms.chRoman}`
        : `PERBAIKAN ${String(ms.scopeTitle || '').toUpperCase()}`,
    String(ms.chapterTitle || '').toUpperCase(),
    '',
  ];
  for (const blk of ms.draftBlocks) {
    lines.push(blk.subTitle, ...blk.paragraphs, '');
  }
  if (!isAppliedMerged && ms.hasilItems?.length) {
    lines.push('HASIL PEMERIKSAAN & REKOMENDASI PERBAIKAN', '');
    for (const hp of ms.hasilItems) {
      lines.push(hp.title, ...(hp.review || []), '');
    }
  }
  return lines.join('\n').trim();
}

async function downloadPeriksaDraftDocx(ms) {
  const isAppliedMerged = Boolean(ms.isAppliedToMulai && ms.chRoman);
  const safeName = (ms.cover.title || ms.scopeTitle || 'Perbaikan_Skripsi').slice(0, 38).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = isAppliedMerged ? `Bab_${ms.chRoman}_${safeName}.docx` : `Draf_Perbaikan_${safeName}.docx`;
  const docxLib = await ensureDocxLibrary();
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, PageBreak } = docxLib;
  const children = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: isAppliedMerged
            ? `BAB ${ms.chRoman}`
            : ms.chRoman
              ? `PERBAIKAN BAB ${ms.chRoman}`
              : `PERBAIKAN ${String(ms.scopeTitle || '').toUpperCase()}`,
          font: 'Times New Roman',
          size: 28,
          bold: true,
        }),
      ],
    }),
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 260 },
      children: [new TextRun({ text: String(ms.chapterTitle || '').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
    }),
  );
  for (const blk of ms.draftBlocks) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 100 },
        children: [new TextRun({ text: blk.subTitle, font: 'Times New Roman', size: 24, bold: true })],
      }),
    );
    for (const para of blk.paragraphs) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          indent: { firstLine: 720 },
          spacing: { after: 140, line: 360 },
          children: [new TextRun({ text: para, font: 'Times New Roman', size: 24 })],
        }),
      );
    }
  }

  if (!isAppliedMerged && ms.hasilItems?.length) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 200 },
        children: [new TextRun({ text: 'HASIL PEMERIKSAAN & REKOMENDASI PERBAIKAN', font: 'Times New Roman', size: 26, bold: true })],
      }),
    );
    for (const hp of ms.hasilItems) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 180, after: 100 },
          children: [new TextRun({ text: hp.title, font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      for (const para of hp.review || []) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 },
            spacing: { after: 140, line: 360 },
            children: [new TextRun({ text: para, font: 'Times New Roman', size: 24 })],
          }),
        );
      }
    }
  }

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: `Draf Perbaikan - ${ms.cover.title}`,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

async function downloadMulaiDraftDocx(ms) {
  const safeName = (ms.cover.title || 'Draf_Skripsi').slice(0, 38).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `Draf_Skripsi_${safeName}.docx`;
  const docxLib = await ensureDocxLibrary();
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, PageBreak } = docxLib;
  const children = [...paDocxCoverParagraphs(ms.cover, ms.coverLogo, docxLib)];

  for (const ch of ms.chapters) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 80 },
        children: [new TextRun({ text: `BAB ${ch.roman}`, font: 'Times New Roman', size: 28, bold: true })],
      }),
    );
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 260 },
        children: [new TextRun({ text: String(ch.title || '').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
      }),
    );
    for (const sub of ch.subs) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 180, after: 100 },
          children: [new TextRun({ text: `${sub.num} ${sub.name}`, font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      if (sub.draftText) {
        const lines = String(sub.draftText)
          .split(/\r?\n+/)
          .map(l => l.trim())
          .filter(Boolean);
        for (const line of lines) {
          const isNumbered = /^\d+[.)]\s+/.test(line);
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: isNumbered ? { left: 720 } : { firstLine: 720 },
              spacing: { after: 140, line: 360 },
              children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
            }),
          );
        }
      }
      for (const pt of sub.fieldPoints) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 },
            spacing: { after: 120, line: 360 },
            children: [
              new TextRun({ text: `${pt.label}: `, font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: pt.value, font: 'Times New Roman', size: 24 }),
            ],
          }),
        );
      }
      if (!sub.isComposed) {
        children.push(
          new Paragraph({
            indent: { firstLine: 720 },
            spacing: { after: 120 },
            children: [new TextRun({ text: `[Bagian ${sub.num} ${sub.name} belum disusun di Mulai Skripsi]`, font: 'Times New Roman', size: 22, italics: true, color: '64748B' })],
          }),
        );
      }
    }
  }

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: `Draf Skripsi - ${ms.cover.title}`,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

const PA_MAIN_DISCLAIMER_TEXT =
  'Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman skripsi yang berlaku.';

function paGuidelineStructureLabel() {
  const hasPedoman = Boolean(S.files?.some(f => f.context === 'pedoman') || S.pedoman?.uploaded);
  const chCount = CHAPTERS.length;
  const sus = typeof susunanId === 'function' ? susunanId() : 'umum';
  if (hasPedoman) {
    return `Mengikuti Pedoman Skripsi (${chCount} Bab)`;
  }
  if (sus === 'hasil6') {
    return 'Mengikuti Struktur 6 Bab (Hasil Terpisah)';
  }
  if (sus === 'konsep6') {
    return 'Mengikuti Struktur 6 Bab (Kerangka Terpisah)';
  }
  return `Mengikuti Struktur Umum (${chCount} Bab)`;
}

function paCombinedMilestoneState(allItems) {
  const items = Array.isArray(allItems) ? allItems : buildProgresRecapItems();
  const babMap = new Map();
  let coverItem = null;
  for (const item of items) {
    if (item.id === 'mulai-judul') coverItem = item;
    else if (item.isMulaiBab && item.chapterNum) babMap.set(item.chapterNum, item);
  }

  const allChapterNums = CHAPTERS
    .map((_, idx) => idx + 1)
    .filter(chIdx => CHAPTERS[chIdx - 1][2].some(x => partApplies(x[0])));

  const rawProposalNums =
    typeof proposalChapters === 'function'
      ? proposalChapters().filter(chIdx => allChapterNums.includes(chIdx))
      : allChapterNums.slice(0, 3);
  const proposalNums = rawProposalNums.length ? rawProposalNums : allChapterNums.slice(0, 3);

  const isChapterReady = chIdx => {
    const it = babMap.get(chIdx);
    if (!it || !it.isDone) return false;
    const chParts = CHAPTERS[chIdx - 1]?.[2]?.filter(x => partApplies(x[0])) || [];
    if (!chParts.length) return false;
    return typeof it.allSubPartsDone === 'boolean'
      ? it.allSubPartsDone
      : chParts.every(([pid]) => Boolean(S.guide?.saved?.[pid]) || S.tasks?.some(t => t.part === pid && t.status === 'done'));
  };

  const fullReady = allChapterNums.length > 0 && allChapterNums.every(isChapterReady);
  const proposalReady = proposalNums.length > 0 && proposalNums.every(isChapterReady);

  if (!fullReady && !proposalReady) return null;

  const kind = fullReady ? 'naskah' : 'proposal';
  const chapterNums = fullReady ? allChapterNums : proposalNums;
  const includeCover = true;
  const guidelineLabel = paGuidelineStructureLabel();

  return {
    kind,
    chapterNums,
    chaptersMeta: chapterNums.map(chIdx => ({
      chIdx,
      roman: CHAPTERS[chIdx - 1]?.[0] || String(chIdx),
      title: CHAPTERS[chIdx - 1]?.[1] || `Bab ${chIdx}`,
    })),
    includeCover,
    guidelineLabel,
    badgeLabel: kind === 'naskah' ? 'Keseluruhan Naskah Siap Diunduh' : 'Draf Proposal Siap Diunduh',
    headline:
      kind === 'naskah'
        ? 'Selamat, kamu telah menyelesaikan draf skripsimu! Unduh draf terbarumu di sini.'
        : 'Selamat, kamu telah menyelesaikan draf proposal skripsi! Unduh draf terbarumu di sini.',
    downloadLabel: kind === 'naskah' ? 'Unduh Keseluruhan Naskah' : 'Unduh Draf Proposal',
  };
}

function buildCombinedManuscriptData(kindOrState) {
  const state = typeof kindOrState === 'object' && kindOrState ? kindOrState : paCombinedMilestoneState();
  if (!state) return null;
  const resolved =
    kindOrState === 'proposal' && state.kind === 'naskah'
      ? {
          ...state,
          kind: 'proposal',
          chapterNums: (typeof proposalChapters === 'function' ? proposalChapters() : [1, 2, 3]).filter(Boolean),
        }
      : state;

  const cover = paCoverData(null);
  const metaMap = ensureProgresMeta();
  const coverMeta = metaMap['mulai-judul'] || {};
  const allowedSet = new Set(resolved.chapterNums);

  const chapters = [];
  for (let idx = 0; idx < CHAPTERS.length; idx++) {
    const chIdx = idx + 1;
    if (!allowedSet.has(chIdx)) continue;
    const ch = CHAPTERS[idx];
    const chParts = ch[2].filter(x => partApplies(x[0]));
    if (!chParts.length) continue;

    const subs = chParts.map(([pid, pName, fieldDefs], subIdx) => {
      const fields = S.guide?.fields?.[pid] || {};
      const draftText = String(fields.draft || '').trim();
      const fieldPoints = (fieldDefs || [])
        .map((fDef, fi) => {
          const label = String(fDef || '').split('|')[0];
          const val = String(fields['f' + fi] || '').trim();
          return val ? { label, value: val } : null;
        })
        .filter(Boolean);
      const fallbackStep = String(STEP_BY_PART?.[pid] || '').trim();
      return {
        id: pid,
        num: `${chIdx}.${subIdx + 1}`,
        name: PARTS[pid]?.name || pName,
        draftText: draftText || (!fieldPoints.length && fallbackStep ? fallbackStep : ''),
        fieldPoints,
      };
    });

    chapters.push({
      chIdx,
      roman: ch[0],
      title: ch[1],
      subs,
    });
  }

  return {
    kind: resolved.kind,
    includeCover: resolved.includeCover,
    guidelineLabel: resolved.guidelineLabel,
    cover,
    coverLogo: coverMeta.coverLogo || '',
    chapters,
    disclaimerText: PA_MAIN_DISCLAIMER_TEXT,
  };
}

function renderCombinedDraftPreviewModalBody(ms) {
  const jumpPills = [
    ...(ms.includeCover
      ? [`<button type="button" class="pa-draft-jump-pill is-active" data-action="pa-draft-jump:cover">Cover</button>`]
      : []),
    ...ms.chapters.map(
      (ch, i) =>
        `<button type="button" class="pa-draft-jump-pill${!ms.includeCover && i === 0 ? ' is-active' : ''}" data-action="pa-draft-jump:bab-${ch.chIdx}">Bab ${e(ch.roman)}</button>`,
    ),
    `<button type="button" class="pa-draft-jump-pill" data-action="pa-draft-jump:disclaimer">Disclaimer</button>`,
  ].join('');

  const coverHtml = ms.includeCover
    ? `<header id="pa-draft-sec-cover" class="pa-draft-sheet pa-draft-cover-sheet-wrap">
        ${paCoverSheetHtml(ms.cover, ms.coverLogo, true, { hideNim: true })}
      </header>`
    : '';

  const chaptersHtml = ms.chapters
    .map(
      ch => `
      <section id="pa-draft-sec-bab-${ch.chIdx}" class="pa-draft-sheet pa-draft-chapter">
        <div class="pa-draft-ch-head">
          <div class="pa-draft-ch-roman">BAB ${e(ch.roman)}</div>
          <div class="pa-draft-ch-name">${e(String(ch.title || '').toUpperCase())}</div>
        </div>
        ${ch.subs
          .map(
            sub => `
          <div class="pa-draft-sub">
            <h4 class="pa-draft-sub-title">${e(sub.num)} ${e(sub.name)}</h4>
            ${sub.draftText ? paFormatDraftParagraphs(sub.draftText) : ''}
            ${
              sub.fieldPoints.length
                ? `<div class="pa-draft-points-plain">${sub.fieldPoints
                    .map(pt => `<p class="pa-draft-prose"><strong>${e(pt.label)}:</strong> ${e(pt.value)}</p>`)
                    .join('')}</div>`
                : ''
            }
          </div>
        `,
          )
          .join('')}
      </section>
    `,
    )
    .join('');

  const disclaimerHtml = `
    <section id="pa-draft-sec-disclaimer" class="pa-draft-sheet pa-draft-disclaimer-sheet">
      <div class="pa-draft-ch-head">
        <div class="pa-draft-ch-roman">DISCLAIMER UTAMA ALERIN</div>
      </div>
      <p class="pa-draft-prose">${e(ms.disclaimerText)}</p>
    </section>
  `;

  return `
    <div class="pa-draft-topbar pa-draft-topbar-clean">
      <div class="pa-draft-jump-bar" role="navigation" aria-label="Navigasi pratinjau naskah gabungan">
        ${jumpPills}
      </div>
    </div>
    <div class="pa-draft-scroll">
      <article class="pa-draft-paper" aria-label="Pratinjau naskah gabungan ala Microsoft Word">
        ${coverHtml}
        ${chaptersHtml}
        ${disclaimerHtml}
      </article>
    </div>
  `;
}

function paCombinedDraftPlainText(ms) {
  const lines = [];
  if (ms.includeCover) {
    lines.push(
      ms.cover.docType,
      String(ms.cover.title || '').toUpperCase(),
      `${ms.cover.name} · ${ms.cover.major} · ${ms.cover.faculty}${ms.cover.campus ? ` · ${ms.cover.campus}` : ''} · ${ms.cover.year}`,
      '',
    );
  }
  for (const ch of ms.chapters) {
    lines.push(`BAB ${ch.roman}`, String(ch.title || '').toUpperCase(), '');
    for (const sub of ch.subs) {
      lines.push(`${sub.num} ${sub.name}`);
      if (sub.draftText) lines.push(sub.draftText);
      for (const pt of sub.fieldPoints) {
        lines.push(`- ${pt.label}: ${pt.value}`);
      }
      lines.push('');
    }
  }
  lines.push('DISCLAIMER UTAMA ALERIN', ms.disclaimerText);
  return lines.join('\n').trim();
}

async function downloadCombinedDraftDocx(ms) {
  const prefix = ms.kind === 'naskah' ? 'Keseluruhan_Naskah_Skripsi' : 'Draf_Proposal_Skripsi';
  const safeName = (ms.cover.title || prefix).slice(0, 38).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `${prefix}_${safeName}.docx`;
  const docxLib = await ensureDocxLibrary();
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, PageBreak } = docxLib;

  const children = ms.includeCover ? [...paDocxCoverParagraphs(ms.cover, ms.coverLogo, docxLib, { hideNim: true })] : [];

  ms.chapters.forEach((ch, idx) => {
    if (ms.includeCover || idx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 80 },
        children: [new TextRun({ text: `BAB ${ch.roman}`, font: 'Times New Roman', size: 28, bold: true })],
      }),
    );
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 260 },
        children: [new TextRun({ text: String(ch.title || '').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
      }),
    );
    for (const sub of ch.subs) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 180, after: 100 },
          children: [new TextRun({ text: `${sub.num} ${sub.name}`, font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      if (sub.draftText) {
        const lines = String(sub.draftText)
          .split(/\r?\n+/)
          .map(l => l.trim())
          .filter(Boolean);
        for (const line of lines) {
          const isNumbered = /^\d+[.)]\s+/.test(line);
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: isNumbered ? { left: 720 } : { firstLine: 720 },
              spacing: { after: 140, line: 360 },
              children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
            }),
          );
        }
      }
      for (const pt of sub.fieldPoints) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 },
            spacing: { after: 120, line: 360 },
            children: [
              new TextRun({ text: `${pt.label}: `, font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: pt.value, font: 'Times New Roman', size: 24 }),
            ],
          }),
        );
      }
    }
  });

  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 200 },
      children: [new TextRun({ text: 'DISCLAIMER UTAMA ALERIN', font: 'Times New Roman', size: 26, bold: true })],
    }),
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { after: 160, line: 360 },
      children: [new TextRun({ text: ms.disclaimerText, font: 'Times New Roman', size: 24 })],
    }),
  );

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: `${ms.kind === 'naskah' ? 'Keseluruhan Naskah' : 'Draf Proposal'} - ${ms.cover.title}`,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

function paMilestoneCardHtml(milestone) {
  if (!milestone) return '';
  const isNaskah = milestone.kind === 'naskah';
  const showNewResearchBtn = isNaskah && Boolean(ensureProgresMeta().__fullManuscriptDownloaded);
  const chipsHtml = [
    ...(milestone.includeCover ? ['<span class="pa-ms-chip is-cover">Cover</span>'] : []),
    ...milestone.chaptersMeta.map(ch => `<span class="pa-ms-chip">Bab ${e(ch.roman)}</span>`),
  ].join('');

  return `
    <section class="pa-milestone-card${isNaskah ? ' is-full' : ' is-proposal'}" aria-label="${e(milestone.badgeLabel)}">
      <div class="pa-milestone-top">
        <span class="pa-milestone-badge${isNaskah ? ' is-full' : ' is-proposal'}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>${e(milestone.badgeLabel)}</span>
        </span>
        <span class="pa-milestone-guideline">${e(milestone.guidelineLabel)}</span>
      </div>

      <div class="pa-milestone-body">
        <div class="pa-milestone-main">
          <h2 class="pa-milestone-title">${paNoOrphanBtnLabelHtml(milestone.headline)}</h2>
          <div class="pa-milestone-actions">
            <button type="button" class="pa-milestone-preview-btn" data-action="pa-combined-preview:${e(milestone.kind)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              ${paNoOrphanBtnLabelHtml('Lihat Pratinjau')}
            </button>
            <button type="button" class="pa-milestone-download-btn" data-action="pa-combined-download:${e(milestone.kind)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              ${paNoOrphanBtnLabelHtml(milestone.downloadLabel)}
            </button>
            ${
              showNewResearchBtn
                ? `<button type="button" class="pa-milestone-new-btn${paNewResearchReveal ? ' is-revealing' : ''}" data-action="pa-new-research-confirm">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    ${paNoOrphanBtnLabelHtml('Mulai Penelitian Baru')}
                  </button>`
                : ''
            }
          </div>
        </div>

        <div class="pa-milestone-contents">
          <span class="pa-milestone-contents-label">Isi gabungan:</span>
          <div class="pa-milestone-chips">${chipsHtml}</div>
        </div>

        <div class="pa-milestone-note">
          <span class="pa-milestone-note-ico" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
          <span class="pa-milestone-note-text">File ini menggabungkan draf bab yang sudah selesai. Periksa kembali tata letak akhir <br class="pa-desk-only-br" /><span class="pa-desk-nowrap-line">(margin, nomor halaman, daftar isi, dan daftar pustaka) di <span class="pa-mb-nowrap-pair">Microsoft Word.</span></span></span>
        </div>
      </div>
    </section>
  `;
}

function paNormalizeTopicTitle(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function paIntegrateSuggestionIntoField(curField, sg, pid, chNum, titleCtx) {
  const nextField = { ...(curField || {}) };
  const cleanTitle = String(titleCtx || S.title || S.activeResearch?.title || '').trim();
  const methodStr = typeof methodKind === 'function' ? methodKind() : String(S.konteks?.method || '').trim();
  const curYear = new Date().getFullYear();
  const partName = PARTS[pid]?.name || sg?.subLabel || 'Bagian Naskah';
  const combinedHint = `${sg?.subLabel || ''} ${sg?.beforeText || ''} ${sg?.afterText || ''}`;

  let draft = String(nextField.draft || '').trim();
  // Bersihkan catatan tempelan lama agar tidak bertumpuk/bertabrakan dengan naskah utama
  draft = draft
    .replace(/(?:^|\n{2,})Penyesuaian\s+[^:\n]+:\s*[^\n]+/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // 1. Perbaikan tahun data di masa depan (mis. 2027) agar konsisten di draf maupun field terstruktur
  if (/tahun sumber|proyeksi|20\d\d|belum terjadi/i.test(combinedHint)) {
    const fixFutureYear = txt =>
      String(txt || '')
        .replace(new RegExp(`\\b(${curYear})/(20\\d{2})\\b`, 'g'), (_, a, b) => (+b > curYear ? `${curYear - 1}/${curYear}` : `${a}/${b}`))
        .replace(/\b(20\d{2})\b/g, m => (+m > curYear ? String(curYear) : m));
    draft = fixFutureYear(draft);
    for (const k of Object.keys(nextField)) {
      if (k !== 'draft' && typeof nextField[k] === 'string') {
        nextField[k] = fixFutureYear(nextField[k]);
      }
    }
    const sourceSentence = `Data dan rujukan empiris pada bagian ini menggunakan publikasi serta laporan terkini hingga tahun ${curYear} agar selaras dengan konteks aktual penelitian.`;
    if (!draft) {
      draft = sourceSentence;
    } else if (!/publikasi serta laporan terkini|data dan rujukan empiris/i.test(draft)) {
      draft = `${draft}\n\n${sourceSentence}`;
    }
    nextField.draft = draft.trim();
    return nextField;
  }

  // 2. Perbaikan Rumusan Masalah: ganti narasi non-tanya atau kata tunjuk umum menjadi pertanyaan terstruktur
  if (pid === 'questions' || /rumusan masalah|kalimat tanya|terlalu umum/i.test(combinedHint)) {
    const topicLabel = cleanTitle ? `“${cleanTitle}”` : 'fokus penelitian ini';
    const existingQs = draft
      .split(/\r?\n+/)
      .map(l => l.trim())
      .filter(l => /\?$/.test(l) && !/\b(tersebut|itu|ini)\s*\?$/i.test(l));
    if (existingQs.length >= 2) {
      nextField.draft = existingQs.map((q, i) => (/^\d+[.)]\s+/.test(q) ? q : `${i + 1}. ${q}`)).join('\n');
    } else {
      const f0 = String(nextField.f0 || '').trim();
      const f1 = String(nextField.f1 || '').trim();
      const qList = [];
      if (f0) qList.push(/\?$/.test(f0) ? f0 : `Bagaimana ${f0.replace(/^[Bb]agaimana\s+/i, '').replace(/[.]+$/, '')} dalam konteks ${topicLabel}?`);
      else qList.push(`Bagaimana gambaran utama fenomena pada penelitian ${topicLabel}?`);
      if (f1) qList.push(/\?$/.test(f1) ? f1 : `Bagaimana peran atau pengaruh ${f1.replace(/^[Bb]agaimana\s+/i, '').replace(/[.]+$/, '')} terhadap objek penelitian ${topicLabel}?`);
      else qList.push(`Apa faktor utama yang memengaruhi dinamika permasalahan pada penelitian ${topicLabel}?`);
      nextField.draft = qList.map((q, i) => `${i + 1}. ${q.replace(/^\d+[.)]\s+/, '')}`).join('\n');
    }
    return nextField;
  }

  // 3. Perbaikan inkonsistensi metode analisis (Bab III)
  if (pid === 'analysis' || /metode tidak konsisten|pendekatan/i.test(combinedHint)) {
    const isQual = /kualitatif/i.test(methodStr) || /kualitatif/i.test(draft);
    if (isQual) {
      draft = draft
        .replace(/\b(uji t|regresi linear(?: berganda)?|anova|korelasi pearson|uji f|statistik inferensial)\b/gi, 'triangulasi dan analisis tematik')
        .replace(/\s{2,}/g, ' ')
        .trim();
      const qualNote = 'Teknik analisis data disesuaikan secara konsisten dengan pendekatan kualitatif melalui tahapan reduksi data, penyajian data secara deskriptif, serta penarikan dan verifikasi kesimpulan.';
      nextField.draft = draft
        ? /reduksi data.*penarikan/i.test(draft)
          ? draft
          : `${draft}\n\n${qualNote}`
        : qualNote;
      return nextField;
    }
  }

  // 4. Perbaikan klaim tanpa sumber atau keselarasan judul & bagian yang belum lengkap
  if (/klaim belum disertai sumber|sitasi/i.test(combinedHint)) {
    const citeNote = `Setiap data kuantitatif dan temuan empiris yang disajikan pada ${partName} telah ditautkan dengan rujukan penulis beserta tahun terbit terbaru untuk dicantumkan pada Daftar Pustaka.`;
    nextField.draft = draft
      ? draft.includes('ditautkan dengan rujukan')
        ? draft
        : `${draft}\n\n${citeNote}`
      : citeNote;
    return nextField;
  }

  // 5. Subbagian baru ditambahkan atau saran perbaikan terarah -> ubah menjadi paragraf naskah utuh (bukan kalimat perintah)
  const rawAfter = String(sg?.afterText || '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
  const cleanDeclarative = rawAfter
    .replace(/^(?:Tambahkan|Perjelas|Samakan|Tulis|Lengkapi|Gunakan|Pilih|Periksa ulang|Periksa kembali)\s+/i, '')
    .replace(/^(?:subbagian\s+)/i, '')
    .trim();
  const scopeCtx = cleanTitle ? ` dalam penelitian “${cleanTitle}”` : '';
  const integratedPara =
    !draft
      ? `Pembahasan ${partName}${scopeCtx} disusun secara terstruktur dengan menitikberatkan pada ${cleanDeclarative ? cleanDeclarative.charAt(0).toLowerCase() + cleanDeclarative.slice(1) : `kejelasan cakupan ${partName.toLowerCase()}`}, sehingga selaras dengan tujuan penelitian dan alur bab.`
      : `Selaras dengan pembaruan pada ${partName}${scopeCtx}, uraian bagian ini menegaskan ${cleanDeclarative ? cleanDeclarative.charAt(0).toLowerCase() + cleanDeclarative.slice(1) : `kesesuaian konsep dan pembahasan pada ${partName.toLowerCase()}`}.`;

  const prevAppliedKey = `appliedLine_${pid}`;
  nextField.draft = paUpsertDraftRevisionBlock(draft, curField?.[prevAppliedKey] || '', integratedPara);
  return nextField;
}

function paUpsertDraftRevisionBlock(existingText, oldInserted, nextInserted) {
  const base = String(existingText || '').trim();
  const prev = String(oldInserted || '').trim();
  const next = String(nextInserted || '').trim();
  if (!next) return base;
  if (prev && base.includes(prev)) {
    return base.replace(prev, next).replace(/\n{3,}/g, '\n\n').trim();
  }
  if (base.includes(next)) return base;
  if (!base) return next;
  return `${base}\n\n${next}`;
}

function paBuildRevisionProse(scopeLabel, noteText, titleCtx) {
  const raw = String(noteText || '').replace(/\s+/g, ' ').trim();
  const noLead = raw.replace(/^(?:tolong|mohon|coba|harap|bantu)\s+/i, '').trim();
  const titlePart = titleCtx ? ` pada penelitian “${titleCtx}”` : '';
  if (noLead.length >= 110 && /[.!?]/.test(raw)) {
    const ended = /[.!?]$/.test(noLead) ? noLead : `${noLead}.`;
    return `${ended} Penyesuaian pada ${scopeLabel}${titlePart} ini diselaraskan langsung dengan konteks pembahasan dan arahan pembimbing.`;
  }
  const cleanClause = noLead.replace(/[.!?]+$/g, '').trim();
  const lowerClause = cleanClause ? cleanClause.charAt(0).toLowerCase() + cleanClause.slice(1) : 'penyesuaian fokus pembahasan';
  return `Penyesuaian draf ${scopeLabel}${titlePart} difokuskan untuk ${lowerClause}, sehingga uraian dan alur pembahasan menjadi lebih tajam serta selaras dengan arahan pembimbing.`;
}

function paPickChapterTargetPartId(chNum, noteText) {
  const chDef = CHAPTERS[chNum - 1];
  if (!chDef) return '';
  const applicable = chDef[2].filter(x => partApplies(x[0]));
  if (!applicable.length) return '';
  const low = String(noteText || '').toLowerCase();
  const keywordPairs = [
    ['latar', 'background'],
    ['rumus', 'questions'],
    ['tujuan', 'objectives'],
    ['manfaat', 'benefits'],
    ['batasan', 'scope'],
    ['ruang lingkup', 'scope'],
    ['sistematika', 'organization'],
    ['teori', 'theory'],
    ['terdahulu', 'prior'],
    ['kerangka', 'framework'],
    ['hipotesis', 'hypothesis'],
    ['desain', 'design'],
    ['metode', 'design'],
    ['jenis penelitian', 'design'],
    ['populasi', 'population'],
    ['sampel', 'population'],
    ['instrumen', 'collection'],
    ['pengumpulan', 'collection'],
    ['definisi', 'definition'],
    ['operasional', 'definition'],
    ['analisis', 'analysis'],
    ['gambaran', 'data'],
    ['hasil', 'results'],
    ['pembahasan', 'discussion'],
    ['implikasi', 'implications'],
    ['kesimpulan', 'conclusion'],
    ['simpulan', 'conclusion'],
    ['keterbatasan', 'limitations'],
    ['saran', 'recommendations'],
  ];
  for (const [kw, pidHint] of keywordPairs) {
    if (low.includes(kw)) {
      const matched = applicable.find(([pid]) => pid === pidHint);
      if (matched) return matched[0];
    }
  }
  const savedFirst = applicable.find(([pid]) => Boolean(S.guide?.saved?.[pid]));
  return (savedFirst || applicable[0])[0];
}

function applyProgresRevisionToDraftAndSiblings(sourceItem, noteText) {
  const cleanNote = String(noteText || '').replace(/\s+/g, ' ').trim();
  const nowIso = new Date().toISOString();
  const metaMap = ensureProgresMeta();
  const allItems = buildProgresRecapItems();

  let sourceTitle = S.title || S.activeResearch?.title || sourceItem.subtitle || S.draft?.topic || '';
  if (sourceItem.kind === 'periksa') {
    const srcRev = (S.reviews || []).find(r => r.id === sourceItem.sourceId);
    sourceTitle = srcRev?.title || sourceItem.subtitle || sourceTitle;
  }
  const sourceNorm = paNormalizeTopicTitle(sourceTitle);

  const titleCmdMatch = cleanNote.match(
    /(?:ubah|ganti|revisi|perbarui)?\s*judul(?:\s+baru|\s+skripsi)?\s*(?:menjadi|ke|:|=)\s*["“']?([^"”'\n]+)["”']?/i,
  );
  let effectiveTitle = sourceTitle;
  if (titleCmdMatch && titleCmdMatch[1] && titleCmdMatch[1].trim().length >= 8) {
    const nextTitle = titleCmdMatch[1].trim().replace(/[.]+$/, '').trim();
    effectiveTitle = nextTitle;
    if (!sourceNorm || paNormalizeTopicTitle(S.title) === sourceNorm || sourceItem.kind === 'mulai') {
      S.title = nextTitle;
      if (S.activeResearch) S.activeResearch.title = nextTitle;
      if (S.konteks) S.konteks.title = nextTitle;
      if (S.review && (!S.review.title || paNormalizeTopicTitle(S.review.title) === sourceNorm)) {
        S.review.title = nextTitle;
      }
    }
    for (const rv of S.reviews || []) {
      const rvNorm = paNormalizeTopicTitle(rv.title || S.title);
      if (!sourceNorm || rvNorm === sourceNorm) rv.title = nextTitle;
    }
  }

  const siblingItems = allItems.filter(it => {
    if (it.id === sourceItem.id) return true;
    if (!sourceNorm) return false;
    if (it.kind === 'periksa') {
      const rv = (S.reviews || []).find(r => r.id === it.sourceId);
      const tNorm = paNormalizeTopicTitle(rv?.title || it.subtitle || S.title);
      return tNorm === sourceNorm;
    }
    const mNorm = paNormalizeTopicTitle(S.title || it.subtitle || S.activeResearch?.title);
    return mNorm === sourceNorm;
  });

  if (typeof ensureGuide === 'function') ensureGuide();
  if (!S.guide.fields) S.guide.fields = {};
  if (!S.guide.saved) S.guide.saved = {};
  if (!S.guide.meta) S.guide.meta = {};

  const touchedMulaiChapters = new Set();
  for (const sib of siblingItems) {
    if (sib.isMulaiBab && sib.chapterNum) {
      if (sib.id === sourceItem.id || sourceItem.chapterNum === 0 || sourceItem.chapterNum === sib.chapterNum) {
        touchedMulaiChapters.add(sib.chapterNum);
      }
    }
  }
  if (sourceItem.isMulaiBab && sourceItem.chapterNum) touchedMulaiChapters.add(sourceItem.chapterNum);
  if (sourceItem.isCoverTask && !touchedMulaiChapters.size && siblingItems.some(x => x.isMulaiBab)) {
    const firstCh = siblingItems.find(x => x.isMulaiBab)?.chapterNum;
    if (firstCh) touchedMulaiChapters.add(firstCh);
  }

  for (const chNum of touchedMulaiChapters) {
    const pid = paPickChapterTargetPartId(chNum, cleanNote);
    if (!pid) continue;
    const chRoman = CHAPTERS[chNum - 1]?.[0] || String(chNum);
    const scopeLabel = `Bab ${chRoman} (${PARTS[pid]?.name || pid})`;
    const nextProse = paBuildRevisionProse(scopeLabel, cleanNote, effectiveTitle);
    const curField = S.guide.fields[pid] || {};
    const curMeta = S.guide.meta[pid] || {};
    S.guide.fields[pid] = {
      ...curField,
      draft: paUpsertDraftRevisionBlock(curField.draft || '', curMeta.paRevisionParagraph || '', nextProse),
    };
    if (!S.guide.saved[pid]) S.guide.saved[pid] = nowIso;
    S.guide.meta[pid] = { ...curMeta, paRevisionParagraph: nextProse, paRevisionAt: nowIso };
  }

  const hasCoverSibling = siblingItems.some(it => it.isCoverTask);
  if (hasCoverSibling) {
    const coverPrev = metaMap['mulai-judul']?.lastIdeaNote || '';
    if (!S.draft || typeof S.draft !== 'object') S.draft = {};
    S.draft.idea = paUpsertDraftRevisionBlock(S.draft.idea || '', coverPrev, cleanNote);
    S.draftSample = false;
  }

  for (const r of S.reviews || []) {
    const rvId = `rv:${r.id}`;
    if (!siblingItems.some(it => it.id === rvId)) continue;
    const chNum = /^\d+$/.test(String(r.chapter || '')) ? +r.chapter : 0;
    const scopeLabel = r.scope || (chNum && CHAPTERS[chNum - 1] ? `Bab ${CHAPTERS[chNum - 1][0]}` : 'Naskah Skripsi');
    const nextProse = paBuildRevisionProse(scopeLabel, cleanNote, effectiveTitle);
    const baseDoc = String(r.docPreviewText || r.docExcerpt || r.noteText || '').trim();
    r.docPreviewText = paUpsertDraftRevisionBlock(baseDoc, r.paRevisionParagraph || '', nextProse);
    r.paRevisionParagraph = nextProse;
    r.wordCount = r.docPreviewText.split(/\s+/).filter(Boolean).length;
    r.focus = cleanNote;
  }

  for (const sib of siblingItems) {
    const prevMeta = metaMap[sib.id] || {};
    metaMap[sib.id] = {
      ...prevMeta,
      fitReason: '',
      fitReasonSavedAt: '',
      draftUpdatedAt: nowIso,
      ...(sib.isCoverTask ? { lastIdeaNote: cleanNote } : {}),
    };
  }

  return { syncedCount: siblingItems.length, effectiveTitle };
}

function paFitReasonBoxHtml(item) {
  const meta = item.meta || {};
  if (meta.fit !== 'no') return '';
  const isSaving = paSavingRevisionId === item.id;
  const enterReason =
    paFitTransition &&
    paFitTransition.id === item.id &&
    (paFitTransition.kind === 'open-reason' || paFitTransition.kind === 'to-sedang-reason');
  const draftValue =
    typeof paRevisionDraftInput[item.id] === 'string' ? paRevisionDraftInput[item.id] : '';
  const placeholder = item.isCoverTask
    ? 'Contoh: Perjelas fokus judul, tambahkan konteks lokasi atau variabel utama'
    : item.isMulaiBab
      ? `Contoh: Perjelas subbab di Bab ${item.roman} dan sesuaikan dengan catatan dosen`
      : 'Contoh: Perjelas rumusan masalah dan sesuaikan dengan catatan dosen';
  return `
    <div class="pa-reason-box${enterReason ? ' is-reason-entering' : ''}" role="region" aria-label="Alasan belum sesuai">
      <label class="pa-reason-label" for="pa-reason-${e(item.id)}">Bagian mana yang belum sesuai?</label>
      <textarea
        id="pa-reason-${e(item.id)}"
        class="pa-reason-input"
        data-pa-fit-reason="${e(item.id)}"
        rows="3"
        placeholder="${e(placeholder)}"
        ${isSaving ? 'disabled' : ''}
      >${e(draftValue)}</textarea>
      <div class="pa-reason-actions">
        ${
          item.kind === 'periksa' && meta.wasDoneBeforeReason
            ? `<button type="button" class="pa-reason-cancel-btn" data-action="pa-fit-cancel:${e(item.id)}" ${isSaving ? 'disabled' : ''}>Batal</button>`
            : ''
        }
        <button
          type="button"
          class="pa-reason-save-btn${isSaving ? ' is-loading' : ''}"
          data-action="pa-fit-reason-save:${e(item.id)}"
          ${isSaving ? 'disabled aria-busy="true"' : ''}
        >${
          isSaving
            ? '<span class="pa-btn-spinner" aria-hidden="true"></span><span>Memperbarui Draf</span>'
            : 'Simpan Catatan &amp; Perbarui'
        }</button>
      </div>
    </div>
  `;
}

function paReviewFooterHtml(itemId) {
  return `
        <div class="pa-review-footer-callout">
          <div class="pa-review-footer-note">
            <span class="pa-footer-ico" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </span>
            <span>Jangan lupa untuk membawa rancangan penelitianmu kepada dosen pembimbing, jika ada revisi atau arahan, kamu bisa gunakan fitur <button type="button" class="pa-inline-link" data-action="progres-to-periksa:${e(itemId)}">Periksa &amp; Revisi</button>.</span>
          </div>
          <p class="pa-review-disclaimer">Alerin hanya memberikan contoh dan gambaran, draf skripsi harus tetap dikembangkan dengan pikiran dan <span class="pa-mb-nowrap-pair">bahasamu sendiri.</span></p>
        </div>
  `;
}

function paUpdatedDraftBannerHtml(item) {
  if (!item || paUpdatedBannerItemId !== item.id) return '';
  const targetLabel = item.isCoverTask
    ? 'Judul & Sampul'
    : item.roman
      ? `Bab ${item.roman}`
      : item.scopeText || 'Draf Skripsi';
  return `
    <div class="pa-updated-banner" role="status" aria-live="polite">
      <div class="pa-updated-banner-left">
        <span class="pa-updated-banner-ico" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9.5"/>
            <polyline points="8.5 12.2 11 14.7 15.8 9.6"/>
          </svg>
        </span>
        <div class="pa-updated-banner-copy">
          <strong class="pa-updated-banner-title">Perbaikan sudah diterapkan di ${e(targetLabel)}</strong>
          <p class="pa-updated-banner-desc">File draf terbaru sudah diperbarui dan dapat diakses melalui pratinjau draf.</p>
        </div>
      </div>
      <button type="button" class="pa-updated-banner-btn" data-action="pa-open-updated-preview:${e(item.id)}">
        <span>Lihat Pratinjau Draf</span>
      </button>
    </div>
  `;
}

function paReviewSectionHtml({
  item,
  fit,
  done,
  subtitle,
  mobileSubtitle,
  downloadAction,
  nextStepHtml,
  copyLabel = 'Salin Draf',
  downloadLabel = 'Unduh Draf (.docx)',
  hideDownloadBtn = false,
  actionLeftNote = '',
  customActionCardHtml = '',
}) {
  const showActions = fit === 'yes' || (Boolean(done) && fit !== 'no');
  const circleCheckSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>';
  const markCheckSvg =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const subHtml = mobileSubtitle
    ? `<span class="pk-dt-only">${subtitle}</span><span class="pk-mb-only">${mobileSubtitle}</span>`
    : subtitle;
  const isEnteringSelesai =
    paFitTransition && paFitTransition.id === item.id && paFitTransition.kind === 'to-selesai';
  const defaultActionInner = `
    <div class="pa-cover-action-btns">
      ${actionLeftNote ? `<span class="pa-action-left-note">${e(actionLeftNote)}</span>` : nextStepHtml}
      <button type="button" class="pa-copy-btn pa-cover-copy-btn" data-action="pa-copy:${e(item.id)}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <span>${e(copyLabel)}</span>
      </button>
      ${
        hideDownloadBtn
          ? nextStepHtml
          : `<button type="button" class="pa-apply-btn is-ready pa-cover-docx-btn" data-action="${downloadAction}:${e(item.id)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>${e(downloadLabel)}</span>
            </button>`
      }
    </div>
  `;
  const actionsCardHtml = showActions
    ? `<div class="pa-review-action-card${isEnteringSelesai ? ' is-actions-entering' : ''}">${customActionCardHtml || defaultActionInner}</div>`
    : '';
  return `
      <div class="pa-review-section">
        ${paUpdatedDraftBannerHtml(item)}

        <div class="pa-review-eval-card">
          <div class="pa-review-eval-top">
            <div class="pa-review-head">
              <h3 class="pa-review-title">Review Kembali Bagian Ini</h3>
              <p class="pa-review-sub">${subHtml}</p>
            </div>

            <div class="pa-review-fit-btns">
              ${
                showActions
                  ? `<span class="pa-fit-mark is-yes${isEnteringSelesai ? ' is-mark-pop' : ''}" aria-label="Sudah sesuai">${markCheckSvg}<span>Sudah sesuai</span></span>`
                  : `<button type="button" class="pa-fit-btn pa-fit-yes-outline" data-action="pa-fit:${e(item.id)}|yes" aria-pressed="false">${circleCheckSvg}<span>Sudah sesuai</span></button>`
              }
              <button type="button" class="pa-fit-btn pa-fit-no-outline${fit === 'no' ? ' is-no' : ''}" data-action="pa-fit:${e(item.id)}|no" aria-pressed="${fit === 'no'}">${
                fit === 'no' ? markCheckSvg : ''
              }<span>Belum sesuai</span></button>
            </div>
          </div>

          ${paFitReasonBoxHtml(item)}
        </div>

        ${actionsCardHtml}

        ${paReviewFooterHtml(item.id)}
      </div>`;
}

function paCoverDetailPanel(item) {
  const meta = item.meta || {};
  const fit = meta.fit || '';
  const confirmed = Boolean(meta.confirmed);
  const done = Boolean(item.isDone);
  const cover = paCoverData(item);
  const logoUrl = meta.coverLogo || '';
  const statusCls = item.statusTone === 'warn' ? ' is-warn' : done || item.statusTone === 'done' ? ' is-done' : '';
  const customReason = meta.fitReasonSavedAt && meta.fitReason ? String(meta.fitReason).trim() : '';

  return `
    <section class="pa-detail-card pa-cover-detail-card" aria-label="${e(item.detailTitle)}">
      <div class="pa-cover-head">
        <div class="pa-cover-head-top">
          <div class="pa-detail-title-group">
            <h2 class="pa-detail-title">${e(item.detailTitle)}</h2>
            <div class="pa-cover-pills">
              <span class="pa-pill-stage">${e(item.badgeLeft)}</span>
              ${item.badgeRight ? `<span class="pa-pill-status${statusCls}">${e(item.badgeRight)}</span>` : ''}
            </div>
          </div>
          <div class="pa-cover-meta">
            <span>${e(item.updatedLabel || 'Terakhir diperbarui baru saja')}</span>
            <span aria-hidden="true">•</span>
            <span>${item.hasPedoman ? 'Pedoman terunggah' : 'Format sampul standar'}</span>
          </div>
        </div>
        <button type="button" class="pa-preview-link" data-action="pa-cover-preview:${e(item.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Lihat pratinjau draf</span>
        </button>
      </div>

      <div class="pa-cover-stage">
        ${paCoverSheetHtml(cover, logoUrl, false)}
      </div>

      <div class="pa-logo-banner">
        <p class="pa-logo-copy">Tambahkan logo kampus agar pratinjau sampul sesuai dengan format kampusmu.</p>
        <div class="pa-logo-actions">
          <label class="pa-logo-upload-btn" tabindex="0">
            <input type="file" class="native-input" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-pa-logo-upload="${e(item.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>${logoUrl ? 'Ganti Logo' : 'Tambahkan Logo'}</span>
          </label>
          ${
            logoUrl
              ? `<button type="button" class="pa-logo-remove-btn" data-action="pa-logo-remove:${e(item.id)}">Hapus Logo</button>`
              : ''
          }
        </div>
      </div>

      <div class="pa-title-analysis">
        <h3 class="pa-title-analysis-head">Analisa &amp; Saran Alerin (Penyusunan Judul)</h3>
        <ul class="pa-title-analysis-list">
          <li><strong>Fokus Judul:</strong> ${e(item.fokusText)}</li>
          <li><strong>Saran Bimbingan:</strong> ${e(item.saranText)}</li>
          ${
            customReason
              ? `<li class="pa-reason-analysis-item"><strong>Catatan Perbaikanmu:</strong> “${e(customReason)}”. Pertimbangkan untuk menajamkan fokus judul di Mulai Skripsi sebelum diajukan ke pembimbing.</li>`
              : ''
          }
        </ul>
      </div>

      ${paReviewSectionHtml({
        item,
        fit,
        confirmed,
        done,
        subtitle: 'Apakah judul dan pratinjau halaman cover sudah sesuai?',
        mobileSubtitle: 'Apakah judul dan cover sudah sesuai?',
        downloadAction: 'pa-download-cover',
        nextStepHtml:
          fit === 'yes' || done
            ? `<button type="button" class="pa-next-step-btn" data-action="guide-bab:1">${paNoOrphanBtnLabelHtml('Lanjut ke Penyusunan Bab 1')}</button>`
            : '',
      })}
    </section>
  `;
}

function paNoOrphanBtnLabelHtml(rawText) {
  const words = String(rawText || '').trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) return `<span>${e(words.join(' '))}</span>`;
  const head = words.slice(0, -2).join(' ');
  const tail = words.slice(-2).join(' ');
  return `<span class="pa-btn-wrap-label">${e(head)} <span class="pa-mb-nowrap-pair">${e(tail)}</span></span>`;
}

function paBabDetailPanel(item) {
  const meta = item.meta || {};
  const fit = meta.fit || '';
  const confirmed = Boolean(meta.confirmed);
  const done = Boolean(item.isDone);
  const statusCls = item.statusTone === 'warn' ? ' is-warn' : done || item.statusTone === 'done' ? ' is-done' : '';
  const customReason = meta.fitReasonSavedAt && meta.fitReason ? String(meta.fitReason).trim() : '';
  const subParts = Array.isArray(item.subParts) ? item.subParts : [];
  const savedSubNames = subParts.filter(s => s.isSaved).map(s => s.name);
  const isAllSubSaved = item.doneCount >= item.totalParts;
  const nextChapterIdx = item.chapterNum < CHAPTERS.length ? item.chapterNum + 1 : 0;

  let nextStepBtnHtml = '';
  if (fit === 'yes' || done) {
    if (item.nextPending) {
      nextStepBtnHtml = `<button type="button" class="pa-next-step-btn" data-action="guide-part:${e(item.nextPending.id)}">${paNoOrphanBtnLabelHtml(`Lanjut ke ${item.nextPending.name}`)}</button>`;
    } else if (nextChapterIdx) {
      const nextRoman = CHAPTERS[nextChapterIdx - 1]?.[0] || String(nextChapterIdx);
      nextStepBtnHtml = `<button type="button" class="pa-next-step-btn" data-action="guide-bab:${nextChapterIdx}">${paNoOrphanBtnLabelHtml(`Lanjut ke Penyusunan Bab ${nextRoman}`)}</button>`;
    }
  }

  return `
    <section class="pa-detail-card pa-cover-detail-card pa-bab-detail-card" aria-label="${e(item.detailTitle)}">
      <div class="pa-cover-head">
        <div class="pa-cover-head-top">
          <div class="pa-detail-title-group">
            <h2 class="pa-detail-title">${e(item.detailTitle)}</h2>
            <div class="pa-cover-pills">
              <span class="pa-pill-stage">${e(item.badgeLeft)}</span>
              ${item.badgeRight ? `<span class="pa-pill-status${statusCls}">${e(item.badgeRight)}</span>` : ''}
            </div>
          </div>
          <div class="pa-cover-meta">
            <span>${e(item.updatedLabel || 'Baru saja diperbarui')}</span>
            <span aria-hidden="true">•</span>
            <span>${item.hasPedoman ? 'Pedoman terunggah' : 'Format susunan standar'}</span>
          </div>
        </div>
        <button type="button" class="pa-preview-link" data-action="pa-draft-preview:${e(item.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Lihat pratinjau draf</span>
        </button>
      </div>

      <div class="pa-bab-summary-box">
        <div class="pa-bab-summary-top">
          <div class="pa-bab-summary-title">${item.doneCount}/${item.totalParts} Subbab Tersusun</div>
          <div class="pa-bab-mini-right">
            <div class="pa-bab-mini-track" aria-hidden="true"><div class="pa-bab-mini-fill" style="width: ${item.pct || 0}%"></div></div>
            <span class="pa-bab-mini-pct">${item.pct || 0}%</span>
          </div>
        </div>
        <div class="pa-bab-chips">
          ${subParts
            .map(
              sub => `
            <button
              type="button"
              class="pa-bab-chip ${sub.isSaved ? 'is-saved' : 'is-pending'}"
              data-action="guide-part:${e(sub.id)}"
              title="${sub.isSaved ? `Lihat atau ubah ${e(sub.name)}` : `Susun ${e(sub.name)} di Mulai Skripsi`}"
            >
              <span class="pa-bab-chip-ico" aria-hidden="true">${
                sub.isSaved
                  ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
                  : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/></svg>'
              }</span>
              <span>${e(sub.name)}</span>
            </button>
          `,
            )
            .join('')}
        </div>
      </div>

      <div class="pa-title-analysis">
        <h3 class="pa-title-analysis-head">Analisa &amp; Saran Alerin (Bab ${e(item.roman)})</h3>
        ${
          isAllSubSaved
            ? `
              <ul class="pa-title-analysis-list">
                <li><strong>Keselarasan Bab ${e(item.roman)}:</strong> ${e(item.keselarasan)}</li>
                <li><strong>Saran Bimbingan:</strong> ${e(item.saran)}</li>
                ${
                  customReason
                    ? `<li class="pa-reason-analysis-item"><strong>Catatan Perbaikanmu:</strong> “${e(customReason)}”. Fokuskan revisi Bab ${e(item.roman)} pada bagian tersebut di Mulai Skripsi sebelum bimbingan.</li>`
                    : ''
                }
              </ul>
            `
            : `
              <ul class="pa-title-analysis-list">
                ${
                  savedSubNames.length
                    ? `<li><strong>Tersusun (${savedSubNames.length}/${item.totalParts}):</strong> ${e(savedSubNames.join(', '))}. ${e(item.points?.[0]?.text || '')}</li>`
                    : ''
                }
                <li><strong>Kelengkapan Bab ${e(item.roman)}:</strong> ${e(item.saran)}</li>
                ${
                  customReason
                    ? `<li class="pa-reason-analysis-item"><strong>Catatan Perbaikanmu:</strong> “${e(customReason)}”. Sesuaikan kembali isian terkait di Mulai Skripsi agar alurnya tepat.</li>`
                    : ''
                }
              </ul>
            `
        }
      </div>

      ${paReviewSectionHtml({
        item,
        fit,
        confirmed,
        done,
        subtitle: `Apakah hasil penyusunan Bab ${e(item.roman)} sudah sesuai?`,
        mobileSubtitle: `Apakah penyusunan Bab ${e(item.roman)} sudah sesuai?`,
        downloadAction: 'pa-download-bab-docx',
        nextStepHtml: nextStepBtnHtml,
      })}
    </section>
  `;
}

function paDetailPanel(item) {
  if (item.isCoverTask) return paCoverDetailPanel(item);
  if (item.isMulaiBab) return paBabDetailPanel(item);
  const meta = item.meta || {};
  const fit = meta.fit || '';
  const confirmed = Boolean(meta.confirmed);
  const done = Boolean(item.isDone);
  const linkBadgeCls = item.linkBadgeTone ? ` ${item.linkBadgeTone}` : '';
  const customReason = meta.fitReasonSavedAt && meta.fitReason ? String(meta.fitReason).trim() : '';
  const scopeShort = item.roman ? `Bab ${item.roman}` : item.scopeText || 'Naskah';

  let reviewOpts = {
    item,
    fit,
    confirmed,
    done,
    subtitle: 'Apakah hasil perbaikan ini sudah sesuai?',
    mobileSubtitle: 'Apakah hasil perbaikan sudah sesuai?',
    copyLabel: 'Salin Saran',
    downloadLabel: 'Unduh File Hasil Perbaikan (.docx)',
    downloadAction: 'pa-confirm-download-periksa',
    nextStepHtml: '',
  };

  if (item.isTerhubung) {
    const applyBtnHtml = meta.appliedToMulai
      ? `<button type="button" class="pa-next-step-btn" data-action="pa-focus-card:mulai-bab:${item.chapterNum}">${paNoOrphanBtnLabelHtml(`Lihat Hasil Penyusunan Bab ${item.roman}`)}</button>`
      : `<button type="button" class="pa-next-step-btn" data-action="pa-open-apply-bab-modal:${e(item.id)}">${paNoOrphanBtnLabelHtml(`Tinjau & Terapkan ke Draf Bab ${item.roman}`)}</button>`;
    const leftNoteText = meta.appliedToMulai
      ? `Perbaikan sudah diterapkan ke kartu Hasil Penyusunan Bab ${item.roman}.`
      : `File .docx akhir diunduh di kartu Hasil Penyusunan Bab ${item.roman}.`;
    reviewOpts = {
      ...reviewOpts,
      hideDownloadBtn: true,
      nextStepHtml: applyBtnHtml,
      customActionCardHtml: `
        <div class="pa-cover-action-btns pa-periksa-linked-actions">
          <span class="pa-action-left-note">${e(leftNoteText)}</span>
          <div class="pa-linked-action-right">
            <button type="button" class="pa-copy-btn pa-cover-copy-btn" data-action="pa-copy:${e(item.id)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>Salin Saran</span>
            </button>
            ${applyBtnHtml}
          </div>
        </div>
      `,
    };
  } else {
    reviewOpts = {
      ...reviewOpts,
      hideDownloadBtn: false,
      customActionCardHtml: `
        <div class="pa-cover-action-btns pa-periksa-mandiri-actions">
          <button type="button" class="pa-copy-btn pa-cover-copy-btn" data-action="pa-copy:${e(item.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Salin Saran</span>
          </button>
          <button type="button" class="pa-next-step-btn pa-mandiri-download-btn" data-action="pa-confirm-download-periksa:${e(item.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Unduh File Hasil Perbaikan (.docx)</span>
          </button>
        </div>
      `,
    };
  }

  const periksaResultBlockHtml = item.isTerhubung
    ? `
      <div class="pa-bab-summary-box pa-periksa-result-box">
        <div class="pa-bab-summary-top">
          <div class="pa-bab-summary-title">Hasil Perbaikan (Saran Alerin)</div>
        </div>
        <div class="pa-linked-diff-list">
          ${(item.diffPairs || [])
            .map(
              dp => `
            <div class="pa-linked-diff-item">
              <div class="pa-linked-before-box"><strong>Sebelum:</strong> ${e(dp.beforeText)}</div>
              <div class="pa-linked-after-box"><strong>Saran Alerin:</strong> ${e(dp.afterText)}</div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `
    : `
      <div class="pa-bab-summary-box pa-periksa-result-box">
        <div class="pa-bab-summary-top">
          <div class="pa-bab-summary-title">Hasil Perbaikan (Saran Alerin)</div>
        </div>
        <div class="pa-periksa-points-list">
          ${item.points
            .map(
              pt => `
            <div class="pa-periksa-point-row">
              <span class="pa-periksa-point-tag">${e(pt.tag)}</span>
              <span class="pa-periksa-point-text">${e(pt.text)}</span>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;

  const isProposalScope = /Keseluruhan Proposal/i.test(item.scopeText || '');
  const firstAnalysisLabel = item.isTerhubung
    ? `Fokus ${scopeShort}`
    : isProposalScope
      ? 'Keselarasan Proposal'
      : 'Keselarasan';
  const secondAnalysisLabel = item.isTerhubung ? 'Saran Penerapan' : 'Saran Bimbingan';

  return `
    <section class="pa-detail-card pa-cover-detail-card pa-bab-detail-card pa-periksa-detail-card" aria-label="${e(item.detailTitle)}">
      <div class="pa-cover-head">
        <div class="pa-cover-head-top">
          <div class="pa-detail-title-group">
            <h2 class="pa-detail-title">${e(item.detailTitle)}</h2>
            <div class="pa-cover-pills">
              <span class="pa-pill-stage">${e(item.badgeLeft)}</span>
              ${item.linkBadge ? `<span class="pa-pill-status${linkBadgeCls}">${e(item.linkBadge)}</span>` : ''}
            </div>
          </div>
          <div class="pa-cover-meta">
            <span>${e(item.updatedLabel || 'Baru saja diperbarui')}</span>
            <span aria-hidden="true">•</span>
            <span>${e(item.sourceMetaLabel || 'Berdiri mandiri')}</span>
          </div>
          ${
            item.mandiriInfoLine
              ? `<div class="pa-mandiri-info-line">${I('info')}<span>${e(item.mandiriInfoLine)}</span></div>`
              : ''
          }
        </div>
        <button type="button" class="pa-preview-link" data-action="${e(item.viewAction)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Lihat pratinjau draf</span>
        </button>
      </div>

      ${periksaResultBlockHtml}

      <div class="pa-title-analysis">
        <h3 class="pa-title-analysis-head">Analisa &amp; Saran Alerin (${e(scopeShort)})</h3>
        <ul class="pa-title-analysis-list">
          <li><strong>${e(firstAnalysisLabel)}:</strong> ${e(item.keselarasan)}</li>
          <li><strong>${e(secondAnalysisLabel)}:</strong> ${e(item.saran)}</li>
          ${
            customReason
              ? `<li class="pa-reason-analysis-item"><strong>Catatan Perbaikanmu:</strong> “${e(customReason)}”. Fokuskan revisi ${e(scopeShort)} pada bagian tersebut sebelum bimbingan.</li>`
              : ''
          }
        </ul>
      </div>

      ${paReviewSectionHtml(reviewOpts)}
    </section>
  `;
}

function paCardSummaryLine(item) {
  if (item.isMulaiBab) {
    return `${item.chapterTitle} · ${item.doneCount}/${item.totalParts} subbab`;
  }
  if (item.isCoverTask) {
    return item.subtitle || 'Penyusunan Judul & Sampul';
  }
  if (item.kind === 'periksa') {
    if (item.meta?.appliedToMulai && item.roman) {
      return `Diterapkan ke Hasil Penyusunan Bab ${item.roman}`;
    }
    if (item.subtitle) {
      return item.subtitle;
    }
    const ptCount = Array.isArray(item.points) ? item.points.length : 0;
    if (ptCount > 0) {
      return item.isDone
        ? `${ptCount}/${ptCount} temuan ditindaklanjuti`
        : `${ptCount} temuan siap ditinjau`;
    }
    return item.scopeText || 'Pemeriksaan naskah';
  }
  return item.subtitle || '';
}

function paDocMiniIconHtml() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`;
}

function paConfirmSingleDeleteModal(item) {
  paDeleteModalIds = [item.id];
  paDeleteModalTabKey = '';
  const sourceLabel = item.kind === 'mulai' ? 'Mulai Skripsi' : 'Periksa Skripsi';
  const summaryMeta = typeof paCardSummaryLine === 'function' ? paCardSummaryLine(item) : '';
  const titleHtml = `
    <span class="cfg-m-title-wrap pa-del-title-wrap">
      <span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span>
      <span class="cfg-m-title-text">Hapus Kartu Progres?</span>
    </span>
  `;
  const body = `
    <div class="cfg-m-body pa-del-body">
      <p class="cfg-m-lead pa-del-desc">Kartu ini akan dihapus dari Progres Aktif dan status terkait di Timeline Skripsi akan diperbarui. Catatan hasil sebelumnya tetap aman di halaman Riwayat.</p>
      <div class="pa-del-preview-card">
        <div class="pa-del-preview-head">
          <div class="pa-del-preview-badges">
            <span class="pa-badge-left">${e(sourceLabel)}</span>
            ${item.linkBadge ? `<span class="pa-badge-right ${e(item.linkBadgeTone || '')}">${e(item.linkBadge)}</span>` : ''}
          </div>
          ${item.updatedLabel ? `<span class="pa-del-preview-time">${e(item.updatedLabel)}</span>` : ''}
        </div>
        <div class="pa-del-preview-row">
          <span class="pa-del-preview-ico">${paDocMiniIconHtml()}</span>
          <div class="pa-del-preview-copy">
            <strong class="pa-del-preview-title">${e(item.title)}</strong>
            ${summaryMeta ? `<p class="pa-del-preview-sub">${e(summaryMeta)}</p>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
  const foot = `
    <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" class="cfg-m-btn cfg-m-btn-danger" data-action="pa-delete-exec:single">Hapus</button>
  `;
  modal(titleHtml, body, foot, 'cfg-confirm-modal pa-delete-confirm-modal');
}

function paConfirmBulkPartialDeleteModal(selectedItems) {
  paDeleteModalIds = selectedItems.map(x => x.id);
  paDeleteModalTabKey = '';
  const titleHtml = `
    <span class="cfg-m-title-wrap pa-del-title-wrap">
      <span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span>
      <span class="cfg-m-title-text">Hapus ${selectedItems.length} Kartu Progres?</span>
    </span>
  `;
  const body = `
    <div class="cfg-m-body pa-del-body">
      <p class="cfg-m-lead pa-del-desc">Kartu yang dipilih akan dihapus dari Progres Aktif dan status terkait di Timeline Skripsi akan diperbarui. Catatan hasil sebelumnya tetap aman di halaman Riwayat.</p>
      <div class="pa-del-preview-list">
        ${selectedItems
          .map(item => {
            const sourceLabel = item.kind === 'mulai' ? 'Mulai Skripsi' : 'Periksa Skripsi';
            const summaryMeta = typeof paCardSummaryLine === 'function' ? paCardSummaryLine(item) : '';
            return `
          <div class="pa-del-preview-card">
            <div class="pa-del-preview-head">
              <div class="pa-del-preview-badges">
                <span class="pa-badge-left">${e(sourceLabel)}</span>
                ${item.linkBadge ? `<span class="pa-badge-right ${e(item.linkBadgeTone || '')}">${e(item.linkBadge)}</span>` : ''}
              </div>
              ${item.updatedLabel ? `<span class="pa-del-preview-time">${e(item.updatedLabel)}</span>` : ''}
            </div>
            <div class="pa-del-preview-row">
              <span class="pa-del-preview-ico">${paDocMiniIconHtml()}</span>
              <div class="pa-del-preview-copy">
                <strong class="pa-del-preview-title">${e(item.title)}</strong>
                ${summaryMeta ? `<p class="pa-del-preview-sub">${e(summaryMeta)}</p>` : ''}
              </div>
            </div>
          </div>
        `;
          })
          .join('')}
      </div>
    </div>
  `;
  const foot = `
    <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" class="cfg-m-btn cfg-m-btn-danger" data-action="pa-delete-exec:partial">Hapus (${selectedItems.length})</button>
  `;
  modal(titleHtml, body, foot, 'cfg-confirm-modal pa-delete-confirm-modal');
}

function paConfirmDeleteAllModal(tabKey, targetItems, tabs) {
  const safeTabKey = tabKey === 'selesai' ? 'selesai' : 'sedang';
  paDeleteModalTabKey = safeTabKey;
  paDeleteModalIds = targetItems.map(x => x.id);
  const tabLabel = safeTabKey === 'selesai' ? 'Selesai Dikerjakan' : 'Sedang Dikerjakan';
  const otherTabLabel = safeTabKey === 'selesai' ? 'Sedang Dikerjakan' : 'Selesai Dikerjakan';
  const targetCount = targetItems.length;
  const otherCount = safeTabKey === 'selesai' ? (tabs?.sedang?.length || 0) : (tabs?.selesai?.length || 0);
  const safeNote =
    otherCount > 0
      ? `Tab ${otherTabLabel} (${otherCount} kartu), Riwayat, Pedoman Skripsi, dan Daftar Pustaka tetap aman.`
      : 'Catatan hasil sebelumnya tetap aman di halaman Riwayat, begitu pula Pedoman Skripsi dan Daftar Pustakamu.';
  const titleHtml = `
    <span class="cfg-m-title-wrap pa-del-title-wrap">
      <span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span>
      <span class="cfg-m-title-text">Hapus semua di ${e(tabLabel)}?</span>
    </span>
  `;
  const body = `
    <div class="cfg-m-body pa-del-body">
      <p class="cfg-m-lead pa-del-desc">Seluruh ${targetCount} kartu pada tab <strong>${e(tabLabel)}</strong> akan dihapus dari Progres Aktif dan status terkait di Timeline Skripsi akan diperbarui. ${e(safeNote)}</p>
      <label class="pa-del-check-row" for="pa-del-all-check">
        <input type="checkbox" id="pa-del-all-check">
        <span>Saya paham seluruh progres aktif di tab ${e(tabLabel)} (${targetCount} kartu) akan dihapus.</span>
      </label>
    </div>
  `;
  const foot = `
    <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" id="pa-del-all-submit" class="cfg-m-btn cfg-m-btn-danger" data-action="pa-delete-exec:all" disabled>Ya, Hapus Semua</button>
  `;
  modal(titleHtml, body, foot, 'cfg-confirm-modal pa-delete-confirm-modal');
}

function paOpenNewResearchModal() {
  const allItems = buildProgresRecapItems();
  const totalCards = allItems.length;
  const titleHtml = `<span class="cfg-m-title-text">Mulai penelitian baru?</span>`;
  const body = `
    <div class="cfg-m-body pa-del-body">
      <p class="cfg-m-lead pa-del-desc">Seluruh kartu di Progres Aktif akan dikosongkan dan Timeline Skripsi kembali ke awal. Mulai Skripsi serta Beranda juga kembali ke kondisi awal agar kamu siap memulai penelitian baru.</p>
      <div class="pa-newres-keep-box">
        <div class="pa-newres-keep-title">Tetap tersimpan</div>
        <p class="pa-newres-keep-desc">Hasil penelitian ini di Riwayat, Pedoman Skripsi, Daftar Pustaka, Personalisasi, dan Alerin Kalender.</p>
      </div>
      <label class="pa-del-check-row pa-newres-check-row" for="pa-newres-check">
        <input type="checkbox" id="pa-newres-check">
        <span>Saya paham seluruh progres aktif saat ini (${totalCards} kartu) akan dihapus.</span>
      </label>
    </div>
  `;
  const foot = `
    <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" id="pa-newres-submit" class="cfg-m-btn cfg-m-btn-primary" data-action="pa-new-research-exec" disabled>Ya, Mulai Penelitian Baru</button>
  `;
  modal(titleHtml, body, foot, 'cfg-confirm-modal pa-delete-confirm-modal pa-newres-modal');
}

function executeStartNewResearch() {
  const checkEl = document.getElementById('pa-newres-check');
  if (checkEl && !checkEl.checked) {
    toast('Centang pernyataan persetujuan terlebih dahulu.', 'warn');
    return;
  }

  if (typeof syncSelesaiToRiwayat === 'function') {
    syncSelesaiToRiwayat({ persistOnAdd: false });
  }

  // Kosongkan Progres Aktif kedua tab, Periksa Skripsi aktif, dan milestone gabungan
  S.reviews = [];
  S.tasks = [];
  S.revisions = [];
  S.progresMeta = {};
  S.periksaSentToProgres = false;
  S.reviewReady = false;
  S.activeReviewId = '';
  S.hasilOpenedFromProgres = false;
  S.needsReview = false;
  S.review = { title: '', phase: 0, method: '', condition: '' };
  S.periksa = {
    mode: 'bab',
    chapter: '1',
    part: '',
    prep: 'sempro',
    text: '',
    focus: '',
    title: '',
    outputFormat: 'docx',
  };

  // Pedoman Skripsi tetap aktif untuk penelitian baru; hapus berkas draf pemeriksaan penelitian lama
  S.files = (S.files || []).filter(f => f && f.context === 'pedoman');

  // Reset Mulai Skripsi (judul aktif & isian bab kosong lagi seperti awal) sambil menjaga susunan pedoman
  const preservedSusunan = S.konteks?.susunan || 'umum';
  S.title = '';
  S.titleChosenAt = '';
  delete S.activeResearch;
  S.draft = {};
  S.draftSample = false;
  S.draftReady = false;
  S.sample = false;
  S.guide = {
    view: '',
    part: 'background',
    fields: {},
    guidance: {},
    saved: {},
    meta: {},
    started: false,
    lastView: '',
    lastRoute: '',
    lastPart: '',
    initialChapter: 0,
  };
  S.konteks = {
    chapter: '',
    method: '',
    deadline: '',
    kendala: '',
    title: '',
    topic: '',
    savedAt: '',
    susunan: preservedSusunan,
  };

  // Reset Beranda & Timeline Skripsi ke awal (Personalisasi & Alerin Kalender tetap tersimpan)
  S.position = null;
  S.situation = null;
  S.phase = 0;
  S.stageLog = [];
  S.home = { step: 'card', ans: {} };
  if (typeof mulaiChangingTitle !== 'undefined') mulaiChangingTitle = false;
  if (typeof window !== 'undefined') {
    window.pkProgresSuggest = null;
  }

  // Daftar Pustaka tetap ada, munculkan saran jika sudah memiliki koleksi referensi
  if (typeof sampleBiblio === 'function' && !S.biblio) S.biblio = sampleBiblio(true);
  if (S.biblio) {
    S.biblio.newResearchSuggest = Array.isArray(S.biblio.items) && S.biblio.items.length > 0;
  }

  paPendingDeletePayload = null;
  paDeleteModalIds = [];
  paDeleteModalTabKey = '';
  paSelectMode = false;
  paCheckedIds = [];
  paUsedSelectAll = false;
  paSelectedId = '';
  paMobileOpenId = '';
  paNewResearchReveal = false;
  clearTimeout(paNewResearchRevealTimer);
  paUpdatedBannerItemId = '';
  progressTab = 'sedang';
  paFilter = 'all';

  if (typeof persist === 'function') persist();
  closeModal(true);
  render();
  toast('Progres aktif dikosongkan. Tampilan kembali ke awal dan riwayat penelitian lama tetap tersimpan.');
}

function removeProgresItemFromState(id) {
  const metaMap = ensureProgresMeta();
  if (id.startsWith('rv:')) {
    const revId = id.slice(3);
    const removed = (S.reviews || []).find(r => r.id === revId);
    S.reviews = (S.reviews || []).filter(r => r.id !== revId);
    S.revisions = (S.revisions || []).filter(rv => rv.reviewId !== revId);
    if (removed) {
      const chNum = Number(removed.chapter || 0);
      const stillHasCh = (S.reviews || []).some(r => Number(r.chapter || 0) === chNum);
      if (!stillHasCh) {
        S.tasks = (S.tasks || []).filter(t => !(t.source === 'periksa' && Number(PARTS[t.part]?.chapter || 0) === chNum));
      }
    }
    if (!S.reviews.length) {
      S.periksaSentToProgres = false;
      S.tasks = (S.tasks || []).filter(t => t.source !== 'periksa');
    }
    delete metaMap[id];
    return;
  }

  if (id.startsWith('mulai-bab:')) {
    const chNum = Number(id.slice('mulai-bab:'.length) || 0);
    const chDef = CHAPTERS[chNum - 1];
    const partIds = chDef ? chDef[2].map(x => x[0]) : [];
    for (const pid of partIds) {
      if (S.guide?.saved) delete S.guide.saved[pid];
      if (S.guide?.fields) delete S.guide.fields[pid];
      if (S.guide?.meta) delete S.guide.meta[pid];
    }
    S.tasks = (S.tasks || []).filter(
      t => !(t.source === 'mulai' && t.part && (partIds.includes(t.part) || PARTS[t.part]?.chapter === chNum)),
    );
    if (S.konteks && Number(S.konteks.chapter || 0) === chNum) {
      S.konteks.chapter = '';
    }
    if (S.guide && Number(S.guide.initialChapter || 0) >= chNum) {
      S.guide.initialChapter = 0;
    }
    if (S.guide?.part && partIds.includes(S.guide.part)) {
      S.guide.part = '';
    }
    delete metaMap[id];
    return;
  }

  if (id === 'mulai-judul') {
    S.title = '';
    S.titleChosenAt = '';
    S.draftReady = false;
    delete S.activeResearch;
    S.draft = {};
    S.draftSample = false;
    if (S.konteks) {
      S.konteks.title = '';
      if (S.konteks.entryMode === 'belum') S.konteks.entryMode = '';
    }
    S.tasks = (S.tasks || []).filter(t => t.id !== 'mulai-judul' && t.part !== 'judul');
    delete metaMap[id];
  }
}

function executeProgresDelete(payload) {
  if (!payload || !payload.mode) return;
  const isAll = payload.mode === 'all';
  const ids = Array.isArray(payload.ids) ? payload.ids : [];
  const tabKey = payload.tabKey === 'selesai' ? 'selesai' : 'sedang';

  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('offline');
    }
    if (typeof window !== 'undefined' && window.__paForceDeleteError) {
      throw new Error('simulated-delete-error');
    }

    for (const id of ids) removeProgresItemFromState(id);
    S.sample = false;
    if (buildProgresRecapItems().length === 0) {
      delete S.activeResearch;
    }

    const tabLabel = tabKey === 'selesai' ? 'Selesai Dikerjakan' : 'Sedang Dikerjakan';
    const otherTabLabel = tabKey === 'selesai' ? 'Sedang Dikerjakan' : 'Selesai Dikerjakan';
    if (isAll) {
      record(`Progres ${tabLabel} dikosongkan`, `${ids.length} kartu dihapus dari tab ${tabLabel}`);
    } else {
      record('Kartu Progres Aktif dihapus', `${ids.length} kartu dihapus dari Progres Aktif`);
    }

    if (typeof persist === 'function') persist();
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (storageErr) {
      throw storageErr;
    }

    paPendingDeletePayload = null;
    paDeleteModalIds = [];
    paDeleteModalTabKey = '';
    paSelectMode = false;
    paCheckedIds = [];
    paUsedSelectAll = false;
    paSelectedId = '';
    paMobileOpenId = '';
    closeModal(true);
    render();

    if (isAll) {
      toast(`Semua kartu di ${tabLabel} dikosongkan. ${otherTabLabel}, Riwayat, Pedoman Skripsi, dan Daftar Pustaka tetap aman.`);
    } else {
      toast(`${ids.length} kartu dihapus dari Progres Aktif. Catatan lama tetap tersimpan di Riwayat.`);
    }
  } catch (err) {
    paPendingDeletePayload = { mode: payload.mode, ids: [...ids], tabKey };
    closeModal(true);
    toast('Gagal menghapus kartu karena gangguan koneksi. Data tetap aman.', 'error', {
      persistent: true,
      actionLabel: 'Coba Lagi',
      action: 'pa-retry-delete',
    });
  }
}

function progresPage() {
  const allItems = buildProgresRecapItems();
  if (typeof syncSelesaiToRiwayat === 'function') {
    syncSelesaiToRiwayat({ allItems, persistOnAdd: true });
  }
  const tabs = {
    sedang: allItems.filter(item => !item.isDone),
    selesai: allItems.filter(item => item.isDone),
  };
  if (!['sedang', 'selesai'].includes(progressTab)) progressTab = 'sedang';
  if (!['all', 'mulai', 'periksa'].includes(paFilter)) paFilter = 'all';
  const rawList = tabs[progressTab];
  const list = paFilter === 'all' ? rawList : rawList.filter(item => item.kind === paFilter);
  const totalCount = tabs.sedang.length + tabs.selesai.length;
  const milestone = progressTab === 'selesai' && paFilter !== 'periksa' ? paCombinedMilestoneState(allItems) : null;
  const milestoneHtml = milestone ? paMilestoneCardHtml(milestone) : '';

  const visibleIdSet = new Set(list.map(x => x.id));
  paCheckedIds = paCheckedIds.filter(id => visibleIdSet.has(id));
  if (!list.length && paSelectMode) {
    paSelectMode = false;
    paCheckedIds = [];
    paUsedSelectAll = false;
  }

  const isMobile = isPaMobileViewport();
  const selected = isMobile ? list.find(x => x.id === paMobileOpenId) || null : list.find(x => x.id === paSelectedId) || list[0] || null;
  if (!isMobile && selected) paSelectedId = selected.id;
  if (isMobile && paMobileOpenId && !selected) paMobileOpenId = '';

  const checkSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

  const cardInnerHtml = (item, isActive, includeChevron = false, isChecked = false) => `
    ${
      paSelectMode
        ? `<span class="pa-card-check${isChecked ? ' is-checked' : ''}" aria-hidden="true">${isChecked ? checkSvg : ''}</span>`
        : ''
    }
    <div class="pa-card-main">
      <div class="pa-card-top">
        <div class="pa-card-badges">
          <span class="pa-badge-left">${e(item.kind === 'mulai' ? item.badgeLeft : 'Periksa Skripsi')}</span>
          ${item.linkBadge ? `<span class="pa-badge-right ${e(item.linkBadgeTone || '')}">${e(item.linkBadge)}</span>` : ''}
        </div>
        <button
          type="button"
          class="pa-card-trash-btn"
          data-action="pa-delete-one:${e(item.id)}"
          aria-label="Hapus kartu ${e(item.title)}"
          data-tooltip="Hapus kartu"
        >${I('trash')}</button>
      </div>
      ${
        includeChevron
          ? `<div class="pa-card-mid-row">
              <div class="pa-card-mid-copy">
                <div class="pa-card-title">${e(item.title)}</div>
                <div class="pa-card-sub">${e(paCardSummaryLine(item))}</div>
                <div class="pa-card-progress" aria-hidden="true">
                  <span class="pa-card-progress-fill" style="width:${Math.max(8, Math.min(100, Number(item.pct || 0)))}%"></span>
                </div>
              </div>
              <span class="pa-acc-chev" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </div>`
          : `<div class="pa-card-title">${e(item.title)}</div>
             <div class="pa-card-sub">${e(paCardSummaryLine(item))}</div>
             <div class="pa-card-progress" aria-hidden="true">
               <span class="pa-card-progress-fill" style="width:${Math.max(8, Math.min(100, Number(item.pct || 0)))}%"></span>
             </div>`
      }
      <div class="pa-card-meta">${e(item.updatedLabel)}</div>
    </div>
  `;

  const allVisibleSelected = list.length > 0 && paCheckedIds.length === list.length;
  const selectButtonHtml = rawList.length
    ? `<button
        type="button"
        class="pa-select-mode-btn${paSelectMode ? ' is-select-all' : ''}${allVisibleSelected && paSelectMode ? ' is-all-checked' : ''}"
        data-action="${paSelectMode ? 'pa-select-all' : 'pa-toggle-select-mode'}"
        aria-pressed="${paSelectMode ? allVisibleSelected : false}"
      >${paSelectMode ? 'Pilih Semua' : 'Pilih'}</button>`
    : '';

  const selectActionBarHtml = paSelectMode
    ? `<div class="pa-select-bar" role="region" aria-label="Aksi pilih kartu progres">
        <span class="pa-select-count">${
          paCheckedIds.length > 0 ? `${paCheckedIds.length} kartu dipilih` : 'Centang kartu untuk dihapus'
        }</span>
        <div class="pa-select-actions">
          <button type="button" class="pa-select-cancel-btn" data-action="pa-cancel-select-mode">Batal</button>
          ${
            paCheckedIds.length > 0
              ? `<button type="button" class="pa-select-delete-btn" data-action="pa-delete-selected">${
                  rawList.length > 0 && paCheckedIds.length === rawList.length && (paUsedSelectAll || rawList.length > 1)
                    ? 'Hapus Semua'
                    : `Hapus (${paCheckedIds.length})`
                }</button>`
              : ''
          }
        </div>
      </div>`
    : '';

  const leftListHtml = !list.length
    ? `<div class="pa-left-empty">
        <p class="pa-left-empty-text">${
          paFilter === 'mulai'
            ? 'Belum ada progres dari Mulai Skripsi di tab ini.'
            : 'Belum ada progres dari Periksa Skripsi di tab ini.'
        }</p>
        <button type="button" class="pa-left-empty-btn" data-action="pa-filter:all">Tampilkan Semua</button>
      </div>`
    : `<div class="pa-list" role="listbox" aria-label="Daftar progres ${progressTab === 'sedang' ? 'sedang dikerjakan' : 'selesai dikerjakan'}">
        ${list
          .map(item => {
            const isOpen = Boolean(selected && item.id === selected.id);
            const isChecked = paCheckedIds.includes(item.id);
            const isMovedIn =
              paFitTransition &&
              paFitTransition.id === item.id &&
              (paFitTransition.kind === 'to-selesai' || paFitTransition.kind === 'to-sedang-reason');
            const cardAction = paSelectMode ? `pa-toggle-check:${e(item.id)}` : `pa-select:${e(item.id)}`;
            if (isMobile) {
              return `
                <div class="pa-acc-item${isOpen && !paSelectMode ? ' is-open' : ''}${isChecked ? ' is-checked' : ''}">
                  <div
                    class="pa-list-card${isOpen && !paSelectMode ? ' is-selected' : ''}${isChecked ? ' is-checked' : ''}${paSelectMode ? ' is-check-mode' : ''}${isMovedIn ? ' is-card-moved-in' : ''} pa-acc-trigger"
                    data-action="${cardAction}"
                    role="option"
                    tabindex="0"
                    aria-selected="${paSelectMode ? isChecked : isOpen}"
                    aria-expanded="${paSelectMode ? false : isOpen}"
                  >
                    ${cardInnerHtml(item, isOpen, true, isChecked)}
                  </div>
                  ${isOpen && !paSelectMode ? `<div class="pa-mobile-accordion-body">${paDetailPanel(item)}</div>` : ''}
                </div>
              `;
            }
            return `
              <div
                class="pa-list-card${isOpen ? ' is-selected' : ''}${isChecked ? ' is-checked' : ''}${paSelectMode ? ' is-check-mode' : ''}${isMovedIn ? ' is-card-moved-in' : ''}"
                data-action="${cardAction}"
                role="option"
                tabindex="0"
                aria-selected="${paSelectMode ? isChecked : isOpen}"
              >
                ${cardInnerHtml(item, isOpen, false, isChecked)}
              </div>
            `;
          })
          .join('')}
      </div>`;

  const filterCounts = {
    all: rawList.length,
    mulai: rawList.filter(x => x.kind === 'mulai').length,
    periksa: rawList.filter(x => x.kind === 'periksa').length,
  };

  const contentHtml = !rawList.length
    ? paEmptyView(progressTab, totalCount, 'all')
    : `
      ${milestoneHtml}
      <div class="pa-layout">
        <section class="pa-left-panel" aria-label="Daftar kartu progres aktif">
          <div class="pa-left-head">
            <div class="pa-filter-pills" role="group" aria-label="Filter sumber progres">
              ${PA_FILTERS.map(([fk, fl]) => `
                <button type="button" class="pa-filter-btn${paFilter === fk ? ' is-active' : ''}" data-action="pa-filter:${fk}" aria-pressed="${paFilter === fk}">
                  <span>${fl}</span>
                  <span class="pa-filter-count">${filterCounts[fk]}</span>
                </button>
              `).join('')}
            </div>
            ${selectButtonHtml}
          </div>
          ${selectActionBarHtml}
          ${leftListHtml}
        </section>
        ${isMobile ? '' : `<div class="pa-detail-col${
          paFitTransition &&
          selected &&
          paFitTransition.id === selected.id &&
          (paFitTransition.kind === 'to-selesai' || paFitTransition.kind === 'to-sedang-reason')
            ? ' is-detail-transition'
            : ''
        }">${selected ? paDetailPanel(selected) : paEmptyView(progressTab, totalCount, paFilter)}</div>`}
      </div>
    `;

  return `
    <div class="pa-page">
      <div class="pa-head">
        <h1 class="pa-title">Progres Aktif</h1>
        <p class="pa-subtitle">Rekap Hasil Mulai Skripsi dan Periksa Skripsi Ada di Sini</p>
      </div>
      ${paToolbar(tabs)}
      <div role="tabpanel" data-progress-list="${progressTab}">${contentHtml}</div>
    </div>
  `;
}
function ditundaPage() {
  const list = S.tasks.filter(t => t.status === 'deferred');
  return (
    pageHead('Pekerjaan ditunda', 'Isian dan bukti tetap tersimpan. Aktifkan kembali saat waktunya tepat.', 'progress-tab:aktif', 'Kembali ke progres', 'back') +
    (list.length
      ? `<div class="task-grid">${list.map(t => taskCard(t)).join('')}</div>`
      : `<div class="card empty">${I('pause')}<h3>Tidak ada pekerjaan yang ditunda</h3><p>Pekerjaan yang kamu tunda akan tetap tersedia di halaman ini.</p>${B('Lihat Progres Aktif', 'progress-tab:aktif', 'primary', 'checklist')}</div>`)
  );
}
function discussionReply(t, q) {
  const p = t.part && PARTS[t.part];
  const base = p
    ? `Untuk ${p.name.toLowerCase()}, mulai dari ${
        String(STEP_BY_PART[t.part] || '')
          .charAt(0)
          .toLowerCase() + String(STEP_BY_PART[t.part] || '').slice(1)
      }`
    : `Mulai dari langkah pertama di kartu ini: ${t.steps?.[0] || t.doing || 'tuliskan bagian yang ingin kamu ubah'}.`;
  return `${base} Coba tulis satu paragraf dengan kalimatmu sendiri, lalu kirim ke sini bila ingin dibahas lagi.${/contoh|buatkan|tuliskan/i.test(q) ? ' Alerin tidak menuliskan bagian skripsimu, tetapi bisa menunjukkan arah dan memeriksa tulisanmu.' : ''}`;
}
let taskTab = 'work';
/* Dari fitur lain, pengguna diantar ke halaman Progres Aktif dan kartunya disorot.
   Ruang kerja penelitian hanya dibuka dari Progres Aktif (QC 17 November). */
let pendingTaskFocus = null;
function tabOfTask(t) {
  const tabs = progressLists();
  return Object.keys(tabs).find(k => tabs[k].includes(t)) || 'aktif';
}
function highlightTask(id) {
  const card = document.querySelector(`[data-task="${CSS.escape(id)}"]`);
  if (!card) return;
  card.classList.add('task-focus');
  card.scrollIntoView({ block: 'start', behavior: S.settings.motion ? 'smooth' : 'auto' });
  card.querySelector('[data-action^="task:"],[data-action^="task-preview:"],[data-action^="restore:"]')?.focus({ preventScroll: true });
  setTimeout(() => card.classList.remove('task-focus'), 2600);
}
function focusTaskInProgres(id) {
  const t = S.tasks.find(x => x.id === id);
  const chNum = t?.source === 'mulai' && t?.part ? PARTS[t.part]?.chapter || 0 : 0;
  if (chNum >= 1) {
    progressTab = 'sedang';
    paFilter = 'all';
    paSelectedId = `mulai-bab:${chNum}`;
    paMobileOpenId = paSelectedId;
  } else if (t?.source === 'periksa') {
    const matchedRev =
      (S.reviews || []).find(
        rv =>
          (Array.isArray(rv.findings) && rv.findings.some(f => f.taskId === id)) ||
          (t.part && PARTS[t.part]?.chapter && Number(rv.chapter || 0) === PARTS[t.part].chapter),
      ) || (typeof latestReview === 'function' ? latestReview() : null);
    const cardId = matchedRev ? `rv:${matchedRev.id}` : '';
    const targetRecap = cardId ? buildProgresRecapItems().find(item => item.id === cardId) : null;
    progressTab = targetRecap?.isDone ? 'selesai' : t.status === 'done' ? 'selesai' : 'sedang';
    paFilter = 'all';
    if (cardId) {
      paSelectedId = cardId;
      paMobileOpenId = cardId;
    }
  } else {
    progressTab = t && t.status === 'done' ? 'selesai' : 'sedang';
  }
  closeModal(true);
  if (route === 'progres' && location.hash === '#progres') {
    render();
    highlightTask(id);
    return;
  }
  pendingTaskFocus = id;
  go('progres');
}
/* Pratinjau untuk kartu antrean, kartu yang menunggu prasyarat, dan kartu yang ditunda. Tanpa isian. */
function previewTask(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  const st = taskState(t),
    ph = +t.phase || 0,
    ready = taskReady(t);
  const why =
    t.status === 'deferred'
      ? 'Kartu ini ditunda. Tekan Lanjutkan untuk mengaktifkannya kembali; isian dan buktinya tetap tersimpan.'
      : t.status === 'queued'
        ? 'Kartu ini masih di Antrean. Pengerjaan, pemeriksaan, dan penyelesaian tersedia setelah kartu aktif dan siap dikerjakan.'
        : `${waitLabel(t)}. Periksa Pekerjaan dan Catat Sebagai Selesai terbuka setelah prasyaratnya selesai.`;
  modal(
    'Pratinjau pekerjaan',
    `<div class="between"><span class="pill blue">Tahap ${e(stageName(ph))}</span>${badge(st[1], st[0] === 'warn' ? 'amber' : '')}</div><h2 class="workspace-title mt">${e(t.title)}</h2><p class="small muted">Bagian: ${e(taskBagian(t))} · Sumber: ${e(taskSource(t))}</p><div class="mt">${note(e(why), ready && t.status !== 'deferred' ? '' : 'amber')}</div><p class="small b19-reason mt"><strong>Alasan prioritas:</strong> ${e(priorityReason(t))}</p>${t.kind === 'parallel' && t.limit ? `<p class="small b19-limit"><strong>Batas pekerjaan:</strong> ${e(t.limit)}</p>` : ''}${taskFacts(t)}${relatedBlocks(t, true, true)}`,
    B('Tutup', 'close-modal') + (t.status === 'deferred' ? B('Lanjutkan', 'restore:' + id, 'primary', 'refresh') : ''),
    true,
  );
}
/* Ruang kerja kartu aktif yang siap. Kartu lain diarahkan ke pratinjau. */
function showTask(id, alasan = '') {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  if (t.status !== 'done' && (!activeTasks().includes(t) || !taskReady(t))) return previewTask(id);
  ensureGuide();
  const st = taskState(t),
    ph = +t.phase || 0,
    p = t.part && PARTS[t.part],
    v = p ? S.guide.fields[t.part] || {} : {},
    done = t.status === 'done';

  const stageStr = stageName(ph);
  const statusLabel = done ? 'Selesai' : t.status === 'todo' ? 'Belum dimulai' : st[1] || 'Belum dimulai';

  const crit = critList(t);
  const criteriaItems = crit.length ? crit : [
    'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.',
    'Perubahan menjawab seluruh catatan asli dosen.',
    'Letak perubahannya di Bab II · Penelitian Terdahulu bisa ditunjukkan.'
  ];

  let revs = taskRevs(t);
  if (!revs.length && (t.source === 'revisi' || t.title.toLowerCase().includes('arahan') || t.title.toLowerCase().includes('jurnal'))) {
    revs = [{
      text: 'Tambahkan minimal 3 referensi jurnal terbaru (5 tahun terakhir) yang membahas Consumer Behavior dan Technology Acceptance Model (TAM) pada konteks transaksi digital.',
      date: '2026-11-20',
      understanding: {
        maksud: 'Dosen meminta kamu menambahkan minimal 3 referensi jurnal terbaru (5 tahun terakhir) yang membahas Consumer Behavior dan Technology Acceptance Model (TAM) pada konteks transaksi digital, terutama di bagian Bab II · Penelitian Terdahulu.',
        langkah: 'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.'
      }
    }];
  }

  const checks = completionChecks(t);

  const head = `
    <div class="b18-ws-header-area">
      <div class="b18-ws-badge-row">
        <div class="b18-ws-phase-badge">
          <span class="b18-ws-dot-blue"></span>
          <span>Tahap ${e(stageStr)}</span>
        </div>
        <div class="b18-ws-status-badge">
          <span class="b18-ws-dot-grey"></span>
          <span>${e(statusLabel)}</span>
        </div>
      </div>
      <div class="b18-ws-title-group">
        <h2 class="b18-ws-title">${e(t.title.replace('Tindak lanjut arahan:', 'Tindak lanjuti arahan:'))}</h2>
        <div class="b18-ws-meta-row">
          <div class="b18-ws-meta-item">
            <span class="b18-ws-meta-label">Bagian: </span>
            <span class="b18-ws-meta-val">${e(taskBagian(t))}</span>
          </div>
          <span class="b18-ws-meta-bullet">•</span>
          <div class="b18-ws-meta-item">
            <span class="b18-ws-meta-label">Sumber: </span>
            <span class="b18-ws-meta-val">${e(taskSource(t))}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const banner = alasan ? `
    <div class="b18-ws-alert-banner">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
      </svg>
      <span><strong>Belum bisa dicatat selesai:</strong> ${e(alasan)}</span>
    </div>
  ` : '';

  const cardTugas = `
    <section class="b18-ws-card">
      <div class="b18-ws-card-eyebrow">TUGAS INI</div>
      <div class="b18-ws-reason-box">
        <div class="b18-ws-reason-ico">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <div class="b18-ws-reason-text">
          <strong>Alasan prioritas:</strong> ${e(priorityReason(t) || t.reason || '')}
        </div>
      </div>
      <div class="b18-ws-section">
        <div class="b18-ws-section-title">Yang dikerjakan</div>
        <div class="b18-ws-section-desc">${e(t.doing || t.reason || 'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.')}</div>
      </div>
      <div class="b18-ws-section b18-ws-section-bordered">
        <div class="b18-ws-section-title">Hasil yang disiapkan</div>
        <div class="b18-ws-section-desc">${e(t.deliverable || 'Laporan perubahan yang menjawab arahan dosen, beserta letaknya di naskah.')}</div>
      </div>
      <div class="b18-ws-section b18-ws-section-bordered">
        <div class="b18-ws-section-title">Selesai bila</div>
        <div class="b18-ws-bullet-list">
          ${criteriaItems.map(c => `
            <div class="b18-ws-bullet-item">
              <span class="b18-ws-bullet-dot"></span>
              <span class="b18-ws-bullet-text">${e(c)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const cardDosen = revs.length ? revs.map(r => `
    <section class="b18-ws-card">
      <div class="b18-ws-card-header-row">
        <div class="b18-ws-card-header-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span class="b18-ws-card-title">Arahan dosen</span>
        </div>
        <div class="b18-ws-card-header-right">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>Bimbingan ${dateLong(r.date)}</span>
        </div>
      </div>
      <div class="b18-ws-dosen-content">
        <div class="b18-ws-eyebrow-small">CATATAN ASLI DOSEN · TIDAK DIUBAH</div>
        <div class="b18-ws-quote-box">
          “${e(r.text)}”
        </div>
        <div class="b18-ws-dosen-line">
          <strong>Pemahaman:</strong> <span>${e(r.understanding?.maksud || r.understanding || '')}</span>
        </div>
        <div class="b18-ws-dosen-line">
          <strong>Langkah perbaikan:</strong> <span>${e(r.understanding?.langkah || t.doing || '')}</span>
        </div>
      </div>
    </section>
  `).join('') : '';

  const guideCard = p && !revs.length ? `
    <section class="b18-ws-card">
      <div class="between mb">
        <div class="b18-ws-card-eyebrow">ISIAN PANDUAN · ${e(p.name)}</div>
        ${B('Buka di Mulai Skripsi', 'guide-part:' + t.part, 'text small', 'arrow')}
      </div>
      ${p.fields.map((f, i) => {
        const [label, opt] = f.split('|');
        const fid = 'guide-' + t.part + '-' + i;
        return `
          <div class="b18-ws-field">
            <label class="b18-ws-field-label" for="${fid}">${e(label)}${opt ? ' <span class="b18-ws-opt ml-opt-pill">Opsional</span>' : '<span class="b18-ws-req-star">*</span>'}</label>
            <textarea id="${fid}" maxlength="1500" data-guide="${t.part}:f${i}" rows="3" class="b18-ws-textarea">${e(v['f' + i] || '')}</textarea>
            <div class="b18-ws-field-meta">
              <span>${opt ? 'Boleh dilengkapi kemudian.' : ''}</span>
              <span class="b18-ws-char-count" data-count="${fid}">${String(v['f' + i] || '').length}/1500</span>
            </div>
          </div>
        `;
      }).join('')}
    </section>
  ` : '';

  const cardLaporan = `
    <section class="b18-ws-laporan-section">
      <div class="b18-ws-laporan-head">
        <h3 class="b18-ws-laporan-title">Laporan perubahan</h3>
        <p class="b18-ws-laporan-desc">Tulis perubahan yang menjawab arahan dosen dan letaknya di naskah. Laporan ini tersimpan pada riwayat pekerjaan saat kartu dicatat selesai.</p>
      </div>
      <div class="b18-ws-field">
        <label class="b18-ws-field-label" for="task-evidence">
          Apa yang sudah kamu ubah?<span class="b18-ws-req-star">*</span>
        </label>
        <textarea id="task-evidence" data-task-evidence="${e(id)}" maxlength="1500" placeholder="Contoh: Penjelasan validitas dan reliabilitas di Bab III kupisah menjadi dua paragraf, lalu kutambahkan rujukan interpretasi alpha." rows="3" class="b18-ws-textarea">${e(t.evidence || '')}</textarea>
        <div class="b18-ws-field-meta">
          <span class="b18-ws-min-char">Minimal 30 karakter.</span>
          <span class="b18-ws-char-count" data-count="task-evidence">${String(t.evidence || '').length}/1500</span>
        </div>
      </div>
      <label class="upload-zone b18-ws-upload-zone" for="upload-task-${e(id)}">
        <div class="b18-ws-upload-circle">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 13.3333V4.16666M10 4.16666L6.66667 7.5M10 4.16666L13.3333 7.5" stroke="#186DD8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16.6667 13.3333V15.8333C16.6667 16.2936 16.2936 16.6667 15.8333 16.6667H4.16667C3.70643 16.6667 3.33334 16.2936 3.33334 15.8333V13.3333" stroke="#186DD8" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <strong class="b18-ws-upload-title">Lampirkan bukti perubahan</strong>
        <small class="b18-ws-upload-fm">PDF, DOCX, JPG, PNG · maksimal ${typeof limit === 'function' ? limit().docMb : 15} MB per berkas</small>
        <span class="b18-ws-upload-action">Klik untuk memilih atau letakkan berkas di sini.</span>
        <input class="native-input" id="upload-task-${e(id)}" type="file" data-file-context="task-${e(id)}" accept=".pdf,.docx,.jpg,.jpeg,.png" multiple>
      </label>
      ${fileList('task-' + id)}
      <p class="b18-ws-upload-note">Lampiran boleh ditambahkan, misalnya halaman naskah yang sudah diperbaiki. Lampiran PDF dan DOCX dibaca saat Periksa Pekerjaan bila teksnya bisa diakses.</p>
    </section>
  `;

  const cardSyarat = `
    <section class="b18-ws-card b18-ws-card-syarat" id="ws-koreksi">
      <div class="b18-ws-syarat-title">Syarat Dinyatakan Selesai</div>
      <div class="b18-ws-syarat-list">
        ${checks.filter(c => c.kind !== 'arahan' && c.kind !== 'koreksi').map((c, idx) => {
          const isBukti = c.kind === 'bukti' || c.kind === 'kolom';
          const label = isBukti ? 'Laporan perubahan' : c.label;
          const text = isBukti && !c.ok ? 'Belum ditulis.' : c.text;
          const sub = isBukti && !c.ok ? 'Tulis apa yang sudah kamu ubah dan letaknya di naskah.' : c.next;
          return `
            <div class="b18-ws-check-item ${idx > 0 ? 'b18-ws-check-bordered' : ''}">
              <div class="b18-ws-check-icon ${c.ok ? 'b18-ws-icon-ok' : 'b18-ws-icon-warn'}">
                ${c.ok ? `
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4.2 7.5L8 2.5" stroke="#059669" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                ` : '!'}
              </div>
              <div class="b18-ws-check-body">
                <div class="b18-ws-check-main">
                  <strong>${label}:</strong> <span>${e(text)}</span>
                </div>
                ${sub ? `<div class="b18-ws-check-sub">${e(sub)}</div>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="b18-ws-autosave-row">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2.91666 7.58334L5.41666 10.0833L11.0833 3.91667" stroke="#10B981" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Isian dan bukti tersimpan otomatis.</span>
      </div>
    </section>
  `;

  const footer = `
    <div class="b18-ws-footer-actions">
      ${done ? `
        <button type="button" class="btn b18-ws-btn-selesai" data-action="close-modal"><span>Kembali ke Progres</span></button>
        <button type="button" class="btn b18-ws-btn-periksa" data-action="reopen:${e(id)}"><span>Buka Lagi</span></button>
      ` : `
        <button type="button" class="btn b18-ws-btn-selesai" data-action="complete:${e(id)}"><span>Catat Sebagai Selesai</span></button>
        <button type="button" class="btn b18-ws-btn-periksa" data-action="task-koreksi:${e(id)}"><span>Periksa Pekerjaan</span></button>
      `}
    </div>
  `;

  modal(
    'Ruang Kerja Penelitian',
    head + banner + cardTugas + cardDosen + guideCard + cardLaporan + cardSyarat,
    footer,
    true,
  );
  $('#overlay-root .modal')?.classList.add('workspace-modal');
}
function collectTask(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return null;
  if ($('#task-evidence')) t.evidence = $('#task-evidence').value.trim();
  return t;
}
/* Menolak dengan alasan yang sebenarnya; pesan muncul di bawah kolom atau di daftar syarat. */
function completeTask(id) {
  const t = collectTask(id);
  if (!t) return;
  persist();
  const block = completionBlock(t);
  if (!block) {
    modal(
      'Catat pekerjaan ini selesai?',
      `<p><strong>${e(t.title)}</strong></p><p>Statusnya menjadi <strong>Selesai Dikerjakan</strong>.</p><p class="small muted">Persetujuan dosen tidak berubah dan dicatat terpisah setelah dosen mengonfirmasi. Kamu bisa membuka kartu ini lagi kapan saja.</p>`,
      B('Batal', 'close-modal') + B('Catat Selesai', 'confirm-complete:' + id, 'primary'),
    );
    return;
  }
  if (block.kind === 'prasyarat') {
    const par = activeTasks().find(x => x !== t && taskReady(x));
    modal(
      'Belum bisa dicatat selesai',
      `<p>${e(waitLabel(t))}.</p><p class="small muted">Periksa Pekerjaan dan Catat Sebagai Selesai terbuka setelah prasyaratnya selesai.${par ? ` Sementara itu, “${e(par.title)}” siap dikerjakan.` : ''}</p>`,
      B('Kembali', 'close-modal') + (par ? B('Kerjakan ' + par.title, 'task:' + par.id, 'primary') : ''),
    );
    return;
  }
  if (block.kind === 'arahan') {
    const belum = taskPendingRevs(t).some(r => !revUnderstood(r));
    modal(
      'Belum bisa dicatat selesai',
      `<p>${e(block.text)}</p><p class="small muted">${belum ? 'Setujui dulu pemahaman Alerin atas arahan tersebut dan laporkan tindak lanjutnya.' : 'Laporkan tindak lanjut arahannya terlebih dahulu.'}</p>`,
      B('Kembali', 'close-modal'),
    );
    return;
  }
  const rs = reviewState(t);
  const belumPeriksa = !t.review || rs === 'none' || rs === 'stale';
  if (belumPeriksa || block.kind === 'tinjauan') {
    const fromWorkspace = !!$('#overlay-root .workspace-modal');
    modal(
      'Selesaikan Periksa Pekerjaan terlebih Dahulu',
      `<p>Kamu perlu menjalankan <strong>Periksa Pekerjaan</strong> terlebih dahulu sebelum mencatat pekerjaan ini selesai.</p><p class="small muted">Tekan tombol <strong>Periksa Pekerjaan</strong> di bawah ini untuk memeriksa ketercapaian kriteria.</p>`,
      B('Kembali', fromWorkspace ? 'task:' + id : 'close-modal') + B('Periksa Pekerjaan', 'task-koreksi:' + id, 'primary', 'check'),
    );
    toast('Selesaikan Periksa Pekerjaan terlebih Dahulu', 'warn');
    return;
  }
  showTask(id, block.text);
  if (block.kind === 'kolom') {
    const ids = block.empty?.length ? block.empty : PARTS[t.part].fields.map((f, i) => i).filter(i => !PARTS[t.part].fields[i].includes('|optional'));
    for (const i of ids)
      fieldError(`guide-${t.part}-${i}`, block.empty?.length ? 'Kolom ini masih kosong. Isi dulu sebelum mencatat selesai.' : 'Tulis lebih jelas dengan kalimat biasa.');
    focusFirstError();
  } else if (block.kind === 'bukti') {
    fieldError('task-evidence', 'Tulis hasil atau bukti pekerjaanmu, atau lampirkan berkasnya.');
    focusFirstError();
  } else $('#ws-koreksi')?.scrollIntoView({ block: 'center' });
}
function confirmComplete(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  const waiting = taskDependents(t).map(x => x.id);
  t.status = 'done';
  t.completedAt = new Date().toISOString();
  t.reopenReason = '';
  for (const f of taskFindings(t)) f.resolved = true;
  reorderTasks(false);
  fillSlots();
  if (typeof syncSelesaiToRiwayat === 'function') syncSelesaiToRiwayat();
  synchronizeResearch();
  persist();
  closeModal(true);
  render();
  const opened = waiting.map(i => S.tasks.find(x => x.id === i)).filter(x => x && taskReady(x));
  const nx = t.part && nextPart(t.part),
    has = nx && S.tasks.some(x => x.part === nx && x.status !== 'done');
  modal(
    'Pekerjaan dicatat selesai',
    `<p><strong>${e(t.title)}</strong> berstatus Selesai Dikerjakan.</p>${opened.length ? `<p>Sekarang terbuka: <strong>${opened.map(x => e(x.title)).join(', ')}</strong>.</p>` : ''}${nx && !has && t.source === 'mulai' ? `<p>Langkah berikutnya dalam rencana: <strong>${e(partLabel(nx))}</strong>.</p>` : ''}<p class="small muted">Persetujuan dosen belum dicatat. Catat terpisah setelah dosen mengonfirmasi.</p>`,
    B('Tutup', 'close-modal') +
      (nx && !has && t.source === 'mulai' ? B('Lanjut ke ' + PARTS[nx].name, 'guide-next:' + nx, 'primary') : B('Lihat Progres Aktif', 'progress-tab:aktif', 'primary')),
  );
}
function approvalModal(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  modal(
    'Catat persetujuan dosen',
    `<p><strong>${e(t.title)}</strong></p><p class="small muted">Catat hanya setelah dosen benar-benar mengonfirmasi. Status Selesai Dikerjakan tidak sama dengan persetujuan dosen.</p><div class="field"><label for="ap-date">Tanggal konfirmasi <span class="required-label">Wajib</span></label><input id="ap-date" type="date" max="${isoToday()}" value="${isoToday()}"></div><div class="field"><label for="ap-note">Catatan konfirmasi <span class="ml-opt-pill">Opsional</span></label><textarea id="ap-note" rows="2" maxlength="300" placeholder="Misalnya: disetujui saat bimbingan, lanjut ke bab berikutnya."></textarea></div><label class="check"><input type="checkbox" id="ap-ok"><span>Dosen sudah mengonfirmasi pekerjaan ini</span></label>`,
    B('Batal', 'close-modal') + B('Simpan Persetujuan', 'approve-save:' + id, 'primary', 'check'),
  );
}

Object.assign(ACTIONS, {
  defer: arg => {
    deferTask(arg);
  },
  'save-defer': async arg => {
    const t = S.tasks.find(t => t.id === arg);
    if (!t) return;
    t.beforeDefer = t.status;
    t.status = 'deferred';
    t.deferReason = $('#defer-reason').value;
    t.resumeDate = $('#defer-date').value;
    fillSlots();
    record('Pekerjaan ditunda', t.title);
    synchronizeResearch();
    if (!persist()) return render();
    closeModal(true);
    render();
    const dep = taskDependents(t).filter(x => x.status !== 'deferred'),
      par = activeTasks().find(x => taskReady(x));
    if (dep.length)
      return modal(
        'Pekerjaan ditunda',
        `<p><strong>${e(t.title)}</strong> tersimpan di Ditunda beserta isian, bukti, dan tautan arahannya.</p><p class="mt">${dep.map(x => '“' + e(x.title) + '”').join(', ')} tetap menunggu sampai pekerjaan ini selesai.</p>${par ? `<p class="mt">Yang siap dikerjakan sekarang: <strong>${e(par.title)}</strong>.</p>` : ''}`,
        B('Tutup', 'close-modal') + (par ? B('Kerjakan ' + par.title, 'task:' + par.id, 'primary', 'arrow') : ''),
      );
    toast('Pekerjaan tersimpan di daftar Ditunda.');
  },
  restore: arg => {
    restoreTask(arg, 'restore');
  },
  reopen: arg => {
    restoreTask(arg, 'reopen');
  },
  'restore-go': arg => {
    const [id, mode] = arg.split(':'),
      t = S.tasks.find(x => x.id === id);
    if (!t) return closeModal(true);
    clearErrors();
    if (mode === 'reopen') {
      const why = ($('#reopen-reason')?.value || '').trim();
      if (!why) return fieldError('reopen-reason', 'Tulis alasan membuka lagi pekerjaan ini.') || focusFirstError();
      if (why.replace(/\s/g, '').length < 5 || isAsalShort(why)) {
        fieldError('reopen-reason', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
        return focusFirstError();
      }
      t.reopenDraft = why;
    }
    const how = $('input[name="rs-mode"]:checked')?.value || 'free',
      rep = $('#replace-task')?.value || '';
    if (how === 'swap' && taskReady(t)) {
      const old = S.tasks.find(x => x.id === rep);
      return modal(
        'Ganti pekerjaan aktif?',
        `<div class="order-change"><div><span class="eyebrow">DIPINDAHKAN KE ANTREAN</span><p>${e(old?.title || '')}</p></div>${I('arrowDown')}<div><span class="eyebrow">MENJADI AKTIF</span><p><strong>${e(t.title)}</strong></p></div></div><p class="small muted mt">Isian, bukti, dan tautan arahan kartu yang dipindahkan tetap tersimpan. Kartu itu naik lagi saat ada slot kosong.</p>`,
        B('Batal', 'close-modal') + B('Ya, Ganti', 'restore-swap:' + id + ':' + mode + ':' + rep, 'primary'),
      );
    }
    applyRestore(id, mode, how === 'free' ? 'free' : 'queue');
  },
  'restore-swap': arg => {
    const [id, mode, rep] = arg.split(':');
    applyRestore(id, mode, 'swap', rep);
  },
  'order-keep': () => {
    pendingOrder = null;
    persist();
    closeModal(true);
    render();
    toast('Urutan lama dipertahankan.');
  },
  'order-save': () => {
    const ids = pendingOrder || [];
    S.tasks = ids
      .map(id => S.tasks.find(t => t.id === id))
      .filter(Boolean)
      .concat(S.tasks.filter(t => !ids.includes(t.id)));
    pendingOrder = null;
    applyOrder();
    fillSlots();
    persist();
    closeModal(true);
    render();
    toast('Urutan Progres Aktif diperbarui.');
  },
  task: arg => {
    taskTab = 'work';
    showTask(arg);
  },
  'task-preview': arg => {
    previewTask(arg);
  },
  'task-tab': arg => {
    const [id, tab] = arg.split(':');
    collectTask(id);
    persist();
    taskTab = tab === 'disc' ? 'disc' : 'work';
    showTask(id);
  },
  complete: arg => {
    completeTask(arg);
  },
  'confirm-complete': arg => {
    const t = S.tasks.find(x => x.id === arg);
    /* Syarat dicek ulang saat konfirmasi, supaya kunci tidak terlewati. */
    if (t && completionBlock(t)) return completeTask(arg);
    confirmComplete(arg);
  },
  'task-disc': arg => {
    const t = collectTask(arg),
      q = $('#disc-text')?.value.trim();
    if (!q) {
      clearErrors();
      fieldError('disc-text', 'Tulis pertanyaanmu dulu.');
      $('#disc-text')?.focus();
      return;
    }
    (t.discussion ??= []).push({ who: 'user', text: q }, { who: 'alerin', text: discussionReply(t, q) });
    persist();
    showTask(arg);
    $('#disc-text')?.focus();
  },
  /* Periksa Pekerjaan: Tinjauan Alerin per kriteria Selesai Bila. */
  'task-koreksi': async arg => {
    const t = collectTask(arg);
    if (!t) return;
    persist();
    if (!taskReady(t) || !activeTasks().includes(t)) return previewTask(arg);
    await processing(
      [
        {
          title: 'Meninjau hasil kerjamu',
          subtitle: 'Mohon tunggu sebentar, Alerin sedang memeriksa laporan perubahan dan kelengkapan bukti.',
        },
        {
          title: 'Memeriksa kesesuaian dengan panduan bab',
          subtitle: 'Mencocokkan isi pekerjaan dengan kriteria pemeriksaan pada target ini.',
        },
        {
          title: 'Menyusun evaluasi dan saran perbaikan',
          subtitle: 'Hampir selesai, menyiapkan ringkasan umpan balik untukmu.',
        },
      ],
      async () => {
        t.review = await runReview(t);
        const met = t.review.items.filter(i => i.status === 'met').length;
        record('Tinjauan Alerin dijalankan', `${t.title} · ${met}/${t.review.items.length} kriteria terpenuhi`);
        persist();
        render();
        reviewModal(arg);
      },
    );
  },
  'task-review': arg => {
    collectTask(arg);
    persist();
    reviewModal(arg);
  },
  'rv-note': arg => {
    const [id, nid] = arg.split(':'),
      t = S.tasks.find(x => x.id === id),
      n = t?.review?.notes?.find(x => x.id === nid);
    if (!n) return;
    n.done = !n.done;
    record(n.done ? 'Koreksi Alerin ditandai tuntas' : 'Koreksi Alerin dibuka lagi', n.title);
    persist();
    render();
    reviewModal(id);
  },
  approve: arg => {
    approvalModal(arg);
  },
  'approve-save': arg => {
    const t = S.tasks.find(x => x.id === arg);
    if (!t) return closeModal(true);
    clearErrors();
    let ok = checkDate('ap-date', { required: true, future: false });
    if (ok && $('#ap-date').value > isoToday()) ok = fieldError('ap-date', 'Tanggal konfirmasi belum terjadi. Periksa lagi, ya.');
    if (!$('#ap-ok').checked) {
      const w = $('#ap-ok').closest('label');
      w.insertAdjacentHTML('afterend', '<p class="field-error">Centang dulu bila dosen sudah mengonfirmasi.</p>');
      ok = false;
    }
    if (!ok) return focusFirstError();
    t.approval = { date: $('#ap-date').value, note: $('#ap-note').value.trim(), by: 'pengguna' };
    record('Persetujuan dosen dicatat', t.title + ' · ' + dateLong(t.approval.date));
    persist();
    closeModal(true);
    render();
    toast('Persetujuan dosen tercatat terpisah dari status Selesai Dikerjakan.');
  },
  'progress-tab': arg => {
    progressTab = arg === 'selesai' ? 'selesai' : 'sedang';
    closeModal(true);
    if (route !== 'progres') go('progres');
    else render();
  },
  'pa-tab': arg => {
    progressTab = arg === 'selesai' ? 'selesai' : 'sedang';
    paSelectedId = '';
    paMobileOpenId = '';
    paSelectMode = false;
    paCheckedIds = [];
    paUsedSelectAll = false;
    render();
  },
  'pa-filter': arg => {
    paFilter = ['mulai', 'periksa'].includes(arg) ? arg : 'all';
    paSelectedId = '';
    paMobileOpenId = '';
    paCheckedIds = [];
    paUsedSelectAll = false;
    render();
  },
  'pa-toggle-select-mode': () => {
    paSelectMode = true;
    paCheckedIds = [];
    paUsedSelectAll = false;
    render();
  },
  'pa-cancel-select-mode': () => {
    paSelectMode = false;
    paCheckedIds = [];
    paUsedSelectAll = false;
    render();
  },
  'pa-select-all': () => {
    const allItems = buildProgresRecapItems();
    const rawList = allItems.filter(item => (progressTab === 'selesai' ? item.isDone : !item.isDone));
    const list = paFilter === 'all' ? rawList : rawList.filter(item => item.kind === paFilter);
    paSelectMode = true;
    paCheckedIds = list.map(x => x.id);
    paUsedSelectAll = true;
    render();
  },
  'pa-toggle-check': arg => {
    const id = String(arg || '');
    if (!id) return;
    paSelectMode = true;
    paUsedSelectAll = false;
    if (paCheckedIds.includes(id)) {
      paCheckedIds = paCheckedIds.filter(x => x !== id);
    } else {
      paCheckedIds = [...paCheckedIds, id];
    }
    render();
  },
  'pa-delete-one': arg => {
    const allItems = buildProgresRecapItems();
    const item = allItems.find(x => x.id === arg);
    if (!item) return;
    paConfirmSingleDeleteModal(item);
  },
  'pa-delete-selected': () => {
    const allItems = buildProgresRecapItems();
    const tabs = {
      sedang: allItems.filter(item => !item.isDone),
      selesai: allItems.filter(item => item.isDone),
    };
    const rawList = tabs[progressTab] || [];
    const list = paFilter === 'all' ? rawList : rawList.filter(item => item.kind === paFilter);
    const chosen = list.filter(x => paCheckedIds.includes(x.id));
    if (!chosen.length) {
      toast('Centang minimal satu kartu progres terlebih dahulu.', 'warn');
      return;
    }
    const allInCurrentTabSelected =
      rawList.length > 0 && chosen.length === rawList.length && (paUsedSelectAll || rawList.length > 1);
    if (allInCurrentTabSelected) {
      paConfirmDeleteAllModal(progressTab, chosen, tabs);
      return;
    }
    if (chosen.length === 1) {
      paConfirmSingleDeleteModal(chosen[0]);
      return;
    }
    paConfirmBulkPartialDeleteModal(chosen);
  },
  'pa-delete-exec': arg => {
    const mode = arg === 'all' ? 'all' : arg === 'partial' ? 'partial' : 'single';
    if (mode === 'all') {
      const checkEl = document.getElementById('pa-del-all-check');
      if (checkEl && !checkEl.checked) {
        toast('Centang pernyataan persetujuan terlebih dahulu.', 'warn');
        return;
      }
    }
    executeProgresDelete({
      mode,
      ids: [...paDeleteModalIds],
      tabKey: mode === 'all' ? paDeleteModalTabKey || progressTab : '',
    });
  },
  'pa-retry-delete': () => {
    const pending = paPendingDeletePayload;
    if (!pending) {
      ACTIONS['close-toast']?.();
      return;
    }
    executeProgresDelete(pending);
  },
  'pa-select': arg => {
    if (paSelectMode) {
      ACTIONS['pa-toggle-check']?.(arg);
      return;
    }
    if (isPaMobileViewport()) {
      paMobileOpenId = paMobileOpenId === arg ? '' : arg;
      paSelectedId = paMobileOpenId;
    } else {
      paSelectedId = arg;
    }
    render();
  },
  'pa-open': arg => {
    progressTab = 'sedang';
    paFilter = 'all';
    paSelectedId = String(arg || '');
    paMobileOpenId = paSelectedId;
    closeModal(true);
    go('progres');
  },
  'pa-fit': arg => {
    const [id, val] = arg.split('|');
    const map = ensureProgresMeta();
    const cur = map[id] || {};
    if (val === 'yes') {
      paUpdatedBannerItemId = '';
      map[id] = {
        ...cur,
        fit: 'yes',
        applied: true,
        appliedAt: new Date().toISOString(),
      };
      progressTab = 'selesai';
      paSelectedId = id;
      paMobileOpenId = id;
      triggerPaFitTransition(id, 'to-selesai');
      if (typeof syncSelesaiToRiwayat === 'function') {
        syncSelesaiToRiwayat({ focusCardId: id, trigger: 'fit' });
      }
      persist();
      render();
      toast('Bagian ditandai sudah sesuai dan dipindahkan ke Selesai Dikerjakan.');
      return;
    }
    if (cur.fit === 'no') {
      paFitTransition = null;
      const restoreDone = Boolean(cur.wasDoneBeforeReason);
      map[id] = {
        ...cur,
        fit: restoreDone ? 'yes' : '',
        applied: restoreDone,
        wasDoneBeforeReason: false,
      };
      persist();
      render();
      return;
    }
    const existingItem = buildProgresRecapItems().find(x => x.id === id);
    const wasDone = Boolean(cur.applied || existingItem?.isDone);
    paUpdatedBannerItemId = '';
    if (existingItem?.kind === 'periksa' && wasDone) {
      map[id] = {
        ...cur,
        applied: true,
        fit: 'no',
        wasDoneBeforeReason: true,
        fitReason: '',
        fitReasonSavedAt: '',
      };
      paSelectedId = id;
      paMobileOpenId = id;
      triggerPaFitTransition(id, 'open-reason');
      persist();
      render();
      requestAnimationFrame(() => document.getElementById(`pa-reason-${id}`)?.focus({ preventScroll: true }));
      return;
    }
    map[id] = {
      ...cur,
      applied: false,
      fit: 'no',
      wasDoneBeforeReason: false,
      fitReason: '',
      fitReasonSavedAt: '',
    };
    progressTab = 'sedang';
    paSelectedId = id;
    paMobileOpenId = id;
    triggerPaFitTransition(id, wasDone ? 'to-sedang-reason' : 'open-reason');
    persist();
    render();
    requestAnimationFrame(() => document.getElementById(`pa-reason-${id}`)?.focus({ preventScroll: true }));
  },
  'pa-fit-cancel': arg => {
    const map = ensureProgresMeta();
    const cur = map[arg] || {};
    const restoreDone = Boolean(cur.wasDoneBeforeReason || cur.applied);
    paFitTransition = null;
    map[arg] = {
      ...cur,
      fit: restoreDone ? 'yes' : '',
      applied: restoreDone,
      wasDoneBeforeReason: false,
      fitReason: '',
      fitReasonSavedAt: '',
    };
    persist();
    render();
  },
  'pa-fit-reason-save': async arg => {
    if (paSavingRevisionId) return;
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const ta = typeof document !== 'undefined' ? document.getElementById(`pa-reason-${arg}`) : null;
    const map = ensureProgresMeta();
    const val = String(ta ? ta.value : '').trim();
    if (!val) {
      if (ta) {
        ta.classList.add('is-invalid');
        ta.focus();
      }
      toast('Tuliskan alasan atau bagian yang belum sesuai terlebih dahulu.', 'warn');
      return;
    }
    paRevisionDraftInput[arg] = val;
    paSavingRevisionId = arg;
    render();
    await new Promise(resolve => setTimeout(resolve, 1100));
    const { syncedCount } = applyProgresRevisionToDraftAndSiblings(item, val);
    delete paRevisionDraftInput[arg];
    paSavingRevisionId = '';

    const updatedCur = map[arg] || {};
    map[arg] = {
      ...updatedCur,
      fit: '',
      applied: false,
      wasDoneBeforeReason: false,
      fitReason: '',
      fitReasonSavedAt: '',
    };

    paUpdatedBannerItemId = arg;
    paDismissUpdatedBannerOnClose = false;
    progressTab = 'sedang';
    paSelectedId = arg;
    paMobileOpenId = arg;
    persist();
    render();
    const msg =
      syncedCount > 1
        ? `Draf pada ${syncedCount} progres dengan topik penelitian yang sama berhasil diperbarui.`
        : 'Draf dan pratinjau draf berhasil diperbarui sesuai catatanmu.';
    toast(msg, 'success', { title: 'Draf Berhasil Diperbarui' });
  },
  'pa-open-updated-preview': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item || !item.viewAction) return;
    const [actName, actArg] = String(item.viewAction).split(':');
    paDismissUpdatedBannerOnClose = true;
    if (ACTIONS[actName]) {
      ACTIONS[actName](actArg);
    }
  },
  'pa-goto-mulai': arg => {
    const chNum = +arg || 0;
    if (chNum === 0) {
      if (typeof ACTIONS['mulai-open-konteks'] === 'function') {
        ACTIONS['mulai-open-konteks']();
        return;
      }
      if (typeof ensureGuide === 'function') ensureGuide();
      S.guide.view = typeof mulaiMinAllowedStep === 'function' && mulaiMinAllowedStep() >= 1 ? 'konteks' : 'idea';
      persist();
      go('mulai');
      return;
    }
    ACTIONS['guide-bab']?.(String(chNum));
  },
  'pa-confirm-toggle': arg => {
    const map = ensureProgresMeta();
    if (map[arg]?.confirmed) {
      map[arg] = { ...(map[arg] || {}), confirmed: false };
      persist();
      render();
      return;
    }
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    const titleHtml = `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-blue" aria-hidden="true">${I('check')}</span><span class="cfg-m-title-text">Konfirmasi Pengecekan Draf</span></span>`;
    const body = `<div class="cfg-m-body">
      <p class="cfg-m-lead">Apakah kamu yakin, semua rekapan dan revisi dari dosen sudah ada di dalam file ini?</p>
      ${
        item
          ? `<div class="cfg-m-summary">
              <span class="cfg-m-summary-kicker">${e(item.badgeLeft || 'Progres Skripsi')}</span>
              <div class="cfg-m-summary-title">${e(item.detailTitle || item.title)}</div>
              ${item.subtitle ? `<div class="cfg-m-summary-meta">${e(item.subtitle)}</div>` : ''}
            </div>`
          : ''
      }
      <div class="cfg-m-note">${I('info')}<span>Setelah kamu memilih <strong>Ya, yakin</strong>, tombol unduh akan aktif dan siap digunakan.</span></div>
    </div>`;
    const foot = `<button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Belum yakin</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="pa-confirm-exec:${e(arg)}">Ya, yakin</button>`;
    modal(titleHtml, body, foot, 'cfg-confirm-modal');
  },
  'pa-confirm-exec': arg => {
    const map = ensureProgresMeta();
    map[arg] = { ...(map[arg] || {}), confirmed: true, confirmedAt: new Date().toISOString() };
    closeModal(true);
    persist();
    render();
    toast('Pengecekan draf dikonfirmasi. Tombol unduh sekarang aktif.');
  },
  'pa-copy': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    if (item.isMulaiBab) {
      const ms = buildMulaiManuscriptData(item.chapterNum);
      copyText(paDraftPreviewPlainText(ms));
      toast(`Draf Bab ${item.roman} disalin ke papan klip.`);
      return;
    }
    if (item.kind === 'periksa') {
      const r = (S.reviews || []).find(x => x.id === item.sourceId);
      const scopeShort = item.roman ? `Bab ${item.roman}` : item.scopeText || 'Naskah';
      const suggLines = (item.isTerhubung ? (item.diffPairs || []).map((d, i) => `${i + 1}. Sebelum: ${d.beforeText}\nSaran Alerin: ${d.afterText}`) : (item.points || []).map((pt, i) => `${i + 1}. [${pt.tag}] ${pt.text}`));
      const copyOut = [
        item.detailTitle || item.title,
        '',
        'HASIL PERBAIKAN (SARAN ALERIN)',
        ...suggLines,
        '',
        `ANALISA & SARAN ALERIN (${scopeShort.toUpperCase()})`,
        `- ${item.isTerhubung ? `Fokus ${scopeShort}` : 'Keselarasan'}: ${item.keselarasan}`,
        `- ${item.isTerhubung ? 'Saran Penerapan' : 'Saran Bimbingan'}: ${item.saran}`,
      ].join('\n');
      copyText(copyOut);
      toast('Saran perbaikan disalin ke papan klip.');
      return;
    }
    copyText(item.compareAfter || item.title);
    toast('Draf dan rekomendasi disalin ke papan klip.');
  },
  'progres-to-periksa': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    const p = ensurePeriksa();
    const chNum = item?.chapterNum || 1;
    const chDef = CHAPTERS[chNum - 1];
    p.chapter = String(chNum);
    p.part = '';
    p.title = S.title || p.title;
    const scopeLabel = item?.isCoverTask
      ? 'Penyusunan Judul & Sampul'
      : chDef
        ? `Bab ${chDef[0]} · ${chDef[1]} (Seluruh Bab ${chDef[0]})`
        : 'Bab I · Pendahuluan (Seluruh Bab I)';
    window.pkProgresSuggest = {
      badge: 'Saran Pemeriksaan',
      source: 'Dari Progres Aktif',
      scopeLabel,
      isCoverTask: Boolean(item?.isCoverTask),
    };
    persist();
    go('periksa');
  },
  'pa-logo-remove': arg => {
    const map = ensureProgresMeta();
    if (!map[arg]?.coverLogo) return;
    const titleHtml = `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span><span class="cfg-m-title-text">Hapus Logo Kampus?</span></span>`;
    const body = `<div class="cfg-m-body">
      <p class="cfg-m-lead">Logo kampus yang sudah diunggah akan dihapus dari pratinjau halaman sampul dan tidak tampil pada draf yang diunduh.</p>
      <div class="cfg-m-note">${I('info')}<span>Kamu bisa mengunggah ulang logo kampus kapan saja melalui tombol <strong>Tambahkan Logo</strong>.</span></div>
    </div>`;
    const foot = `<button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-danger" data-action="pa-logo-remove-exec:${e(arg)}">Hapus Logo</button>`;
    modal(titleHtml, body, foot, 'cfg-confirm-modal');
  },
  'pa-logo-remove-exec': arg => {
    const map = ensureProgresMeta();
    if (!map[arg]) {
      closeModal(true);
      return;
    }
    delete map[arg].coverLogo;
    delete map[arg].coverLogoIsSample;
    closeModal(true);
    persist();
    render();
    toast('Logo kampus dihapus dari pratinjau sampul.');
  },
  'pa-cover-preview': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const cover = paCoverData(item);
    const body = `<div class="pa-cover-modal-stage">${paCoverSheetHtml(cover, item.meta?.coverLogo || '', true)}</div>`;
    const foot = `
      <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Tutup</button>
    `;
    modal('Pratinjau Halaman Sampul', body, foot, 'pa-cover-preview-modal');
  },
  'pa-draft-preview': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    const focusChIdx = item?.chapterNum || +String(arg || '').replace('mulai-bab:', '') || 1;
    const ms = buildMulaiManuscriptData(focusChIdx);
    const body = renderMulaiDraftPreviewModalBody(ms);
    const foot = `
      <button type="button" class="btn pa-draft-foot-btn" data-action="pa-draft-copy:${e(arg)}">Salin Draf</button>
      <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Tutup</button>
    `;
    modal('Pratinjau Draf Skripsi', body, foot, 'wide pa-draft-preview-modal');
    requestAnimationFrame(() => {
      const scroller = document.querySelector('.pa-draft-scroll');
      if (!scroller) return;
      const targetId = focusChIdx >= 1 ? `pa-draft-sec-bab-${focusChIdx}` : 'pa-draft-sec-cover';
      const target = document.getElementById(targetId);
      if (target && focusChIdx >= 1) {
        const offset = target.offsetTop - scroller.offsetTop - 16;
        scroller.scrollTo({ top: Math.max(0, offset), behavior: 'auto' });
      }
      const sections = [...scroller.querySelectorAll('.pa-draft-sheet[id^="pa-draft-sec-"]')];
      const pills = [...document.querySelectorAll('.pa-draft-jump-pill')];
      if (sections.length && pills.length) {
        let ticking = false;
        scroller.addEventListener(
          'scroll',
          () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              ticking = false;
              const topEdge = scroller.scrollTop + scroller.offsetTop + 48;
              let currentId = sections[0].id;
              for (const sec of sections) {
                if (sec.offsetTop <= topEdge) currentId = sec.id;
              }
              const key = currentId.replace('pa-draft-sec-', '');
              pills.forEach(btn => {
                btn.classList.toggle('is-active', btn.dataset.action === `pa-draft-jump:${key}`);
              });
            });
          },
          { passive: true },
        );
      }
    });
  },
  'pa-draft-jump': arg => {
    const scroller = document.querySelector('.pa-draft-scroll');
    const target = document.getElementById(`pa-draft-sec-${arg}`);
    if (scroller && target) {
      const offset = target.offsetTop - scroller.offsetTop - 16;
      scroller.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.querySelectorAll('.pa-draft-jump-pill').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.action === `pa-draft-jump:${arg}`);
    });
  },
  'pa-draft-copy': arg => {
    const focusChIdx = +String(arg || '').replace('mulai-bab:', '') || 1;
    const ms = buildMulaiManuscriptData(focusChIdx);
    copyText(paDraftPreviewPlainText(ms));
    toast('Seluruh pratinjau draf skripsi disalin ke papan klip.');
  },
  'pa-draft-docx': async arg => {
    try {
      const focusChIdx = +String(arg || '').replace('mulai-bab:', '') || 1;
      const ms = buildMulaiManuscriptData(focusChIdx);
      const ok = await downloadMulaiDraftDocx(ms);
      if (ok) toast('Draf Skripsi (.docx) berhasil diunduh.');
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
    }
  },
  'pa-combined-preview': arg => {
    const ms = buildCombinedManuscriptData(arg);
    if (!ms) {
      toast('Lengkapi dan selesaikan seluruh bab syarat terlebih dahulu.', 'warn');
      return;
    }
    const modalTitle = ms.kind === 'naskah' ? 'Pratinjau Keseluruhan Naskah' : 'Pratinjau Draf Proposal Skripsi';
    const body = renderCombinedDraftPreviewModalBody(ms);
    const foot = `
      <button type="button" class="btn pa-draft-foot-btn" data-action="pa-combined-copy:${e(ms.kind)}">Salin Naskah</button>
      <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Tutup</button>
    `;
    modal(modalTitle, body, foot, 'wide pa-draft-preview-modal');
  },
  'pa-combined-copy': arg => {
    const ms = buildCombinedManuscriptData(arg);
    if (!ms) return;
    copyText(paCombinedDraftPlainText(ms));
    toast('Seluruh naskah gabungan disalin ke papan klip.');
  },
  'pa-combined-download': async arg => {
    const ms = buildCombinedManuscriptData(arg);
    if (!ms) {
      toast('Lengkapi dan selesaikan seluruh bab syarat terlebih dahulu.', 'warn');
      return;
    }
    try {
      const ok = await downloadCombinedDraftDocx(ms);
      if (!ok) return;
      const label = ms.kind === 'naskah' ? 'Keseluruhan Naskah Skripsi (.docx)' : 'Draf Proposal Skripsi (.docx)';
      if (typeof syncSelesaiToRiwayat === 'function') syncSelesaiToRiwayat();
      if (ms.kind === 'naskah') {
        const map = ensureProgresMeta();
        map.__fullManuscriptDownloaded = true;
        paNewResearchReveal = true;
        clearTimeout(paNewResearchRevealTimer);
        paNewResearchRevealTimer = setTimeout(() => {
          paNewResearchReveal = false;
        }, 1200);
      }
      persist();
      if (ms.kind === 'naskah') render();
      toast(`${label} berhasil diunduh (0 kredit).`);
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
    }
  },
  'pa-new-research-confirm': () => {
    paOpenNewResearchModal();
  },
  'pa-new-research-exec': () => {
    executeStartNewResearch();
  },
  'pa-draft-goto-mulai': arg => {
    const chNum = +arg || 1;
    closeModal(true);
    ACTIONS['guide-bab']?.(String(chNum));
  },
  'pa-download-cover-modal': async arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    try {
      const ok = await downloadCoverOutlineDocx(item);
      if (ok) toast('Draf Sampul & Outline (.docx) berhasil diunduh.');
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
    }
  },
  'pa-download-cover': async arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    try {
      const ok = await downloadCoverOutlineDocx(item);
      if (!ok) return;
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
      return;
    }
    const map = ensureProgresMeta();
    map[arg] = { ...(map[arg] || {}), applied: true, confirmed: true, appliedAt: new Date().toISOString(), downloadedAt: new Date().toISOString() };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: arg, trigger: 'download' });
    }
    persist();
    progressTab = 'selesai';
    paSelectedId = item.id;
    paMobileOpenId = item.id;
    render();
    toast('Draf Sampul & Outline (.docx) berhasil diunduh.');
  },
  'pa-periksa-preview': arg => {
    const r = (S.reviews || []).find(x => x.id === arg) || latestReview();
    if (!r) return;
    const ms = buildPeriksaPreviewData(r);
    if (!ms) return;
    const body = renderPeriksaDraftPreviewModalBody(ms);
    const foot = `
      <button type="button" class="btn pa-draft-foot-btn" data-action="pa-periksa-copy:${e(r.id)}">Salin Draf</button>
      <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Tutup</button>
    `;
    modal('Pratinjau Draf Skripsi', body, foot, 'wide pa-draft-preview-modal');
    requestAnimationFrame(() => {
      const scroller = document.querySelector('.pa-draft-scroll');
      if (!scroller) return;
      const target = document.getElementById(`pa-draft-sec-bab-${ms.chNum || 1}`);
      if (target) {
        const offset = target.offsetTop - scroller.offsetTop - 16;
        scroller.scrollTo({ top: Math.max(0, offset), behavior: 'auto' });
      }
      const sections = [...scroller.querySelectorAll('.pa-draft-sheet[id^="pa-draft-sec-"]')];
      const pills = [...document.querySelectorAll('.pa-draft-jump-pill')];
      if (sections.length && pills.length) {
        let ticking = false;
        scroller.addEventListener(
          'scroll',
          () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              ticking = false;
              const topEdge = scroller.scrollTop + scroller.offsetTop + 48;
              let currentId = sections[0].id;
              for (const sec of sections) {
                if (sec.offsetTop <= topEdge) currentId = sec.id;
              }
              const key = currentId.replace('pa-draft-sec-', '');
              pills.forEach(btn => {
                btn.classList.toggle('is-active', btn.dataset.action === `pa-draft-jump:${key}`);
              });
            });
          },
          { passive: true },
        );
      }
    });
  },
  'pa-periksa-copy': arg => {
    const r = (S.reviews || []).find(x => x.id === arg) || latestReview();
    const ms = buildPeriksaPreviewData(r);
    if (!ms) return;
    copyText(paPeriksaDraftPlainText(ms));
    toast('Seluruh pratinjau draf perbaikan disalin ke papan klip.');
  },
  'pa-confirm-download-periksa': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const titleHtml = `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-blue" aria-hidden="true">${I('download')}</span><span class="cfg-m-title-text">Konfirmasi Pengunduhan</span></span>`;
    const body = `
      <div class="cfg-m-body">
        <p class="cfg-m-lead">Unduh file hasil perbaikan (.docx) sekarang?</p>
        <div class="cfg-m-summary">
          <span class="cfg-m-summary-kicker">Periksa Skripsi · ${e(item.linkBadge || 'Mandiri')}</span>
          <div class="cfg-m-summary-title">${e(item.detailTitle || item.title)}</div>
          ${item.subtitle ? `<div class="cfg-m-summary-meta">${e(item.subtitle)}</div>` : ''}
        </div>
        <div class="cfg-m-note">${I('info')}<span>Pengunduhan ini menggunakan <strong>0 kredit</strong> dan tidak memotong kuota paketmu.</span></div>
      </div>
    `;
    const foot = `
      <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="pa-download-periksa-docx:${e(item.id)}">Yakin, unduh sekarang</button>
    `;
    modal(titleHtml, body, foot, 'cfg-confirm-modal');
  },
  'pa-download-periksa-docx': async arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const r = (S.reviews || []).find(x => x.id === item.sourceId) || latestReview();
    const ms = buildPeriksaPreviewData(r);
    if (!ms) return;
    try {
      const ok = await downloadPeriksaDraftDocx(ms);
      if (!ok) return;
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
      return;
    }
    const map = ensureProgresMeta();
    map[arg] = {
      ...(map[arg] || {}),
      fit: 'yes',
      applied: true,
      confirmed: true,
      wasDoneBeforeReason: false,
      appliedAt: (map[arg] || {}).appliedAt || new Date().toISOString(),
      downloadedAt: new Date().toISOString(),
    };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: arg, trigger: 'download' });
    }
    closeModal(true);
    persist();
    progressTab = 'selesai';
    paSelectedId = item.id;
    paMobileOpenId = item.id;
    render();
    toast('File hasil perbaikan (.docx) berhasil diunduh (0 kredit).');
  },
  'pa-focus-card': arg => {
    const targetId = String(arg || '');
    if (!targetId) return;
    const target = buildProgresRecapItems().find(x => x.id === targetId);
    progressTab = target?.isDone ? 'selesai' : 'sedang';
    paFilter = 'all';
    paSelectedId = targetId;
    paMobileOpenId = targetId;
    render();
  },
  'pa-open-apply-bab-modal': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item || !item.chapterNum) return;
    const r = (S.reviews || []).find(x => x.id === item.sourceId);
    const chNum = item.chapterNum;
    const roman = item.roman || CHAPTERS[chNum - 1]?.[0] || String(chNum);
    const suggestions = Array.isArray(item.diffPairs) && item.diffPairs.length
      ? item.diffPairs
      : paBuildPeriksaDiffPairs(r, item, chNum);
    const chParts = CHAPTERS[chNum - 1]?.[2] || [];
    let latestMulaiIso = ensureProgresMeta()[`mulai-bab:${chNum}`]?.draftUpdatedAt || '';
    for (const [pid] of chParts) {
      const sIso = String(S.guide?.meta?.[pid]?.paRevisionAt || S.guide?.saved?.[pid] || '');
      if (sIso && sIso > latestMulaiIso) latestMulaiIso = sIso;
    }
    const newerInMulai = Boolean(latestMulaiIso && r?.date && latestMulaiIso > r.date);
    paApplyModalState = {
      itemId: item.id,
      reviewId: item.sourceId,
      chNum,
      roman,
      researchTitle: item.subtitle || S.title || 'Penelitian Skripsi',
      newerInMulai,
      suggestions,
      selectedIds: new Set(suggestions.map(s => s.id)),
    };
    const count = paApplyModalState.selectedIds.size;
    const total = suggestions.length;
    const body = `
      <div class="pa-apply-modal-body">
        ${
          newerInMulai
            ? `<div class="pa-apply-info-callout">${I('info')}<span>Draf Bab ${e(roman)} di Progres Aktif diperbarui lebih baru dari sesi pemeriksaan ini. Pilih hanya saran yang masih relevan untuk diterapkan.</span></div>`
            : `<div class="pa-apply-info-callout">${I('info')}<span>Pilih saran perbaikan dari Periksa Skripsi yang akan diterapkan langsung ke draf Bab ${e(roman)}.</span></div>`
        }
        <div class="pa-apply-sugg-list">
          ${suggestions
            .map(
              sg => `
            <label class="pa-apply-sugg-card is-selected">
              <div class="pa-apply-sugg-head">
                <input type="checkbox" class="pa-apply-chk" value="${e(sg.id)}" checked>
                <span class="pa-apply-sugg-title">${e(sg.subLabel)}</span>
                <span class="pa-apply-sugg-tag ${sg.tagTone === 'blue' ? 'is-blue' : 'is-slate'}">${e(sg.tag)}</span>
              </div>
              <div class="pa-linked-before-box">
                <span class="pa-linked-box-label">Sebelum</span>
                <p>${e(sg.beforeText)}</p>
              </div>
              <div class="pa-linked-after-box">
                <span class="pa-linked-box-label is-blue">Saran Alerin</span>
                <p>${e(sg.afterText)}</p>
              </div>
            </label>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
    const headTitle = `
      <div class="pa-apply-modal-head-copy">
        <strong>Tinjau &amp; Terapkan ke Draf Bab ${e(roman)}</strong>
        <span>${e(paApplyModalState.researchTitle)}</span>
      </div>
    `;
    const foot = `
      <span id="pa-apply-count-text" class="pa-apply-foot-count">${count} dari ${total} saran dipilih</span>
      <div class="pa-apply-foot-actions">
        <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
        <button type="button" id="pa-apply-ignore-btn" class="cfg-m-btn cfg-m-btn-cancel" data-action="pa-apply-bab-ignore-rest" style="display:none">Tandai Selesai (Abaikan Sisa)</button>
        <button type="button" id="pa-apply-exec-btn" class="cfg-m-btn cfg-m-btn-primary" data-action="pa-apply-bab-exec">Terapkan ${count} Saran ke Draf Bab ${e(roman)}</button>
      </div>
    `;
    modal(headTitle, body, foot, 'wide pa-apply-bab-modal');
  },
  'pa-apply-bab-exec': () => {
    const st = paApplyModalState;
    if (!st) return;
    const selectedList = st.suggestions.filter(s => st.selectedIds.has(s.id));
    if (!selectedList.length) {
      toast('Pilih minimal 1 saran untuk diterapkan atau klik Tandai Selesai (Abaikan Sisa).', 'warn');
      return;
    }
    const nowIso = new Date().toISOString();
    if (typeof ensureGuide === 'function') ensureGuide();
    if (!S.guide.fields) S.guide.fields = {};
    if (!S.guide.saved) S.guide.saved = {};
    if (!S.guide.meta) S.guide.meta = {};

    const defaultPart =
      (CHAPTERS[st.chNum - 1]?.[2] || []).find(([pid]) => partApplies(pid) && S.guide.saved?.[pid])?.[0] ||
      (CHAPTERS[st.chNum - 1]?.[2] || []).find(([pid]) => partApplies(pid))?.[0] ||
      '';

    for (const sg of selectedList) {
      const pid = sg.partId || defaultPart;
      if (!pid) continue;
      const curField = S.guide.fields[pid] || {};
      const curMeta = S.guide.meta[pid] || {};
      const integratedField = paIntegrateSuggestionIntoField(curField, sg, pid, st.chNum, st.researchTitle);
      S.guide.fields[pid] = integratedField;
      if (!S.guide.saved[pid]) S.guide.saved[pid] = nowIso;
      S.guide.meta[pid] = {
        ...curMeta,
        paRevisionAt: nowIso,
        updatedFromPeriksaAt: nowIso,
      };
    }

    const r = (S.reviews || []).find(x => x.id === st.reviewId);
    const selectedFindingIds = new Set(selectedList.map(s => s.findingId).filter(Boolean));
    for (const f of r?.findings || []) {
      const t = f.taskId ? (S.tasks || []).find(x => x.id === f.taskId) : null;
      if (selectedFindingIds.has(f.id) || selectedList.some(s => s.partId && s.partId === f.part)) {
        f.resolved = true;
        if (t) {
          t.status = 'done';
          t.completedAt = t.completedAt || nowIso;
        }
      } else if (t && t.status !== 'done') {
        t.status = 'deferred';
      }
    }

    const map = ensureProgresMeta();
    const babCardId = `mulai-bab:${st.chNum}`;
    map[babCardId] = {
      ...(map[babCardId] || {}),
      updatedFromPeriksa: true,
      updatedFromPeriksaAt: nowIso,
      draftUpdatedAt: nowIso,
    };
    const isPartial = selectedList.length < st.suggestions.length;
    map[st.itemId] = {
      ...(map[st.itemId] || {}),
      applied: true,
      appliedVia: isPartial ? 'partial-ignore' : 'apply',
      appliedToMulai: true,
      appliedToBab: st.chNum,
      appliedSuggestionIds: [...st.selectedIds],
      appliedSuggestionItems: clone(selectedList),
      ignoredSuggestionItems: clone(st.suggestions.filter(s => !st.selectedIds.has(s.id))),
      fit: 'yes',
      confirmed: true,
      wasDoneBeforeReason: false,
      appliedAt: nowIso,
    };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: st.itemId, trigger: isPartial ? 'partial-ignore' : 'apply' });
    }
    const roman = st.roman;
    const targetItemId = st.itemId;
    paApplyModalState = null;
    closeModal(true);
    progressTab = 'selesai';
    paSelectedId = targetItemId;
    paMobileOpenId = targetItemId;
    persist();
    render();
    toast(`${selectedList.length} saran berhasil diterapkan ke Draf Bab ${roman}.`);
  },
  'pa-apply-bab-ignore-rest': () => {
    const st = paApplyModalState;
    if (!st) return;
    if (st.selectedIds.size > 0) {
      ACTIONS['pa-apply-bab-exec']();
      return;
    }
    const nowIso = new Date().toISOString();
    const r = (S.reviews || []).find(x => x.id === st.reviewId);
    for (const f of r?.findings || []) {
      const t = f.taskId ? (S.tasks || []).find(x => x.id === f.taskId) : null;
      if (t && t.status !== 'done') t.status = 'deferred';
    }
    const map = ensureProgresMeta();
    map[st.itemId] = {
      ...(map[st.itemId] || {}),
      applied: true,
      appliedVia: 'partial-ignore',
      appliedToMulai: false,
      appliedSuggestionIds: [],
      appliedSuggestionItems: [],
      ignoredSuggestionItems: clone(st.suggestions),
      fit: 'yes',
      confirmed: true,
      wasDoneBeforeReason: false,
      appliedAt: nowIso,
    };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: st.itemId, trigger: 'partial-ignore' });
    }
    const targetItemId = st.itemId;
    paApplyModalState = null;
    closeModal(true);
    progressTab = 'selesai';
    paSelectedId = targetItemId;
    paMobileOpenId = targetItemId;
    persist();
    render();
    toast('Kartu ditandai selesai dan dicatat ke Riwayat.');
  },
  'pa-download-bab-docx': async arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const ms = buildMulaiManuscriptData(item.chapterNum || 1);
    try {
      const ok = await downloadMulaiDraftDocx(ms);
      if (!ok) return;
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
      return;
    }
    const map = ensureProgresMeta();
    map[arg] = { ...(map[arg] || {}), applied: true, confirmed: true, appliedAt: new Date().toISOString(), downloadedAt: new Date().toISOString() };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: arg, trigger: 'download' });
    }
    persist();
    progressTab = 'selesai';
    paSelectedId = item.id;
    paMobileOpenId = item.id;
    render();
    toast(`Draf Bab ${item.roman} (.docx) berhasil diunduh.`);
  },
  'pa-apply': arg => {
    const all = buildProgresRecapItems();
    const item = all.find(x => x.id === arg);
    if (!item) return;
    const body = `
      <div class="pa-compare-wrap">
        <div class="pa-compare-col">
          <div class="pa-compare-label">Kondisi Sebelumnya</div>
          <div class="pa-compare-box">${e(item.compareBefore)}</div>
        </div>
        <div class="pa-compare-col is-after">
          <div class="pa-compare-label">Rekomendasi yang Diterapkan</div>
          <div class="pa-compare-box">${e(item.compareAfter).replace(/\n/g, '<br>')}</div>
        </div>
      </div>
    `;
    const foot = `
      <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="btn tg-btn-save" data-action="pa-apply-exec:${e(item.id)}">Terapkan &amp; Tandai Selesai</button>
    `;
    modal(`Perbandingan · ${e(item.title)}`, body, foot, 'pa-compare-modal');
  },
  'pa-apply-exec': arg => {
    const map = ensureProgresMeta();
    map[arg] = { ...(map[arg] || {}), applied: true, appliedVia: 'apply', confirmed: true, appliedAt: new Date().toISOString() };
    if (typeof syncSelesaiToRiwayat === 'function') {
      syncSelesaiToRiwayat({ focusCardId: arg, trigger: 'apply' });
    }
    persist();
    closeModal(true);
    paSelectedId = '';
    render();
    toast('Perubahan diterapkan dan dipindahkan ke Selesai Dikerjakan.');
  },
  'pa-reopen': arg => {
    const map = ensureProgresMeta();
    map[arg] = { ...(map[arg] || {}), applied: false, fit: '', confirmed: false };
    persist();
    progressTab = 'sedang';
    paSelectedId = arg;
    paMobileOpenId = arg;
    render();
    toast('Dikembalikan ke Sedang Dikerjakan.');
  },
  'dismiss-progres-guide': () => {
    S.settings.hideProgresGuide = true;
    persist();
    render();
    toast('Panduan Progres Aktif disembunyikan. Kamu bisa melihatnya kembali lewat Data Penggunaan.');
  },
  'show-progres-guide': () => {
    S.settings.hideProgresGuide = false;
    persist();
    render();
    toast('Panduan Progres Aktif ditampilkan kembali.');
  },
});

/* ===== Sinkronisasi Catatan Riwayat Otomatis dari Kartu Selesai Dikerjakan ===== */

function rwHashSnapshot(obj) {
  const str = JSON.stringify(obj || {});
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function detectPeriksaFocusLabel(r, item) {
  const matchedRevs = (S.revisions || []).filter(
    rv => !item.chapterNum || (rv.part && PARTS[rv.part]?.chapter === item.chapterNum) || (r?.sample && rv.sample),
  );
  const hasMedia = Array.isArray(r?.files) && r.files.some(f => /\.(jpg|jpeg|png|mp3|m4a)$/i.test(f?.name || ''));
  const hasArahanText = /arahan|dosen|pembimbing|revisi|bimbingan/i.test(`${r?.focus || ''} ${r?.noteText || ''}`);
  if (matchedRevs.length || hasMedia || hasArahanText) return 'Arahan Dosen';
  const focus = String(r?.focus || '').replace(/[?.!]+$/g, '').trim();
  if (focus && focus.length <= 42) return focus;
  if (Array.isArray(r?.findings) && r.findings.length) return 'Temuan Alerin';
  return 'Pemeriksaan Draf';
}

function buildSelesaiCardRiwayatSpec(item, opts = {}) {
  if (!item) return null;

  /* 1. Judul Penelitian (Mulai Skripsi) */
  if (item.isCoverTask) {
    const cover = paCoverData(item);
    const pedomanSources = (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name).filter(Boolean);
    const bundle = typeof currentBundle === 'function' ? currentBundle(S.activeResearch?.index || 0) : null;
    const outlineGroups = bundle?.outline?.length
      ? bundle.outline
      : CHAPTERS.slice(0, 3).map(([rom, nm]) => [
          `Bab ${rom}: ${nm}`,
          (CHAPTERS.find(c => c[0] === rom)?.[2] || [])
            .filter(x => partApplies(x[0]))
            .slice(0, 4)
            .map(([, subName]) => [subName, '']),
        ]);
    const outlineLines = outlineGroups.flatMap(([chTitle, subs]) => [
      chTitle,
      ...(subs || []).map(([subTitle, subDesc]) => (subDesc ? `- ${subTitle}: ${subDesc}` : `- ${subTitle}`)),
    ]);
    const customReason = item.meta?.fitReasonSavedAt && item.meta?.fitReason ? String(item.meta.fitReason).trim() : '';
    const analysis = [
      { label: 'Fokus Judul', text: item.fokusText || '' },
      { label: 'Saran Bimbingan', text: item.saranText || '' },
      ...(customReason ? [{ label: 'Catatan Perbaikanmu', text: customReason }] : []),
    ].filter(x => x.text);

    const plainText = [
      'HASIL PENYUSUNAN JUDUL PENELITIAN',
      `Judul Penelitian: ${cover.title}`,
      ...(pedomanSources.length ? [`Sumber: ${pedomanSources.join(', ')}`] : []),
      '',
      'HALAMAN SAMPUL (TANPA NIM)',
      cover.docType,
      String(cover.title || '').toUpperCase(),
      `Disusun oleh: ${cover.name}`,
      `${cover.major} · ${cover.faculty}${cover.campus ? ` · ${cover.campus}` : ''} · ${cover.year}`,
      '',
      'OUTLINE RINGKAS',
      ...outlineLines,
      '',
      'ANALISA & SARAN ALERIN',
      ...analysis.map(a => `- ${a.label}: ${a.text}`),
    ].join('\n').trim();

    const snapshot = {
      kind: 'mulai-cover',
      layout: '1col',
      researchTitle: cover.title,
      sources: pedomanSources,
      cover: clone(cover),
      coverLogo: item.meta?.coverLogo || '',
      hideNim: true,
      outlineGroups: clone(outlineGroups),
      outlineLines,
      analysis,
      plainText,
      docxPayload: {
        type: 'cover',
        title: 'Hasil Penyusunan Judul Penelitian',
        cover: clone(cover),
        coverLogo: item.meta?.coverLogo || '',
        hideNim: true,
        outlineLines,
        analysis,
      },
    };

    return {
      cardKey: 'mulai-judul',
      category: 'mulai',
      baseTitle: 'Hasil Penyusunan Judul Penelitian',
      detail: `Halaman Sampul (tanpa NIM) dan outline awal • ${cover.title}`,
      snapshot,
    };
  }

  /* 2. Bab dari Mulai Skripsi */
  if (item.isMulaiBab) {
    const ms = buildMulaiManuscriptData(item.chapterNum || 1);
    const chData =
      ms.chapters.find(c => c.chIdx === item.chapterNum) ||
      {
        chIdx: item.chapterNum,
        roman: item.roman,
        title: item.chapterTitle,
        subs: (item.subParts || []).map((sp, i) => ({
          id: sp.id,
          num: `${item.chapterNum}.${i + 1}`,
          name: sp.name,
          isSaved: sp.isSaved,
          isComposed: Boolean(sp.summary),
          draftText: sp.summary || '',
          fieldPoints: [],
        })),
      };

    const completedSubs = (chData.subs || []).filter(
      s => s.isComposed || s.isSaved || item.subParts?.some(sp => sp.id === s.id && sp.isSaved),
    );
    const subNames = completedSubs.map(s => s.name).filter(Boolean);
    const pedomanSources = (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name).filter(Boolean);
    const draftSources = (S.files || []).filter(f => f.context === 'home-draft').map(f => f.name).filter(Boolean);
    const sources = [...new Set([...pedomanSources, ...draftSources])];

    const customReason = item.meta?.fitReasonSavedAt && item.meta?.fitReason ? String(item.meta.fitReason).trim() : '';
    const analysis = [
      { label: `Keselarasan Bab ${item.roman}`, text: item.keselarasan || '' },
      { label: 'Saran Bimbingan', text: item.saran || '' },
      ...(customReason ? [{ label: 'Catatan Perbaikanmu', text: customReason }] : []),
    ].filter(x => x.text);

    const frozenCover = { ...clone(ms.cover), hideNim: true };
    const frozenChapter = clone(chData);
    const prevSame = (Array.isArray(S.history) ? S.history : []).find(h => h && h.cardKey === item.id);
    const sameContent =
      prevSame?.snapshot?.kind === 'mulai-bab' &&
      rwBabContentSig(prevSame.snapshot) === rwBabContentSig({ chapter: frozenChapter, analysis });
    const focusedSubName =
      sameContent && prevSame?.focusedSubName
        ? prevSame.focusedSubName
        : rwPickSingleBabSubName(completedSubs, prevSame?.snapshot, S.guide);
    const baseTitle = focusedSubName
      ? `Hasil Penyusunan Bab ${item.roman}: ${item.chapterTitle} (${focusedSubName})`
      : `Hasil Penyusunan Bab ${item.roman}: ${item.chapterTitle}`;

    const keselarasanText =
      analysis.find(
        a =>
          /Keselarasan/i.test(a?.label || '') ||
          /sudah mencakup\s+\d+\s+dari\s+\d+\s+subbagian/i.test(a?.text || ''),
      )?.text ||
      item.keselarasan ||
      '';
    const keselarasanMatch = String(keselarasanText).match(/sudah mencakup\s+\d+\s+dari\s+\d+\s+subbagian/i);
    const totalSubCount = Math.max(1, (chData.subs || []).length || item.totalParts || subNames.length || 1);
    const doneSubCount = Math.max(1, subNames.length || item.doneCount || 1);
    const detail = keselarasanMatch
      ? keselarasanMatch[0].toLowerCase()
      : `sudah mencakup ${doneSubCount} dari ${totalSubCount} subbagian`;

    const draftTextLines = [];
    for (const sub of chData.subs || []) {
      draftTextLines.push(`${sub.num} ${sub.name}`);
      if (sub.draftText) draftTextLines.push(sub.draftText);
      for (const pt of sub.fieldPoints || []) {
        draftTextLines.push(`- ${pt.label}: ${pt.value}`);
      }
      if (!sub.isComposed && !sub.draftText && !(sub.fieldPoints || []).length) {
        draftTextLines.push(`[Bagian ${sub.num} ${sub.name}]`);
      }
      draftTextLines.push('');
    }

    const plainText = [
      baseTitle.toUpperCase(),
      `Judul Penelitian: ${ms.cover.title}`,
      ...(sources.length ? [`Sumber: ${sources.join(', ')}`] : []),
      '',
      `BAB ${item.roman}: ${String(item.chapterTitle || '').toUpperCase()}`,
      ...draftTextLines,
      'ANALISA & SARAN ALERIN',
      ...analysis.map(a => `- ${a.label}: ${a.text}`),
    ].join('\n').trim();

    const snapshot = {
      kind: 'mulai-bab',
      layout: '1col',
      researchTitle: ms.cover.title,
      sources,
      chapter: frozenChapter,
      analysis,
      plainText,
      docxPayload: {
        type: 'bab',
        title: baseTitle,
        cover: frozenCover,
        coverLogo: ms.coverLogo || '',
        hideNim: true,
        chapter: frozenChapter,
        analysis,
      },
    };

    return {
      cardKey: item.id,
      category: 'mulai',
      baseTitle,
      focusedSubName,
      detail,
      snapshot,
    };
  }

  /* 3. Kartu dari Periksa Skripsi */
  if (item.kind === 'periksa') {
    const r = (S.reviews || []).find(x => x.id === item.sourceId);
    const ms = buildPeriksaPreviewData(r);
    const scopeShort = item.roman ? `Bab ${item.roman}` : (r?.scope || 'Naskah Skripsi');
    const focusShort = detectPeriksaFocusLabel(r, item);
    const fileSources = (r?.files || []).filter(f => f && f.ok !== false && f.name).map(f => f.name);
    const sources = fileSources.length ? fileSources : ['Catatan pemeriksaan'];
    const isApplyFlow = item.meta?.appliedVia === 'apply' || opts.trigger === 'apply';
    const savedAppliedSuggs = Array.isArray(item.meta?.appliedSuggestionItems) ? item.meta.appliedSuggestionItems : null;
    const savedIgnoredSuggs = Array.isArray(item.meta?.ignoredSuggestionItems) ? item.meta.ignoredSuggestionItems : null;

    const findings = Array.isArray(r?.findings) ? r.findings : [];
    const matchedRevs = (S.revisions || []).filter(
      rv => !item.chapterNum || (rv.part && PARTS[rv.part]?.chapter === item.chapterNum) || (r?.sample && rv.sample),
    );
    const linkedTasks = findings
      .map(f => ({ f, t: f.taskId ? (S.tasks || []).find(x => x.id === f.taskId) : null }))
      .filter(x => x.t);
    const ignoredPairs = linkedTasks.filter(x => x.t.status === 'deferred' || (item.meta?.applied && x.t.status !== 'done'));
    const appliedPairs = linkedTasks.filter(x => x.t.status === 'done');
    const isPartialIgnored =
      !isApplyFlow &&
      ((savedIgnoredSuggs && savedIgnoredSuggs.length > 0) || (ignoredPairs.length > 0 && appliedPairs.length > 0));

    let baseTitle = '';
    let detail = '';
    let leftCol = { title: '', items: [] };
    let rightCol = { title: '', items: [] };

    if (isApplyFlow) {
      baseTitle = item.roman ? `Penerapan Revisi ke Bab ${item.roman}` : 'Penerapan Revisi ke Draf';
      const usedSuggs = savedAppliedSuggs && savedAppliedSuggs.length ? savedAppliedSuggs : item.diffPairs || [];
      leftCol = {
        title: 'Sebelum',
        items: usedSuggs.length
          ? usedSuggs.map((sg, i) => ({
              heading: `${i + 1}. ${sg.subLabel || 'Kondisi Awal'}`,
              text: sg.beforeText || '',
            }))
          : [{ heading: 'Kondisi Awal Draf', text: item.compareBefore || `Draf awal pada ${item.scopeText}.` }],
      };
      rightCol = {
        title: 'Sesudah Diterapkan',
        items: usedSuggs.length
          ? usedSuggs.map((sg, i) => ({
              heading: `${i + 1}. ${sg.subLabel || 'Perbaikan'}`,
              text: sg.afterText || '',
            }))
          : (item.points || []).map((pt, i) => ({ heading: `${i + 1}. ${pt.tag || 'Perbaikan'}`, text: pt.text || '' })),
      };
      const partNames = [...new Set(usedSuggs.map(s => s.subLabel).filter(Boolean))];
      detail = partNames.length
        ? `${usedSuggs.length} perbaikan diterapkan pada ${partNames.slice(0, 3).join(', ')}`
        : `${item.points.length} perbaikan diterapkan pada ${scopeShort}`;
    } else if (isPartialIgnored) {
      baseTitle = `Hasil Perbaikan ${scopeShort}: ${focusShort}`;
      const appList = savedAppliedSuggs || appliedPairs.map(({ f, t }) => ({ subLabel: PARTS[f.part]?.name || t.title, afterText: f.fix || f.why || t.doing || t.reason || '' }));
      const ignList = savedIgnoredSuggs || ignoredPairs.map(({ f, t }) => ({ subLabel: PARTS[f.part]?.name || t.title, afterText: f.why || f.title || t.reason || '' }));
      leftCol = {
        title: 'Saran yang Diterapkan',
        items: appList.map((sg, idx) => ({
          heading: `${idx + 1}. ${sg.subLabel}`,
          text: sg.afterText || '',
        })),
      };
      rightCol = {
        title: 'Saran yang Diabaikan',
        items: ignList.map((sg, idx) => ({
          heading: `${idx + 1}. ${sg.subLabel}`,
          text: sg.beforeText || sg.afterText || '',
        })),
      };
      detail = `${appList.length} saran diterapkan dan ${ignList.length} saran diabaikan pada ${scopeShort}`;
    } else {
      baseTitle = `Hasil Perbaikan ${scopeShort}: ${focusShort}`;
      const leftItems = [];
      const rightItems = [];
      matchedRevs.forEach((rv, i) => {
        const partName = rv.part && PARTS[rv.part] ? PARTS[rv.part].name : rv.topic || 'Arahan Dosen';
        leftItems.push({
          heading: `${leftItems.length + 1}. ${partName}`,
          text: `“${rv.understanding?.maksud || rv.text}”`,
        });
        rightItems.push({
          heading: `${rightItems.length + 1}. ${partName}`,
          text: rv.understanding?.langkah || item.saran || '',
        });
      });
      findings.forEach(f => {
        const partName = f.part && PARTS[f.part] ? PARTS[f.part].name : 'Temuan Alerin';
        leftItems.push({
          heading: `${leftItems.length + 1}. ${partName}`,
          text: `${f.title}${f.why ? `: ${f.why}` : ''}`,
        });
        rightItems.push({
          heading: `${rightItems.length + 1}. ${partName}`,
          text: f.fix || f.why || item.saran || '',
        });
      });
      if (!leftItems.length && ms?.hasilItems?.length) {
        ms.hasilItems.forEach((hp, i) => {
          leftItems.push({
            heading: `${i + 1}. ${hp.title}`,
            text: hp.review?.[0] || '',
          });
          rightItems.push({
            heading: `${i + 1}. ${hp.title}`,
            text: hp.review?.[1] || hp.review?.[0] || item.saran || '',
          });
        });
      }
      if (!leftItems.length) {
        leftItems.push({ heading: `1. ${scopeShort}`, text: item.compareBefore || item.keselarasan });
        rightItems.push({ heading: `1. ${scopeShort}`, text: item.saran || item.compareAfter });
      }
      leftCol = {
        title: matchedRevs.length ? 'Masukan / Arahan Dosen & Temuan' : 'Temuan Pemeriksaan',
        items: leftItems,
      };
      rightCol = {
        title: 'Hasil Perbaikan (Saran Alerin)',
        items: rightItems,
      };
      detail = `${findings.length || leftItems.length} temuan dari ${scopeShort}${fileSources.length ? ` (${fileSources[0]})` : ''}`;
    }

    const draftSectionTitle = isApplyFlow
      ? `Draf Lengkap ${scopeShort} Setelah Revisi`
      : isPartialIgnored
        ? `Draf ${scopeShort} Terakhir`
        : `Draf ${scopeShort}`;
    const draftBlocks = clone(ms?.draftBlocks || []);
    const researchTitle = ms?.cover?.title || r?.title || S.title || 'Penelitian Skripsi';
    const frozenCover = clone(ms?.cover || paCoverData(item));

    const plainTextLines = [
      baseTitle.toUpperCase(),
      `Judul Penelitian: ${researchTitle}`,
      `Sumber: ${sources.join(', ')}`,
      '',
      leftCol.title.toUpperCase(),
      ...leftCol.items.map(it => `${it.heading}\n${it.text}`),
      '',
      rightCol.title.toUpperCase(),
      ...rightCol.items.map(it => `${it.heading}\n${it.text}`),
    ];
    if (draftBlocks.length) {
      plainTextLines.push('', draftSectionTitle.toUpperCase());
      for (const blk of draftBlocks) {
        plainTextLines.push(blk.subTitle || blk.heading || '', ...(blk.paragraphs || []), '');
      }
    }

    const snapshot = {
      kind: isApplyFlow ? 'periksa-revisi' : isPartialIgnored ? 'periksa-ignored' : 'periksa-mandiri',
      layout: '2col',
      researchTitle,
      sources,
      leftCol,
      rightCol,
      draftSection: {
        title: draftSectionTitle,
        blocks: draftBlocks,
      },
      plainText: plainTextLines.join('\n').trim(),
      docxPayload: {
        type: 'periksa',
        title: baseTitle,
        cover: frozenCover,
        coverLogo: ms?.coverLogo || item.meta?.coverLogo || '',
        hideNim: true,
        scopeShort,
        sources,
        leftCol,
        rightCol,
        draftSectionTitle,
        draftBlocks,
      },
    };

    return {
      cardKey: item.id,
      category: 'periksa',
      baseTitle,
      detail,
      snapshot,
    };
  }

  return null;
}

function buildCombinedRiwayatSpec(kind, allItems) {
  const items = Array.isArray(allItems) ? allItems : buildProgresRecapItems();
  const babMap = new Map();
  let coverItem = null;
  for (const item of items) {
    if (item.id === 'mulai-judul') coverItem = item;
    else if (item.isMulaiBab && item.chapterNum) babMap.set(item.chapterNum, item);
  }
  const allChapterNums = CHAPTERS
    .map((_, idx) => idx + 1)
    .filter(chIdx => CHAPTERS[chIdx - 1][2].some(x => partApplies(x[0])));
  const rawProposalNums =
    typeof proposalChapters === 'function'
      ? proposalChapters().filter(chIdx => allChapterNums.includes(chIdx))
      : allChapterNums.slice(0, 3);
  const proposalNums = rawProposalNums.length ? rawProposalNums : allChapterNums.slice(0, 3);

  const isChapterReady = chIdx => {
    const it = babMap.get(chIdx);
    if (!it || !it.isDone) return false;
    const chParts = CHAPTERS[chIdx - 1]?.[2]?.filter(x => partApplies(x[0])) || [];
    if (!chParts.length) return false;
    return typeof it.allSubPartsDone === 'boolean'
      ? it.allSubPartsDone
      : chParts.every(([pid]) => Boolean(S.guide?.saved?.[pid]) || S.tasks?.some(t => t.part === pid && t.status === 'done'));
  };

  const targetNums = kind === 'naskah' ? allChapterNums : proposalNums;
  if (!targetNums.length || !targetNums.every(isChapterReady)) return null;

  const stateObj = {
    kind,
    chapterNums: targetNums,
    includeCover: Boolean(coverItem && coverItem.isDone),
    guidelineLabel: paGuidelineStructureLabel(),
  };
  const ms = buildCombinedManuscriptData(stateObj);
  if (!ms || !ms.chapters?.length) return null;

  const firstRom = ms.chapters[0]?.roman || 'I';
  const lastRom = ms.chapters.at(-1)?.roman || 'III';
  const baseTitle = kind === 'naskah' ? 'Keseluruhan Naskah Skripsi' : `Draf Proposal Skripsi (Bab ${firstRom}–${lastRom})`;
  const detailParts = [
    ...(ms.includeCover ? ['Halaman Sampul'] : []),
    ...ms.chapters.map(c => `Bab ${c.roman}`),
  ];
  const detail =
    detailParts.length > 1
      ? `${detailParts.slice(0, -1).join(', ')}, dan ${detailParts.at(-1)}`
      : detailParts[0] || baseTitle;
  const sources = (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name).filter(Boolean);
  const frozenMs = clone({ ...ms, hideNim: true });

  const snapshot = {
    kind: 'mulai-combined',
    layout: '1col',
    researchTitle: ms.cover.title,
    sources,
    includeCover: Boolean(ms.includeCover),
    cover: clone(ms.cover),
    coverLogo: ms.coverLogo || '',
    hideNim: true,
    guidelineLabel: ms.guidelineLabel,
    chapters: frozenMs.chapters,
    disclaimerText: ms.disclaimerText,
    plainText: paCombinedDraftPlainText(ms),
    docxPayload: {
      type: 'combined',
      title: baseTitle,
      ...frozenMs,
    },
  };

  return {
    cardKey: `combined:${kind}`,
    category: 'mulai',
    baseTitle,
    detail,
    snapshot,
  };
}

function rwBabContentSig(snap) {
  return rwHashSnapshot({
    chapter: snap?.chapter || null,
    analysis: snap?.analysis || [],
  });
}

function rwPickSingleBabSubName(composedSubs, prevSnapshot, guideState) {
  const list = Array.isArray(composedSubs) ? composedSubs.filter(Boolean) : [];
  if (!list.length) return '';
  const prevSubs = Array.isArray(prevSnapshot?.chapter?.subs) ? prevSnapshot.chapter.subs : [];
  if (prevSubs.length) {
    const prevDoneKeys = new Set(
      prevSubs.filter(s => s && (s.isComposed || s.isSaved)).map(s => s.id || s.name).filter(Boolean),
    );
    const added = list.filter(s => !prevDoneKeys.has(s.id || s.name));
    if (added.length) {
      let best = added[added.length - 1];
      let bestTs = '';
      for (const s of added) {
        const ts = String(guideState?.meta?.[s.id]?.paRevisionAt || guideState?.saved?.[s.id] || '');
        if (ts && ts >= bestTs) {
          bestTs = ts;
          best = s;
        }
      }
      return best?.name || '';
    }
  }
  let best = list[list.length - 1];
  let bestTs = '';
  for (const s of list) {
    const ts = String(guideState?.meta?.[s.id]?.paRevisionAt || guideState?.saved?.[s.id] || '');
    if (ts && ts >= bestTs) {
      bestTs = ts;
      best = s;
    }
  }
  return best?.name || '';
}

function upsertRiwayatSnapshotSpec(spec) {
  if (!spec || !spec.cardKey || !spec.snapshot) return false;
  S.history = Array.isArray(S.history) ? S.history : [];
  const draftHash = rwHashSnapshot({ baseTitle: spec.baseTitle, snapshot: spec.snapshot });
  const existing = S.history.filter(h => h && h.cardKey === spec.cardKey);
  if (existing.length) {
    const latest = existing[0];
    if (latest.draftHash === draftHash) return false;
    const nextVer = Math.max(...existing.map(x => Number(x.version || 1))) + 1;
    S.history.unshift({
      id: uid(),
      category: spec.category,
      cardKey: spec.cardKey,
      baseTitle: spec.baseTitle,
      title: spec.baseTitle,
      ...(spec.focusedSubName ? { focusedSubName: spec.focusedSubName } : {}),
      version: nextVer,
      draftHash,
      detail: spec.detail,
      time: new Date().toISOString(),
      snapshot: spec.snapshot,
    });
    return true;
  }
  S.history.unshift({
    id: uid(),
    category: spec.category,
    cardKey: spec.cardKey,
    baseTitle: spec.baseTitle,
    title: spec.baseTitle,
    ...(spec.focusedSubName ? { focusedSubName: spec.focusedSubName } : {}),
    version: 1,
    draftHash,
    detail: spec.detail,
    time: new Date().toISOString(),
    snapshot: spec.snapshot,
  });
  return true;
}

function rwNormalizeBabHistoryEntry(h, prevSnapshot) {
  if (!h) return false;
  let mutated = false;
  const cleanOldTitle = String(h.title || '').replace(/\s*\(Versi\s+\d+\)\s*$/i, '').trim();
  if (cleanOldTitle && cleanOldTitle !== h.title) {
    h.title = cleanOldTitle;
    mutated = true;
  }
  if (h.snapshot?.kind !== 'mulai-bab') return mutated;

  const snap = h.snapshot;
  const ch = snap.chapter;
  if (!ch || !ch.roman || !ch.title) return mutated;
  const subs = Array.isArray(ch.subs) ? ch.subs : [];
  const composedSubs = subs.filter(s => s && (s.isComposed || s.isSaved) && s.name);
  const pickedSub =
    (prevSnapshot ? rwPickSingleBabSubName(composedSubs, prevSnapshot, null) : '') ||
    (h.focusedSubName && composedSubs.some(s => s.name === h.focusedSubName) ? h.focusedSubName : '') ||
    composedSubs[composedSubs.length - 1]?.name ||
    '';

  const expectedBase = pickedSub
    ? `Hasil Penyusunan Bab ${ch.roman}: ${ch.title} (${pickedSub})`
    : `Hasil Penyusunan Bab ${ch.roman}: ${ch.title}`;

  const analysis = Array.isArray(snap.analysis) ? snap.analysis : [];
  const keselarasanText =
    analysis.find(
      a =>
        /Keselarasan/i.test(a?.label || '') ||
        /sudah mencakup\s+\d+\s+dari\s+\d+\s+subbagian/i.test(a?.text || ''),
    )?.text || '';
  const m = String(keselarasanText).match(/sudah mencakup\s+\d+\s+dari\s+\d+\s+subbagian/i);
  const expectedDetail = m
    ? m[0].toLowerCase()
    : `sudah mencakup ${Math.max(1, composedSubs.length || Number(ch.chComposedCount || 1))} dari ${Math.max(1, subs.length || Number(ch.totalParts || composedSubs.length || 1))} subbagian`;

  if (pickedSub && h.focusedSubName !== pickedSub) {
    h.focusedSubName = pickedSub;
    mutated = true;
  }
  if (h.baseTitle !== expectedBase) {
    h.baseTitle = expectedBase;
    mutated = true;
  }
  if (h.title !== expectedBase) {
    h.title = expectedBase;
    mutated = true;
  }
  if (h.detail !== expectedDetail) {
    h.detail = expectedDetail;
    mutated = true;
  }
  if (snap.docxPayload && snap.docxPayload.title !== expectedBase) {
    snap.docxPayload.title = expectedBase;
    mutated = true;
  }
  if (mutated) {
    if (typeof snap.plainText === 'string') {
      const nlIdx = snap.plainText.indexOf('\n');
      const firstLine = nlIdx >= 0 ? snap.plainText.slice(0, nlIdx) : snap.plainText;
      if (/^HASIL PENYUSUNAN BAB\b/i.test(firstLine)) {
        snap.plainText = expectedBase.toUpperCase() + (nlIdx >= 0 ? snap.plainText.slice(nlIdx) : '');
      }
    }
    h.draftHash = rwHashSnapshot({ baseTitle: expectedBase, snapshot: snap });
  }
  return mutated;
}

function syncSelesaiToRiwayat(opts = {}) {
  if (typeof S === 'undefined' || !S) return false;
  let changed = false;
  if (Array.isArray(S.history) && S.history.length) {
    const prevByKey = new Map();
    for (let i = S.history.length - 1; i >= 0; i--) {
      const h = S.history[i];
      if (!h) continue;
      const prevSnap = h.cardKey ? prevByKey.get(h.cardKey) : null;
      if (rwNormalizeBabHistoryEntry(h, prevSnap)) changed = true;
      if (h.cardKey && h.snapshot?.kind === 'mulai-bab') {
        prevByKey.set(h.cardKey, h.snapshot);
      }
    }
  }
  const allItems = Array.isArray(opts.allItems) ? opts.allItems : buildProgresRecapItems();
  const doneItems = allItems.filter(it => it.isDone);

  for (const item of doneItems) {
    const itemOpts = opts.focusCardId === item.id ? { trigger: opts.trigger } : {};
    const spec = buildSelesaiCardRiwayatSpec(item, itemOpts);
    if (spec && upsertRiwayatSnapshotSpec(spec)) changed = true;
  }

  for (const kind of ['proposal', 'naskah']) {
    const cSpec = buildCombinedRiwayatSpec(kind, allItems);
    if (cSpec && upsertRiwayatSnapshotSpec(cSpec)) changed = true;
  }

  if (changed && opts.persistOnAdd && typeof persist === 'function') {
    persist();
  }
  return changed;
}
window.syncSelesaiToRiwayat = syncSelesaiToRiwayat;

async function downloadFrozenSnapshotDocx(entry) {
  const payload = entry?.snapshot?.docxPayload;
  if (!payload) {
    toast('Konten .docx tidak tersedia untuk catatan ini.', 'warn');
    return false;
  }
  const docxLib = await ensureDocxLibrary();
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, PageBreak } = docxLib;
  const cover = payload.cover || paCoverData(null);
  const safeBase = (entry.title || cover.title || 'Hasil_Alerin_Skripsi').slice(0, 42).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `${safeBase}.docx`;
  let children = [];

  if (payload.type === 'cover') {
    children = [
      ...paDocxCoverParagraphs(cover, payload.coverLogo || '', docxLib, { hideNim: true }),
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({ text: 'Outline & Arah Penelitian Awal', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({
        spacing: { after: 180 },
        children: [new TextRun({ text: 'Judul Penelitian: ', font: 'Times New Roman', bold: true }), new TextRun({ text: cover.title, font: 'Times New Roman' })],
      }),
      ...(payload.outlineLines || []).map(
        line => new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: line, font: 'Times New Roman' })] }),
      ),
      new Paragraph({
        spacing: { before: 220, after: 100 },
        children: [new TextRun({ text: 'Analisa & Saran Alerin', font: 'Times New Roman', bold: true })],
      }),
      ...(payload.analysis || []).map(
        a =>
          new Paragraph({
            spacing: { after: 110 },
            children: [
              new TextRun({ text: `• ${a.label}: `, font: 'Times New Roman', bold: true }),
              new TextRun({ text: a.text, font: 'Times New Roman' }),
            ],
          }),
      ),
    ];
  } else if (payload.type === 'bab') {
    const ch = payload.chapter;
    children = [...paDocxCoverParagraphs(cover, payload.coverLogo || '', docxLib, { hideNim: true })];
    if (ch) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 80 },
          children: [new TextRun({ text: `BAB ${ch.roman}`, font: 'Times New Roman', size: 28, bold: true })],
        }),
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 260 },
          children: [new TextRun({ text: String(ch.title || '').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
        }),
      );
      for (const sub of ch.subs || []) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 100 },
            children: [new TextRun({ text: `${sub.num} ${sub.name}`, font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
        if (sub.draftText) {
          for (const line of String(sub.draftText).split(/\r?\n+/).map(l => l.trim()).filter(Boolean)) {
            children.push(
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                indent: { firstLine: 720 },
                spacing: { after: 140, line: 360 },
                children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
              }),
            );
          }
        }
        for (const pt of sub.fieldPoints || []) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: { firstLine: 720 },
              spacing: { after: 120, line: 360 },
              children: [
                new TextRun({ text: `${pt.label}: `, font: 'Times New Roman', size: 24, bold: true }),
                new TextRun({ text: pt.value, font: 'Times New Roman', size: 24 }),
              ],
            }),
          );
        }
      }
      if ((payload.analysis || []).length) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 260, after: 120 },
            children: [new TextRun({ text: `Analisa & Saran Alerin (Bab ${ch.roman})`, font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
        for (const a of payload.analysis) {
          children.push(
            new Paragraph({
              spacing: { after: 110, line: 340 },
              children: [
                new TextRun({ text: `• ${a.label}: `, font: 'Times New Roman', size: 24, bold: true }),
                new TextRun({ text: a.text, font: 'Times New Roman', size: 24 }),
              ],
            }),
          );
        }
      }
    }
  } else if (payload.type === 'combined') {
    children = payload.includeCover ? [...paDocxCoverParagraphs(cover, payload.coverLogo || '', docxLib, { hideNim: true })] : [];
    (payload.chapters || []).forEach((ch, idx) => {
      if (payload.includeCover || idx > 0) children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 80 },
          children: [new TextRun({ text: `BAB ${ch.roman}`, font: 'Times New Roman', size: 28, bold: true })],
        }),
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 260 },
          children: [new TextRun({ text: String(ch.title || '').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
        }),
      );
      for (const sub of ch.subs || []) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 100 },
            children: [new TextRun({ text: `${sub.num} ${sub.name}`, font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
        if (sub.draftText) {
          for (const line of String(sub.draftText).split(/\r?\n+/).map(l => l.trim()).filter(Boolean)) {
            children.push(
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                indent: { firstLine: 720 },
                spacing: { after: 140, line: 360 },
                children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
              }),
            );
          }
        }
        for (const pt of sub.fieldPoints || []) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: { firstLine: 720 },
              spacing: { after: 120, line: 360 },
              children: [
                new TextRun({ text: `${pt.label}: `, font: 'Times New Roman', size: 24, bold: true }),
                new TextRun({ text: pt.value, font: 'Times New Roman', size: 24 }),
              ],
            }),
          );
        }
      }
    });
    if (payload.disclaimerText) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 180 },
          children: [new TextRun({ text: 'DISCLAIMER UTAMA ALERIN', font: 'Times New Roman', size: 26, bold: true })],
        }),
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 160, line: 360 },
          children: [new TextRun({ text: payload.disclaimerText, font: 'Times New Roman', size: 24 })],
        }),
      );
    }
  } else if (payload.type === 'periksa') {
    children = [...paDocxCoverParagraphs(cover, payload.coverLogo || '', docxLib, { hideNim: true })];
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 200 },
        children: [new TextRun({ text: String(payload.title || 'HASIL PERBAIKAN').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
      }),
    );
    for (const col of [payload.leftCol, payload.rightCol]) {
      if (!col) continue;
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
          children: [new TextRun({ text: col.title, font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      for (const it of col.items || []) {
        children.push(
          new Paragraph({
            spacing: { after: 110, line: 340 },
            children: [
              ...(it.heading ? [new TextRun({ text: `${it.heading}\n`, font: 'Times New Roman', size: 24, bold: true })] : []),
              new TextRun({ text: it.text || '', font: 'Times New Roman', size: 24 }),
            ],
          }),
        );
      }
    }
    if ((payload.draftBlocks || []).length) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 200 },
          children: [new TextRun({ text: String(payload.draftSectionTitle || 'DRAF SKRIPSI').toUpperCase(), font: 'Times New Roman', size: 26, bold: true })],
        }),
      );
      for (const blk of payload.draftBlocks) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 160, after: 90 },
            children: [new TextRun({ text: blk.subTitle || blk.heading || '', font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
        for (const para of blk.paragraphs || []) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: { firstLine: 720 },
              spacing: { after: 140, line: 360 },
              children: [new TextRun({ text: para, font: 'Times New Roman', size: 24 })],
            }),
          );
        }
      }
    }
  }

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: entry.title || 'Riwayat Alerin Skripsi',
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
window.downloadFrozenSnapshotDocx = downloadFrozenSnapshotDocx;
