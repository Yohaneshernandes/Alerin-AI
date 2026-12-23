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
      <h1 class="peta-title">Peta Skripsi</h1>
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
            if (ev && ev.showInPeta === true) {
              out.push({
                date: dateKey,
                time: ev.time || '',
                text: String(ev.label || '').trim(),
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

  const calPetaTargets = readCalendarPetaTargets();
  const customTargets = typeof ensureTargetsList === 'function' ? ensureTargetsList() : [];
  const upcomingAgendas = (S.agendas || [])
    .filter(a => a.date >= isoToday() && !a.log && !a.done && !a.sample && a.kind !== 'alerin')
    .sort((a, b) => a.date.localeCompare(b.date));

  const targetItemsHtml = [];
  for (const calItem of calPetaTargets) {
    const dLeft = daysLeft(calItem.date);
    const dText = formatDaysLabel(dLeft);
    const pct = dLeft <= 0 ? 100 : Math.max(18, Math.min(100, Math.round(100 - Math.min(dLeft, 60) * 1.35)));
    targetItemsHtml.push(`
      <div class="pt-target-item">
        <div class="pt-target-row-top">
          <div class="pt-target-row-main">
            <span class="pt-target-dot is-user" aria-hidden="true"></span>
            <div class="pt-target-copy">
              <div class="pt-target-line">
                <span class="pt-summary-text">${e(calItem.text)}</span>
                <span class="pt-target-sep" aria-hidden="true">·</span>
                <span class="pt-target-date">${e(formatDateAndOptionalTime(calItem.date, calItem.time))}</span>
                ${dText ? `<span class="pt-summary-days">(${e(dText)})</span>` : ''}
              </div>
            </div>
          </div>
          <div class="pt-target-row-actions">
            <button type="button" class="pt-row-icon-btn" data-action="open-alerin-kalender" aria-label="Kelola target ${e(calItem.text)} di Alerin Kalender" title="Ubah di Alerin Kalender">${I('edit')}</button>
            <button type="button" class="pt-row-icon-btn is-del" data-action="peta-cal-del-confirm:${e(calItem.calKey)}|${calItem.calIndex}" aria-label="Hapus target ${e(calItem.text)}" title="Hapus target">${I('trash')}</button>
          </div>
        </div>
        <div class="pt-bar-track" aria-hidden="true">
          <div class="pt-bar-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `);
  }

  for (const tItem of customTargets) {
    const dLeft = daysLeft(tItem.date);
    const dText = formatDaysLabel(dLeft);
    const pct = dLeft <= 0 ? 100 : Math.max(18, Math.min(100, Math.round(100 - Math.min(dLeft, 60) * 1.35)));
    targetItemsHtml.push(`
      <div class="pt-target-item">
        <div class="pt-target-row-top">
          <div class="pt-target-row-main">
            <span class="pt-target-dot is-user" aria-hidden="true"></span>
            <div class="pt-target-copy">
              <div class="pt-target-line">
                <span class="pt-summary-text">${e(tItem.text)}</span>
                <span class="pt-target-sep" aria-hidden="true">·</span>
                <span class="pt-target-date">${e(dateLong(tItem.date))}</span>
                ${dText ? `<span class="pt-summary-days">(${e(dText)})</span>` : ''}
              </div>
            </div>
          </div>
          <div class="pt-target-row-actions">
            <button type="button" class="pt-row-icon-btn" data-action="target-edit:${e(tItem.id)}" aria-label="Ubah target ${e(tItem.text)}" title="Ubah target">${I('edit')}</button>
            <button type="button" class="pt-row-icon-btn is-del" data-action="target-del-confirm:${e(tItem.id)}" aria-label="Hapus target ${e(tItem.text)}" title="Hapus target">${I('trash')}</button>
          </div>
        </div>
        <div class="pt-bar-track" aria-hidden="true">
          <div class="pt-bar-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `);
  }

  for (const ag of upcomingAgendas) {
    const dLeft = daysLeft(ag.date);
    const dText = formatDaysLabel(dLeft);
    const pct = dLeft <= 0 ? 100 : Math.max(18, Math.min(100, Math.round(100 - Math.min(dLeft, 60) * 1.35)));
    targetItemsHtml.push(`
      <div class="pt-target-item is-agenda">
        <div class="pt-target-row-top">
          <div class="pt-target-row-main">
            <span class="pt-target-dot is-agenda" aria-hidden="true"></span>
            <div class="pt-target-copy">
              <div class="pt-target-line">
                <span class="pt-summary-text">${e(ag.title)}</span>
                <span class="pt-target-sep" aria-hidden="true">·</span>
                <span class="pt-target-date">${e(formatDateAndOptionalTime(ag.date, ag.time))}</span>
                ${dText ? `<span class="pt-summary-days">(${e(dText)})</span>` : ''}
              </div>
            </div>
          </div>
        </div>
        <div class="pt-bar-track" aria-hidden="true">
          <div class="pt-bar-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `);
  }

  const hasAnyTarget = targetItemsHtml.length > 0;
  const totalCount = targetItemsHtml.length;
  const statusLabel = hasAnyTarget
    ? totalCount > 1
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

      ${listBodyHtml}

      ${footerNote ? `<p class="pt-hint">${e(footerNote)}</p>` : ''}
    </section>
  `;

  const introNoticeHtml = !mapActive
    ? `
      <section class="peta-intro-notice" aria-label="Informasi Awal Peta Skripsi">
        <div class="peta-intro-main">
          <span class="peta-intro-ico" aria-hidden="true">${I('info')}</span>
          <p class="peta-intro-text">Alur di bawah adalah tahapan skripsi secara umum. Setelah kamu upload <strong>Pedoman Kampus</strong>, atau menggunakan fitur <strong>Mulai Skripsi</strong>, maka peta akan aktif dan menyesuaikan format bab dalam penyusunan skripsimu.</p>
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

Object.assign(ACTIONS, {
  'open-alerin-kalender': () => {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'openAlerinCalendar', source: 'peta' }, '*');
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
    toast('Target dihapus dari Peta Skripsi dan Alerin Kalender.');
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
