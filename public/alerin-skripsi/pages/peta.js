'use strict';
/* Peta Skripsi: sebelas tahap dalam accordion. Tiap tahap memuat catatan, pekerjaan, bukti, dan jadwal. */
let petaOpen = null,
  petaOpenFor;
function stageData(i, cur, st) {
  const ts = S.tasks.filter(t => +t.phase === i),
    done = ts.filter(t => t.status === 'done'),
    open = ts.filter(t => t.status !== 'done'),
    log = (S.stageLog || []).filter(x => x.stage === i),
    agendas = (S.agendas || []).filter(a => a.phase === i).sort((a, b) => a.date.localeCompare(b.date)),
    ev = ts.filter(t => t.evidence || S.files.some(f => f.context === 'task-' + t.id));
  const pos = cur === null ? 'next' : i < cur ? 'past' : i === cur ? 'now' : 'next';
  const complete = !!(st && st.confirmed) && !open.length && (done.length > 0 || log.length > 0);
  return { ts, done, open, log, agendas, ev, pos, complete };
}
/* Satu baris ringkas yang tampil saat tahap tertutup. */
function stageSummary(d) {
  const today = isoToday(),
    next = d.agendas.find(a => a.date >= today && !a.log);
  const bits = [];
  if (d.ts.length) bits.push(`${d.done.length}/${d.ts.length} pekerjaan selesai`);
  else if (d.log.length) bits.push(`${d.log[0].text} · ${d.log[0].by}`);
  if (d.pos === 'past' && d.open.length) bits.push('masih ada yang terbuka');
  if (!bits.length)
    bits.push(
      d.pos === 'past'
        ? 'Sebelum posisimu · belum ada catatan'
        : d.pos === 'now'
          ? 'Belum ada pekerjaan di tahap ini'
          : next
            ? 'Dijadwalkan ' + dateLong(next.date)
            : 'Belum dimulai',
    );
  else if (next) bits.push('jadwal ' + dateLong(next.date));
  return bits.join(' · ');
}
function getStageBuktiFile(i, d) {
  // 1. Berkas yang terlampir pada tugas di tahap ini
  const stageFiles = (S.files || []).filter(f =>
    d.ts.some(t => f.context === 'task-' + t.id || (t.part && f.context === 'task-' + t.part) || (t.id && f.context.includes(t.id)))
  );
  if (stageFiles.length) {
    const sorted = stageFiles.slice().sort((a, b) => (b.time || '').localeCompare(a.time || ''));
    return sorted[0].name;
  }

  // 2. Jika tahap ini sedang aktif/berjalan atau memiliki pekerjaan selesai, ambil berkas progres terakhir dari pengguna
  if (d.pos === 'now' || d.open.length || d.done.length) {
    const progressFiles = (S.files || []).filter(
      f => f.context && (f.context.startsWith('task-') || f.context === 'periksa')
    );
    if (progressFiles.length) {
      const sorted = progressFiles.slice().sort((a, b) => (b.time || '').localeCompare(a.time || ''));
      return sorted[0].name;
    }
  }

  // 3. Fallback nama berkas contoh pada mode simulasi/sampel
  if (S.sample || S.draftSample) {
    if (i === 1) {
      return 'Draft_Proposal_Skripsi_Bab1-3.docx';
    }
    if (i === 6) {
      return 'Lampiran_Uji_Reliabilitas_SPSS.pdf';
    }
    if (d.pos === 'past') {
      const pastFiles = {
        0: 'Catatan_Ide_dan_Topik_Skripsi.pdf',
        1: 'Draft_Proposal_Skripsi_Bab1-3.docx',
      };
      if (pastFiles[i]) return pastFiles[i];
    }
  }

  return null;
}

