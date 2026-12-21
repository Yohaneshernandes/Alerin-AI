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
          <span class="peta-jadwal-meta">${dateLong(a.date)}${a.time ? ' • ' + e(a.time) + ' WIB' : ''}</span>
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
function petaPage() {
  const st = stageInfo(),
    cur = st.idx,
    tg = targetNow();
  if (petaOpen === null || petaOpenFor !== cur) {
    petaOpen = new Set(cur === null ? [0, 1] : [0, Math.max(0, cur)]);
    petaOpenFor = cur;
  }
  const rows = ALERIN.phases
    .map((p, i) => {
      const d = stageData(i, cur, st),
        open = petaOpen.has(i),
        no = String(i + 1).padStart(2, '0');
      const isComplete = d.complete;
      const isCurrent = cur === i || d.open.length > 0;
      const badgeText = isComplete
        ? 'Selesai'
        : isCurrent
          ? d.open.length
            ? 'Sedang dikerjakan'
            : 'Sedang aktif'
          : d.pos === 'past' && st.confirmed
            ? 'Sebelum posisimu'
            : 'Belum dimulai';
      const badgeClass = isComplete
        ? 'peta-status-done'
        : isCurrent
          ? 'peta-status-active'
          : 'peta-status-default';

      const pct = isComplete ? 100 : d.ts.length ? Math.round((d.done.length / d.ts.length) * 100) : 0;
      const cardCls = [
        'peta-stage-card',
        isComplete ? 'done' : isCurrent ? 'active' : '',
        open ? 'selected' : '',
      ]
        .filter(Boolean)
        .join(' ');

      return `
        <div id="linked-phase-${i}" class="${cardCls}">
          <button type="button" class="peta-stage-trigger" id="map-head-${i}" data-action="peta-toggle:${i}" aria-expanded="${open}" aria-controls="map-panel-${i}">
            <div class="peta-number-circle">${isComplete ? I('check') : no}</div>
            <div class="peta-stage-text">
              <h3 class="peta-stage-title">${e(p[0])}</h3>
              <p class="peta-stage-subtitle">${e(p[1])}</p>
            </div>
            <div class="peta-status-badge ${badgeClass}">${e(badgeText)}</div>
            <div class="peta-chevron-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </button>
          <div class="peta-meter-track" role="progressbar" aria-label="Penyelesaian ${e(p[0])}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="peta-meter-fill" style="width:${pct}%"></div>
          </div>
          <div class="peta-stage-panel" id="map-panel-${i}" role="region" aria-labelledby="map-head-${i}" ${open ? '' : 'hidden'}>
            ${stagePanel(i, d, tg, badgeClass, badgeText)}
          </div>
        </div>
      `;
    })
    .join('');

  const allOpen = petaOpen.size === ALERIN.phases.length;
  const dl = S.konteks?.deadline || S.profile.deadline;
  const left = dl ? daysLeft(dl) : null;
  const dlProgressPct =
    left !== null ? Math.max(15, Math.min(100, Math.round(((180 - Math.max(0, left)) / 180) * 100))) : 37;

  const headerHtml = `
    <div class="peta-page-header">
      <h1 class="peta-title">Peta Skripsi</h1>
      <p class="peta-subtitle">Pilih tahap untuk melihat rincian dan pekerjaan yang terhubung. Status dihitung dari Progres Aktif.</p>
    </div>
  `;

  const dlSet = Boolean(dl);
  const tgSet = Boolean(tg);
  const tgLeft = tgSet ? daysLeft(tg.date) : null;
  const tgDaysText =
    tgLeft !== null
      ? tgLeft >= 0
        ? tgLeft === 0
          ? 'hari ini'
          : tgLeft + ' hari lagi'
        : 'lewat ' + Math.abs(tgLeft) + ' hari'
      : '';
  const tgProgressPct =
    tgLeft !== null
      ? tgLeft <= 0
        ? 100
        : Math.max(18, Math.min(100, Math.round(100 - Math.min(tgLeft, 30) * 2.5)))
      : 0;
  const dlDaysText =
    left !== null
      ? left >= 0
        ? left === 0
          ? 'hari ini'
          : left + ' hari lagi'
        : 'lewat ' + Math.abs(left) + ' hari'
      : '';

  const hasAnyTarget = tgSet || dlSet;
  const statusLabel = hasAnyTarget ? 'Terjadwal' : 'Belum terjadwal';
  const summaryTitle = tgSet
    ? `${e(tg.text)} · ${dateLong(tg.date)}${tg.time ? ' · ' + e(tg.time) + ' WIB' : ''}`
    : dlSet
      ? `Target Penyelesaian Skripsi · ${dateLong(dl)}`
      : 'Belum ada target';
  const summaryDays = tgSet ? tgDaysText : dlSet ? dlDaysText : '';
  const barPct = tgSet ? tgProgressPct : dlSet ? dlProgressPct : 0;
  const footerNote = tgSet
    ? 'Diatur lewat Kalender Alerin.'
    : dlSet
      ? 'Diatur lewat Konteks di Mulai Skripsi · Tambah target lewat Kalender Alerin.'
      : 'Tambahkan target bimbingan atau jadwal melalui Tambah Target atau Kalender Alerin.';

  const targetsHtml = `
    <section id="peta-targets-section" class="peta-unified-target-card">
      <div class="pt-head">
        <div class="pt-title-group">
          <h3 class="pt-title">Target Terdekat</h3>
          <span class="pt-pill ${hasAnyTarget ? 'is-active' : 'is-empty'}">${e(statusLabel)}</span>
        </div>
        <div class="pt-actions">
          <button type="button" class="pt-btn-primary" data-action="${!tgSet ? 'target-suggest' : tg.source === 'agenda' ? 'cal-edit:' + tg.id : 'target'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Tambah Target</span>
          </button>
          <button type="button" class="pt-btn-secondary" data-action="nav:kalender">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>Kalender Alerin</span>
          </button>
        </div>
      </div>

      <div class="pt-summary-line">
        <span class="pt-summary-text">${summaryTitle}</span>${summaryDays ? ` <span class="pt-summary-days">(${e(summaryDays)})</span>` : ''}
      </div>

      <div class="pt-bar-track" aria-hidden="true">
        <div class="pt-bar-fill" style="width: ${barPct}%"></div>
      </div>

      <p class="pt-hint">${e(footerNote)}</p>
    </section>
  `;

  const mainCardHtml = `
    <section class="peta-main-card">
      <div class="peta-main-header">
        <p class="peta-main-desc">Pekerjaan yang selesai memperbarui tahap ini. Antrean, bukti, serta arahan dosen tetap dapat ditinjau; persetujuan akademik dicatat terpisah.</p>
        <button type="button" class="btn-peta-all" data-action="peta-all">${allOpen ? 'Tutup semua' : 'Buka semua'}</button>
      </div>
      <div class="peta-stages-list">
        ${rows}
      </div>
    </section>
  `;

  return `
    <div class="peta-layout-container">
      ${headerHtml}
      ${targetsHtml}
      ${mainCardHtml}
    </div>
  `;
}

Object.assign(ACTIONS, {
  'peta-toggle': arg => {
    const i = +arg;
    if (petaOpen.has(i)) petaOpen.delete(i);
    else petaOpen.add(i);
    const open = petaOpen.has(i);
    $('#map-head-' + i)?.setAttribute('aria-expanded', String(open));
    $('#map-panel-' + i)?.toggleAttribute('hidden', !open);
    $('#linked-phase-' + i)?.classList.toggle('selected', open);
    const all = $('[data-action="peta-all"]');
    if (all) all.textContent = petaOpen.size === ALERIN.phases.length ? 'Tutup semua' : 'Buka semua';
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