function stagePanel(i, d, tg, badgeClass, badgeText) {
  const p = ALERIN.phases[i];

  // PEKERJAAN
  let kerjaItems = '';
  if (d.ts.length) {
    kerjaItems = d.ts
      .map(t => {
        const isDone = t.status === 'done';
        const isActive = t.status === 'active' || t.status === 'ready' || (!isDone && d.pos === 'now');
        const badgeText = isDone ? 'Selesai' : isActive ? 'Sedang aktif' : 'Belum dimulai';
        const badgeCls = isDone ? 'done' : isActive ? 'active' : 'default';
        const dotCls = isDone ? 'done' : isActive ? 'active' : '';
        const displayTitle = t.title.replace('Tindak lanjut arahan:', 'Tindak lanjuti arahan:');

        return `
          <div class="peta-subcard-kerja">
            <div class="peta-subcard-left">
              <div class="peta-subcard-dot ${dotCls}"></div>
              <span class="peta-task-title">
                ${e(displayTitle)}
              </span>
            </div>
            <div class="peta-subcard-badge ${badgeCls}">${e(badgeText)}</div>
          </div>
        `;
      })
      .join('');
  } else {
    kerjaItems = `
      <div class="peta-subcard-kerja">
        <div class="peta-subcard-left">
          <div class="peta-subcard-dot"></div>
          <span class="peta-subcard-empty-text">Belum ada pekerjaan di tahap ini.</span>
        </div>
      </div>
    `;
  }

  const kerjaSection = `
    <div class="peta-section-block">
      <div class="peta-section-eyebrow">PEKERJAAN</div>
      <div class="peta-subcard-list">
        ${kerjaItems}
      </div>
    </div>
  `;

  // BUKTI
  const buktiDesc = `Biasanya berupa: ${e(p[2].replace(/\.$/, '').toLowerCase())}.`;
  const buktiFile = getStageBuktiFile(i, d);
  const buktiStatus = buktiFile
    ? `<div class="peta-subcard-item"><div class="peta-subcard-dot done"></div><span class="peta-bukti-filename">${e(buktiFile)}</span></div>`
    : `<div class="peta-subcard-item"><div class="peta-subcard-dot"></div><span>Belum ada bukti tersimpan di tahap ini.</span></div>`;

  const buktiSection = `
    <div class="peta-section-block">
      <div class="peta-section-eyebrow">BUKTI</div>
      <div class="peta-subcard-panel">
        <div class="peta-subcard-desc">${buktiDesc}</div>
        ${buktiStatus}
      </div>
    </div>
  `;

  // JADWAL
  let jadwalItems = '';
  if (d.agendas.length) {
    jadwalItems = d.agendas
      .map(
        a => `
        <div class="peta-subcard-item">
          <div class="peta-subcard-dot ${a.log ? 'done' : ''}"></div>
          <span class="peta-jadwal-title">${e(a.title)}</span>
          <span class="peta-jadwal-meta">${e(formatDateAndOptionalTime(a.date, a.time))}</span>
        </div>
      `,
      )
      .join('');
  } else {
    jadwalItems = `
      <div class="peta-subcard-item">
        <div class="peta-subcard-dot"></div>
        <span>Belum ada jadwal untuk tahap ini.</span>
      </div>
    `;
  }

  const jadwalSection = `
    <div class="peta-section-block">
      <div class="peta-section-eyebrow">JADWAL</div>
      <div class="peta-subcard-panel">
        ${jadwalItems}
      </div>
    </div>
  `;

  // CATATAN TAHAP
  let catatanSection = '';
  if (d.log.length) {
    catatanSection = `
      <div class="peta-section-block">
        <div class="peta-section-eyebrow">CATATAN TAHAP</div>
        <div class="peta-subcard-panel">
          ${d.log
            .map(
              l => `
            <div class="peta-subcard-item">
              <div class="peta-subcard-dot done"></div>
              <div class="peta-log-content">
                <strong>${e(l.text)}</strong>
                <span class="peta-log-meta">${e(l.by)} • ${dateLong(l.date)}</span>
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  const actionsHtml = d.pos === 'now' || d.open.length
    ? `<div class="peta-stage-actions"><button type="button" class="btn btn-primary small" data-action="progress-tab:aktif">Lihat Pekerjaan Tahap Ini</button></div>`
    : '';

  return `
    <div class="peta-panel-content">
      ${badgeClass && badgeText ? `<div class="peta-panel-badge-wrap"><div class="peta-status-badge ${badgeClass}">${e(badgeText)}</div></div>` : ''}
      ${catatanSection}
      ${kerjaSection}
      ${buktiSection}
      ${jadwalSection}
      ${actionsHtml}
    </div>
  `;
}
function isPetaMapActive() {
  const c = S.konteks || {};
  const hasPedoman =
    (S.files || []).some(f => f.context === 'pedoman') ||
    Boolean(S.pedoman?.savedAt || S.pedoman?.fileId);
  const hasTitleJalurA =
    Boolean(S.titleChosenAt || S.activeResearch?.title) ||
    Boolean(S.title && !S.sample && c.entryMode !== 'sudah');
  const hasSavedMulaiSubbab =
    Object.keys(S.guide?.saved || {}).length > 0 ||
    (S.tasks || []).some(t => t.source === 'mulai');
  const hasPeriksaToProgres =
    Boolean(S.periksaSentToProgres) ||
    (S.tasks || []).some(t => t.source === 'periksa' || t.source === 'revisi');
  return hasPedoman || hasTitleJalurA || hasSavedMulaiSubbab || hasPeriksaToProgres;
}
function petaChapterState(chDef, idx, tg) {
  const chNum = idx + 1;
  const rom = chDef[0];
  const title = chDef[1];
  const allParts = chDef[2]
    .map(x => x[0])
    .filter(
      id =>
        (typeof partApplies === 'function' ? partApplies(id) : true) &&
        (chNum !== 1 ||
          id !== 'boundaries' ||
          S.guide?.part === 'boundaries' ||
          Boolean(S.guide?.saved?.boundaries) ||
          (S.tasks || []).some(t => t.part === 'boundaries')),
    );

  const openTaskIds = new Set(
    (S.tasks || [])
      .filter(t => t.status !== 'done' && t.part)
      .map(t => t.part),
  );
  const doneTaskIds = new Set(
    (S.tasks || [])
      .filter(t => t.status === 'done' && t.part)
      .map(t => t.part),
  );

  const doneIds = allParts.filter(
    id => doneTaskIds.has(id) || (Boolean(S.guide?.saved?.[id]) && !openTaskIds.has(id)),
  );
  const remainingIds = allParts.filter(id => !doneIds.includes(id));

  const chOpenTasks = (S.tasks || []).filter(
    t => t.status !== 'done' && t.part && (allParts.includes(t.part) || PARTS[t.part]?.chapter === chNum),
  );

  const curGuidePart = S.guide?.part;
  const curGuideCh = curGuidePart && PARTS[curGuidePart] ? PARTS[curGuidePart].chapter : 0;
  const initCh = Number(S.guide?.initialChapter || 0);
  const isCompletedBySkip = initCh >= 3 && chNum <= initCh - 1 && !chOpenTasks.length;
  const isComplete =
    isCompletedBySkip ||
    (allParts.length > 0 && doneIds.length === allParts.length && chOpenTasks.length === 0);

  const hasPeriksaOnCh = (S.reviews || []).some(
    r => +r.chapter === chNum && (S.periksaSentToProgres || (S.tasks || []).some(t => t.source === 'periksa')),
  );
  const isCurrent =
    !isComplete &&
    (chOpenTasks.length > 0 ||
      doneIds.length > 0 ||
      (S.guide?.view === 'guide' && curGuideCh === chNum) ||
      Number(S.konteks?.chapter || 0) === chNum ||
      hasPeriksaOnCh);

  const statusText = isComplete ? 'Selesai' : isCurrent ? 'Sedang dikerjakan' : 'Belum dimulai';
  const statusKind = isComplete ? 'done' : isCurrent ? 'active' : 'idle';

  const activePartId =
    chOpenTasks[0]?.part ||
    (curGuideCh === chNum && remainingIds.includes(curGuidePart) ? curGuidePart : remainingIds[0]) ||
    allParts[0];
  const activePartName = PARTS[activePartId]?.name || title;
  const workingText = isComplete
    ? `Bab ${rom} · Semua subbab telah selesai`
    : chOpenTasks[0]?.title
      ? chOpenTasks[0].title
      : `Bab ${rom} · ${activePartName}`;

  const doneNames = doneIds.map(id => PARTS[id]?.name || id);
  const remainingNames = remainingIds.map(id => PARTS[id]?.name || id);
  const doneSummary = doneIds.length
    ? `${doneNames.join(', ')} (${doneIds.length}/${allParts.length} subbab)`
    : `Belum ada subbab selesai (0/${allParts.length} subbab)`;
  const needSummary = remainingIds.length
    ? remainingNames.join(', ')
    : 'Semua subbab sudah lengkap';

  const upcomingTargets = typeof targetsUpcoming === 'function' ? targetsUpcoming(8) : [];
  const chTarget =
    upcomingTargets.find(t => {
      const low = String(t.text || '').toLowerCase();
      return (
        low.includes(`bab ${rom.toLowerCase()}`) ||
        low.includes(`bab ${chNum}`) ||
        (t.phase && chNum <= 3 && t.phase === 1)
      );
    }) || tg;
  const targetText = chTarget?.text
    ? `${chTarget.text} (${chTarget.date})`
    : 'Belum ada target terdekat';

  return {
    chNum,
    rom,
    title,
    cardTitle: `Bab ${rom} · ${title}`,
    isComplete,
    isCurrent,
    statusText,
    statusKind,
    workingText,
    doneSummary,
    needSummary,
    targetText,
  };
}
function petaTopicTitleState(tg) {
  const chosenTitle = String(
    S.activeResearch?.title || (!S.sample ? S.title : '') || S.konteks?.title || '',
  ).trim();
  const topicText = String(!S.draftSample && S.draft?.topic ? S.draft.topic : '').trim();
  const phenomText = String(
    !S.draftSample && (S.draft?.phenomenon || S.draft?.fenomena)
      ? S.draft.phenomenon || S.draft.fenomena
      : '',
  ).trim();
  const locText = String(!S.draftSample && S.draft?.location ? S.draft.location : '').trim();

  const hasChosenTitle = Boolean(chosenTitle || S.titleChosenAt);
  const hasDraftTopicWork = Boolean(
    topicText || phenomText || locText || S.guide?.view === 'idea' || S.konteks?.entryMode === 'belum',
  );

  const isComplete = hasChosenTitle;
  const isCurrent = !isComplete && hasDraftTopicWork;
  const statusText = isComplete ? 'Selesai' : isCurrent ? 'Sedang dikerjakan' : 'Belum dimulai';
  const statusKind = isComplete ? 'done' : isCurrent ? 'active' : 'idle';

  const workingText = isComplete
    ? chosenTitle || 'Judul penelitian telah ditetapkan'
    : topicText
      ? `Menyusun topik: ${topicText}`
      : 'Penentuan topik, fenomena, dan rumusan judul penelitian';

  const doneItems = [];
  if (topicText) doneItems.push('Topik');
  if (phenomText) doneItems.push('Fenomena');
  if (chosenTitle || S.titleChosenAt) doneItems.push('Judul penelitian');

  const doneSummary = isComplete
    ? chosenTitle
      ? `Judul dipilih: “${chosenTitle}”`
      : 'Judul penelitian sudah ditetapkan'
    : doneItems.length
      ? `${doneItems.join(', ')} (${doneItems.length}/3 tahap)`
      : 'Belum ada topik atau judul yang ditetapkan';

  const missingItems = [];
  if (!topicText && !isComplete) missingItems.push('Topik penelitian');
  if (!phenomText && !isComplete) missingItems.push('Fenomena / masalah');
  if (!isComplete) missingItems.push('Penetapan judul penelitian');

  const needSummary = isComplete
    ? 'Judul siap digunakan sebagai acuan penyusunan Bab I–V'
    : missingItems.join(', ');

  const upcomingTargets = typeof targetsUpcoming === 'function' ? targetsUpcoming(8) : [];
  const titleTarget =
    upcomingTargets.find(t => {
      const low = String(t.text || '').toLowerCase();
      return low.includes('judul') || low.includes('topik') || t.phase === 0;
    }) || tg;
  const targetText = titleTarget?.text
    ? `${titleTarget.text} (${titleTarget.date})`
    : 'Belum ada target terdekat';

  return {
    chNum: 0,
    rom: '0',
    title: 'Topik atau Judul Penelitian',
    cardTitle: 'Topik atau Judul Penelitian',
    isComplete,
    isCurrent,
    statusText,
    statusKind,
    workingText,
    doneSummary,
    needSummary,
    targetText,
  };
}
function petaPage() {
  const st = stageInfo(),
    cur = st.idx,
    tg = targetNow(),
    mapActive = isPetaMapActive();

  let rows = '';
  if (mapActive) {
    const states = [
      petaTopicTitleState(tg),
      ...CHAPTERS.map((ch, idx) => petaChapterState(ch, idx, tg)),
    ];
    if (petaOpen === null || petaOpenFor !== 'active-bab') {
      const curIdx = states.findIndex(s => s.isCurrent);
      const firstIncIdx = states.findIndex(s => !s.isComplete);
      const defaultIdx = curIdx >= 0 ? curIdx : firstIncIdx >= 0 ? firstIncIdx : 0;
      petaOpen = new Set([defaultIdx]);
      petaOpenFor = 'active-bab';
    }
    rows = states
      .map((item, idx) => {
        const open = petaOpen.has(idx);
        const cardCls = [
          'peta-bab-card',
          item.statusKind === 'done' ? 'is-done' : item.statusKind === 'active' ? 'is-active' : '',
          open ? 'is-open' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const pillCls =
          item.statusKind === 'done'
            ? 'peta-status-done'
            : item.statusKind === 'active'
              ? 'peta-status-active'
              : 'peta-status-default';

        return `
          <div id="linked-phase-${idx}" class="${cardCls}">
            <button type="button" class="peta-bab-trigger" id="map-head-${idx}" data-action="peta-toggle:${idx}" aria-expanded="${open}" aria-controls="map-panel-${idx}">
              <div class="peta-bab-left">
                <div class="peta-bab-num">${item.chNum}</div>
                <h3 class="peta-bab-title">${e(item.cardTitle)}</h3>
              </div>
              <div class="peta-bab-right">
                <span class="peta-status-badge ${pillCls}">${e(item.statusText)}</span>
                <span class="peta-chevron-box" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </div>
            </button>
            <div class="peta-bab-panel" id="map-panel-${idx}" role="region" aria-labelledby="map-head-${idx}" ${open ? '' : 'hidden'}>
              <div class="peta-bab-detail-rows">
                <div class="peta-bab-detail-row"><strong>Hal yang Dikerjakan:</strong> <span>${e(item.workingText)}</span></div>
                <div class="peta-bab-detail-row"><strong>Sudah Dikerjakan:</strong> <span>${e(item.doneSummary)}</span></div>
                <div class="peta-bab-detail-row"><strong>Perlu dilengkapi:</strong> <span>${e(item.needSummary)}</span></div>
              </div>
              <div class="peta-bab-target-row">
                <strong>Target terdekat:</strong> <span>${e(item.targetText)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  } else {
    rows = ALERIN.phases
      .map((p, i) => {
        const no = String(i + 1);
        return `
          <div id="linked-phase-${i}" class="peta-stage-card peta-stage-static">
            <div class="peta-stage-row">
              <div class="peta-number-circle">${no}</div>
              <h3 class="peta-stage-title">${e(p[0])}</h3>
            </div>
          </div>
        `;
      })
      .join('');
  }

  const headerHtml = `
    <div class="peta-page-header">
      <h1 class="peta-title">Timeline Skripsi</h1>
      <p class="peta-subtitle">Lihat sudah sampai mana skripsimu, bagian yang<br class="peta-mb-br"> masih perlu dikerjakan, dan kapan target berikutnya.</p>
    </div>
  `;

  const formatDaysLabel = dLeft => {
    if (dLeft === null || dLeft === undefined) return '';
    if (dLeft === 0) return 'hari ini';
    if (dLeft > 0) return `${dLeft} hari lagi`;
    return `lewat ${Math.abs(dLeft)} hari`;
  };

  const readCalendarPetaTargets = () => {
    const out = [];
    try {
      const raw = localStorage.getItem('alerin_calendar_events');
      const map = raw ? JSON.parse(raw) : {};
      if (map && typeof map === 'object') {
        const todayStr = isoToday();
        for (const [dateKey, arr] of Object.entries(map)) {
          if (!Array.isArray(arr) || dateKey < todayStr) continue;
          arr.forEach((ev, idx) => {
            if (ev && ev.showInPeta === true && !ev.done) {
              out.push({
                date: dateKey,
                time: ev.time || '',
                text: String(ev.label || '').trim(),
                done: false,
                calKey: dateKey,
                calIndex: idx,
              });
            }
          });
        }
      }
    } catch {}
    return out.sort((a, b) => a.date.localeCompare(b.date) || String(a.time || '').localeCompare(String(b.time || '')));
  };

  const resolveSmartSuggestCopy = () => {
    if (S.settings?.dismissedTargetSmartSuggest) return '';
    let rawTarget = '';
    try {
      if (typeof readMainRegistrationProfile === 'function') {
        rawTarget = String(readMainRegistrationProfile()?.target || '').trim();
      } else {
        const parsed = JSON.parse(localStorage.getItem('alerin-registration-profile') || '{}');
        rawTarget = String(parsed?.target || '').trim();
      }
    } catch {}
    if (!rawTarget) {
      rawTarget = String(S.profile?.targetPersonalization || S.profile?.personalisasi?.target || '').trim();
    }
    if (!rawTarget) return '';
    if (/^bulan\s*ini$/i.test(rawTarget)) {
      return 'Tambahkan target 1 bulan dari sekarang, sesuaikan dengan <strong>tahap skripsimu.</strong>';
    }
    if (/1\s*[–\-]\s*3\s*bulan/i.test(rawTarget)) {
      return 'Karena targetmu 3 bulan mendatang, kamu bisa mencicil untuk menambahkan target kecil 2 minggu ini.';
    }
    if (/lebih\s*dari\s*3\s*bulan/i.test(rawTarget)) {
      return 'Waktumu memang masih lama, tapi jangan disepelein, tambah target yang bisa dicicil mulai dari sekarang.';
    }
    if (/belum\s*yakin/i.test(rawTarget)) {
      return 'Kamu bisa mulai isi target dengan bimbingan/konsultasi ke dosen terlebih dahulu, coba targetkan di minggu ini.';
    }
    return '';
  };

  const smartSuggestHtml = (() => {
    const msg = resolveSmartSuggestCopy();
    if (!msg) return '';
    const bulbSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>';
    const closeSvg =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    return `
      <div class="pt-smart-suggest" role="region" aria-label="Rekomendasi target berdasarkan personalisasi">
        <span class="pt-smart-suggest-ico" aria-hidden="true">${bulbSvg}</span>
        <p class="pt-smart-suggest-text">${msg}</p>
        <button type="button" class="pt-smart-suggest-close" data-action="pt-dismiss-smart-suggest" aria-label="Hapus rekomendasi" title="Jangan tampilkan lagi">${closeSvg}</button>
      </div>
    `;
  })();

  const calPetaTargets = readCalendarPetaTargets();
  const customTargets = (typeof ensureTargetsList === 'function' ? ensureTargetsList() : []).filter(t => !t.done);
  const upcomingAgendas = (S.agendas || [])
    .filter(a => a.date >= isoToday() && !a.log && !a.done && !a.sample && a.kind !== 'alerin')
    .sort((a, b) => a.date.localeCompare(b.date));

  const renderTargetRow = ({ text, dateText, dLeft, done = false, isAgenda = false, toggleAction = '', actionsHtml = '' }) => {
    const dLabel = formatDaysLabel(dLeft);
    const pct = done ? 100 : dLeft <= 0 ? 100 : Math.max(18, Math.min(100, Math.round(100 - Math.min(dLeft, 60) * 1.35)));
    const calIco =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
    const checkSvg =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    const leftIconHtml = done ? checkSvg : I('target');
    const checkBtnHtml = toggleAction
      ? `<button type="button" class="pt-row-icon-btn is-check${done ? ' is-checked' : ''}" data-action="${e(toggleAction)}" aria-label="${done ? `Batalkan status selesai ${e(text)}` : `Tandai selesai ${e(text)}`}" aria-pressed="${done}" title="${done ? 'Batalkan selesai' : 'Tandai target selesai'}">${checkSvg}</button>`
      : '';
    return `
      <div class="pt-target-item${isAgenda ? ' is-agenda' : ''}${done ? ' is-completed' : ''}">
        <div class="pt-target-row-top">
          <div class="pt-target-row-main">
            <span class="pt-target-ico${done ? ' is-done' : ''}" aria-hidden="true">${leftIconHtml}</span>
            <div class="pt-target-copy">
              <div class="pt-target-line">
                <span class="pt-summary-text${done ? ' is-done' : ''}">${e(text)}</span>
              </div>
              <div class="pt-target-pills">
                <span class="pt-target-date-pill${done ? ' is-done' : ''}">${calIco}<span>${e(dateText)}</span></span>
                ${
                  done
                    ? `<span class="pt-target-days-pill is-done">${checkSvg}<span>Selesai</span></span>`
                    : dLabel
                      ? `<span class="pt-target-days-pill">${e(dLabel)}</span>`
                      : ''
                }
              </div>
            </div>
          </div>
          ${checkBtnHtml || actionsHtml ? `<div class="pt-target-row-actions">${checkBtnHtml}${actionsHtml}</div>` : ''}
        </div>
        <div class="pt-bar-track" aria-hidden="true">
          <div class="pt-bar-fill${done ? ' is-done' : ''}" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  };

  let doneCount = 0;
  const targetItemsHtml = [];
  for (const calItem of calPetaTargets) {
    if (calItem.done) doneCount++;
    targetItemsHtml.push(
      renderTargetRow({
        text: calItem.text,
        dateText: formatDateAndOptionalTime(calItem.date, calItem.time),
        dLeft: daysLeft(calItem.date),
        done: calItem.done,
        toggleAction: `peta-cal-toggle-done:${calItem.calKey}|${calItem.calIndex}`,
        actionsHtml: `
          <button type="button" class="pt-row-icon-btn" data-action="peta-cal-edit:${e(calItem.calKey)}|${calItem.calIndex}" aria-label="Ubah target ${e(calItem.text)}" title="Ubah target">${I('edit')}</button>
          <button type="button" class="pt-row-icon-btn is-del" data-action="peta-cal-del-confirm:${e(calItem.calKey)}|${calItem.calIndex}" aria-label="Hapus target ${e(calItem.text)}" title="Hapus target">${I('trash')}</button>
        `,
      }),
    );
  }

  for (const tItem of customTargets) {
    if (tItem.done) doneCount++;
    targetItemsHtml.push(
      renderTargetRow({
        text: tItem.text,
        dateText: dateLong(tItem.date),
        dLeft: daysLeft(tItem.date),
        done: Boolean(tItem.done),
        toggleAction: `target-toggle-done:${tItem.id}`,
        actionsHtml: `
          <button type="button" class="pt-row-icon-btn" data-action="target-edit:${e(tItem.id)}" aria-label="Ubah target ${e(tItem.text)}" title="Ubah target">${I('edit')}</button>
          <button type="button" class="pt-row-icon-btn is-del" data-action="target-del-confirm:${e(tItem.id)}" aria-label="Hapus target ${e(tItem.text)}" title="Hapus target">${I('trash')}</button>
        `,
      }),
    );
  }

  for (const ag of upcomingAgendas) {
    if (ag.done) doneCount++;
    targetItemsHtml.push(
      renderTargetRow({
        text: ag.title,
        dateText: formatDateAndOptionalTime(ag.date, ag.time),
        dLeft: daysLeft(ag.date),
        done: Boolean(ag.done),
        isAgenda: true,
        toggleAction: ag.id ? `peta-agenda-toggle-done:${ag.id}` : '',
      }),
    );
  }

  const hasAnyTarget = targetItemsHtml.length > 0;
  const totalCount = targetItemsHtml.length;
  const openCount = totalCount - doneCount;
  const statusLabel = hasAnyTarget
    ? openCount === 0
      ? 'Semua Selesai'
      : totalCount > 1
        ? `${totalCount} Target Terjadwal`
        : 'Terjadwal'
    : 'Belum terjadwal';
  const footerNote = hasAnyTarget ? 'Diatur lewat Alerin Kalender.' : '';

  const listBodyHtml = hasAnyTarget
    ? `<div class="pt-targets-list">${targetItemsHtml.join('')}</div>`
    : `<div class="pt-empty-state" role="status">
        <div class="pt-empty-ico" aria-hidden="true">${I('target')}</div>
        <div class="pt-empty-copy">
          <p class="pt-empty-title">Belum ada target terdekat</p>
          <p class="pt-empty-sub">Isi sendiri target bimbingan, revisi, atau jadwal skripsimu lewat tombol <strong>Tambah Target</strong>.</p>
        </div>
      </div>`;

  const targetsHtml = `
    <section id="peta-targets-section" class="peta-unified-target-card ${hasAnyTarget ? '' : 'is-empty-card'}">
      <div class="pt-head">
        <div class="pt-title-group">
          <h3 class="pt-title">Target Terdekat</h3>
          <span class="pt-pill ${hasAnyTarget ? 'is-active' : 'is-empty'}">${e(statusLabel)}</span>
        </div>
        <div class="pt-actions">
          <button type="button" class="pt-btn-primary" data-action="open-alerin-kalender">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Tambah Target</span>
          </button>
        </div>
      </div>

      ${smartSuggestHtml}

      ${listBodyHtml}

      ${footerNote ? `<p class="pt-hint">${e(footerNote)}</p>` : ''}
    </section>
  `;

  const introNoticeHtml = !mapActive
    ? `
      <section class="peta-intro-notice" aria-label="Informasi Awal Timeline Skripsi">
        <div class="peta-intro-main">
          <span class="peta-intro-ico" aria-hidden="true">${I('info')}</span>
          <p class="peta-intro-text">Alur di bawah adalah tahapan skripsi secara umum. Setelah kamu upload <strong>Pedoman Skripsi</strong>, atau menggunakan fitur <strong>Mulai Skripsi</strong>, maka timeline akan aktif dan menyesuaikan format bab dalam penyusunan skripsimu.</p>
        </div>
        <button type="button" class="peta-intro-cta" data-action="nav:mulai">
          <span>Mulai Skripsi</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </section>
    `
    : '';

  const mainCardHtml = mapActive
    ? `
      <div class="peta-bab-list">
        ${rows}
      </div>
    `
    : `
      <section class="peta-main-card peta-main-static">
        <div class="peta-stages-list">
          ${rows}
        </div>
      </section>
    `;

  return `
    <div class="peta-layout-container">
      ${headerHtml}
      ${targetsHtml}
      ${introNoticeHtml}
      ${mainCardHtml}
    </div>
  `;
}

let ptPendingDoneTarget = null;

function ptCommitCompletedTarget() {
  const target = ptPendingDoneTarget;
  ptPendingDoneTarget = null;
  if (!target) return;
  const nowIso = new Date().toISOString();
  if (target.kind === 'cal') {
    try {
      const raw = localStorage.getItem('alerin_calendar_events');
      const map = raw ? JSON.parse(raw) : {};
      const list = Array.isArray(map?.[target.calKey]) ? map[target.calKey] : [];
      if (list[target.calIndex]) {
        const nextList = list.map((ev, i) =>
          i === target.calIndex ? { ...ev, done: true, showInPeta: false, doneAt: nowIso } : ev,
        );
        localStorage.setItem('alerin_calendar_events', JSON.stringify({ ...(map || {}), [target.calKey]: nextList }));
        try {
          window.parent?.dispatchEvent?.(new Event('alerin_calendar_change'));
        } catch {}
      }
    } catch {}
  } else if (target.kind === 'custom') {
    const list = typeof ensureTargetsList === 'function' ? ensureTargetsList() : [];
    const item = list.find(x => x.id === target.id);
    if (item) {
      item.done = true;
      item.doneAt = nowIso;
    }
    if (S.target && (S.target.id === target.id || S.target.text === target.title)) {
      S.target = {};
    }
  } else if (target.kind === 'agenda') {
    const ag = (S.agendas || []).find(a => a && a.id === target.id);
    if (ag) {
      ag.done = true;
      ag.doneAt = nowIso;
    }
  }
  if (typeof persist === 'function') persist();
  if (typeof render === 'function') render();
}

if (typeof window !== 'undefined') {
  window.onPetaTargetModalClosed = () => {
    if (ptPendingDoneTarget) {
      ptCommitCompletedTarget();
    }
  };
}

function ptOpenTargetDoneModal(targetInfo) {
  if (!targetInfo) return;
  ptPendingDoneTarget = targetInfo;
  const checkSvg =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const targetIcoSvg =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>';
  const calIcoSvg =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  const titleHtml = `<span class="pt-done-head-label">Target Selesai</span>`;
  const body = `
    <div class="cfg-m-body pt-done-modal-body">
      <div class="pt-done-hero">
        <div class="pt-done-hero-ring" aria-hidden="true">
          <div class="pt-done-hero-ico">${checkSvg}</div>
        </div>
        <h3 class="pt-done-hero-title">Target berhasil diselesaikan</h3>
        <p class="pt-done-hero-desc">Selamat, targetmu sudah tercapai sebelum tanggal yang dijadwalkan. Tambah target berikutnya saat kamu siap.</p>
      </div>
      <div class="pt-done-summary-card">
        <div class="pt-done-summary-ico" aria-hidden="true">${targetIcoSvg}</div>
        <div class="pt-done-summary-main">
          <div class="pt-done-summary-top">
            <div class="pt-done-summary-title">${e(targetInfo.title || 'Target Skripsi')}</div>
            <span class="pt-done-summary-badge">Selesai</span>
          </div>
          ${targetInfo.dateText ? `<div class="pt-done-summary-date">${calIcoSvg}<span>${e(targetInfo.dateText)}</span></div>` : ''}
        </div>
      </div>
    </div>
  `;
  const foot = `
    <button type="button" class="cfg-m-btn cfg-m-btn-primary pt-done-ok-btn" data-action="close-modal">Mengerti</button>
  `;
  modal(titleHtml, body, foot, 'cfg-confirm-modal pt-done-modal');
}

Object.assign(ACTIONS, {
  'open-alerin-kalender': () => {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'openAlerinCalendar', source: 'peta' }, '*');
      return;
    }
    if (typeof calendarModal === 'function') calendarModal();
  },
  'peta-cal-edit': arg => {
    const [dateKey, idxStr] = String(arg || '').split('|');
    const index = Number(idxStr);
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'openAlerinCalendar',
          source: 'peta',
          editTarget: { dateKey, index: Number.isFinite(index) ? index : 0 },
        },
        '*',
      );
      return;
    }
    if (typeof calendarModal === 'function') calendarModal();
  },
  'peta-cal-del-confirm': arg => {
    const [dateKey, idxStr] = String(arg || '').split('|');
    const idx = Number(idxStr);
    try {
      const raw = localStorage.getItem('alerin_calendar_events');
      const map = raw ? JSON.parse(raw) : {};
      const item = Array.isArray(map?.[dateKey]) ? map[dateKey][idx] : null;
      if (!item) return;
      const titleHtml = `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span><span class="cfg-m-title-text">Hapus Target?</span></span>`;
      const body = `<div class="cfg-m-body">
        <p class="cfg-m-lead">Target ini akan dihapus dari daftar Target Terdekat dan Alerin Kalender kamu dan tidak dapat dikembalikan.</p>
        <div class="cfg-m-summary">
          <span class="cfg-m-summary-kicker">Target Terjadwal</span>
          <div class="cfg-m-summary-title">${e(item.label || '')}</div>
          <div class="cfg-m-summary-meta">${e(formatDateAndOptionalTime(dateKey, item.time || ''))}</div>
        </div>
      </div>`;
      const foot = `<button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
        <button type="button" class="cfg-m-btn cfg-m-btn-danger" data-action="peta-cal-del:${e(dateKey)}|${idx}">Hapus Target</button>`;
      modal(titleHtml, body, foot, 'cfg-confirm-modal');
    } catch {}
  },
  'pt-dismiss-smart-suggest': () => {
    S.settings = S.settings || {};
    S.settings.dismissedTargetSmartSuggest = true;
    persist();
    render();
  },
  'peta-cal-toggle-done': arg => {
    const [dateKey, idxStr] = String(arg || '').split('|');
    const idx = Number(idxStr);
    try {
      const raw = localStorage.getItem('alerin_calendar_events');
      const map = raw ? JSON.parse(raw) : {};
      const list = Array.isArray(map?.[dateKey]) ? map[dateKey] : [];
      const cur = list[idx];
      if (!cur) return;
      ptOpenTargetDoneModal({
        kind: 'cal',
        calKey: dateKey,
        calIndex: idx,
        title: String(cur.label || '').trim(),
        dateText: formatDateAndOptionalTime(dateKey, cur.time || ''),
      });
    } catch {}
  },
  'target-toggle-done': arg => {
    const list = typeof ensureTargetsList === 'function' ? ensureTargetsList() : [];
    const targetItem = list.find(x => x.id === arg);
    if (!targetItem) return;
    ptOpenTargetDoneModal({
      kind: 'custom',
      id: targetItem.id,
      title: String(targetItem.text || '').trim(),
      dateText: dateLong(targetItem.date),
    });
  },
  'peta-agenda-toggle-done': arg => {
    const ag = (S.agendas || []).find(a => a && a.id === arg);
    if (!ag) return;
    ptOpenTargetDoneModal({
      kind: 'agenda',
      id: ag.id,
      title: String(ag.title || '').trim(),
      dateText: formatDateAndOptionalTime(ag.date, ag.time || ''),
    });
  },
  'peta-cal-del': arg => {
    const [dateKey, idxStr] = String(arg || '').split('|');
    const idx = Number(idxStr);
    try {
      const raw = localStorage.getItem('alerin_calendar_events');
      const map = raw ? JSON.parse(raw) : {};
      const list = Array.isArray(map?.[dateKey]) ? map[dateKey] : [];
      const removed = list[idx];
      const nextList = list.filter((_, i) => i !== idx);
      const nextMap = { ...(map || {}), [dateKey]: nextList };
      if (!nextList.length) delete nextMap[dateKey];
      localStorage.setItem('alerin_calendar_events', JSON.stringify(nextMap));
      if (removed?.label) record('Target dihapus', removed.label);
      persist();
    } catch {}
    closeModal(true);
    render();
    toast('Target dihapus dari Timeline Skripsi dan Alerin Kalender.');
  },
  'peta-toggle': arg => {
    const i = +arg;
    if (!petaOpen) petaOpen = new Set();
    if (petaOpen.has(i)) petaOpen.delete(i);
    else petaOpen.add(i);
    const open = petaOpen.has(i);
    $('#map-head-' + i)?.setAttribute('aria-expanded', String(open));
    $('#map-panel-' + i)?.toggleAttribute('hidden', !open);
    $('#linked-phase-' + i)?.classList.toggle('is-open', open);
    $('#linked-phase-' + i)?.classList.toggle('selected', open);
  },
  'peta-all': () => {
    petaOpen = petaOpen.size === ALERIN.phases.length ? new Set() : new Set(ALERIN.phases.map((_, i) => i));
    render();
  },
  'peta-target-focus': () => {
    closeModal(true);
    go('peta');
    requestAnimationFrame(() => {
      const el = $('#peta-targets-section') || document.querySelector('.peta-targets-grid');
      if (el) {
        el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        el.classList.remove('is-target-highlight');
        void el.offsetWidth;
        el.classList.add('is-target-highlight');
        setTimeout(() => el.classList.remove('is-target-highlight'), 1600);
      }
    });
  },
  'peta-focus': arg => {
    const i = +arg;
    if (petaOpen === null) {
      petaOpenFor = stageInfo().idx;
      petaOpen = new Set();
    }
    petaOpen.add(i);
    closeModal(true);
    go('peta');
    requestAnimationFrame(() => $('#linked-phase-' + i)?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  },
});
