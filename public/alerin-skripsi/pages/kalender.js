'use strict';
/* Kalender Alerin: agenda (tambah, ubah, hapus), catatan bimbingan, target terdekat, dan saran timeline. */
let calYear, calMonth, calSel;
/* Agenda bertanggal lewat yang menunggu jawaban "simpan sebagai catatan?". Tidak ikut disimpan. */
let pendingAgenda = null;
/* Asal formulir agenda. 'beranda': dibuka dari kartu Target terdekat di Beranda, jadi setelah disimpan kembali ke Beranda
   tanpa membuka kalender kedua (Revisi 18 November). */
let agendaFrom = '';
const AGENDA_COLORS = {
  user: ['#f0a92a', '#fff8ec'],
  alerin: ['#347cea', '#f0f6ff'],
  target: ['#d9534f', '#fdf1f1'],
  deadline: ['#2f9e72', '#eef8f3'],
};
function calGoto(date) {
  calSel = date;
  calYear = +date.slice(0, 4);
  calMonth = +date.slice(5, 7) - 1;
}
function calendarEvents() {
  const map = {};
  const add = (date, ev) => {
    if (!date) return;
    (map[date] ??= []).push(ev);
  };
  for (const a of S.agendas) add(a.date, { ...a });
  if (S.target.date)
    add(S.target.date, {
      id: 'target',
      title: 'Target terdekat: ' + S.target.text,
      time: '',
      kind: 'target',
      fixed: true,
    });
  if (S.profile.deadline)
    add(S.profile.deadline, {
      id: 'deadline',
      title: 'Target selesai skripsi',
      time: '',
      kind: 'deadline',
      fixed: true,
    });
  return map;
}
function timelineSuggestions() {
  const start = isoToday(),
    end = S.profile.deadline || addDaysIso(110),
    span = Math.max(7, daysLeft(end));
  const from = Math.min(S.phase, 10),
    phases = ALERIN.phases.slice(from);
  return phases.map((p, i) => ({
    phase: from + i,
    title: 'Saran Alerin: ' + p[0],
    date: addDaysIso(Math.max(1, Math.round(((i + 1) * span) / phases.length)), start),
  }));
}
/* Keterangan kecil di bawah judul agenda. */
function agendaMeta(a) {
  const bits = [];
  if (a.time) bits.push(I('clock') + e(a.time) + ' WIB');
  if (a.kind === 'alerin') bits.push('Disarankan Alerin');
  if (a.kind === 'target') bits.push('Target terdekat');
  if (a.kind === 'deadline') bits.push('Dari Konteks Skripsi');
  if (a.phase !== undefined && a.phase !== null && a.phase !== '' && a.kind !== 'alerin')
    bits.push('Tahap ' + e(stageName(+a.phase)));
  if (!bits.length) bits.push('Agenda');
  return bits.join(' · ');
}
function agendaRow(a) {
  const past = a.date < isoToday();
  const state = a.log ? badge('Sudah lewat · catatan bimbingan', 'amber') : past && !a.fixed ? badge('Sudah lewat', 'amber') : '';
  const actions = a.fixed
    ? a.kind === 'target'
      ? B('Ubah target', 'target', 'text small', 'edit')
      : B('Ubah', 'guide-view:konteks', 'text small', 'edit')
    : `<button class="icon-btn" data-action="cal-edit:${a.id}" aria-label="Ubah agenda ${e(a.title)}" title="Ubah">${I('edit')}</button><button class="icon-btn" data-action="cal-del:${a.id}" aria-label="Hapus agenda ${e(a.title)}" title="Hapus">${I('trash')}</button>`;
  return `<div class="agenda-item ${past && !a.fixed ? 'past' : ''}" style="background:${AGENDA_COLORS[a.kind][1]}"><span class="bar" style="background:${AGENDA_COLORS[a.kind][0]}"></span><div><strong>${e(a.title)}</strong><small>${agendaMeta(a)}</small>${state}${a.note ? `<p class="agenda-note">${e(a.note)}</p>` : ''}</div><span class="agenda-actions">${actions}</span></div>`;
}
function calendarModal() {
  const today = isoToday();
  calSel ??= today;
  if (calYear === undefined) calGoto(calSel);
  const events = calendarEvents(),
    startDow = new Date(Date.UTC(calYear, calMonth, 1)).getUTCDay(),
    days = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
  const monthName = new Date(Date.UTC(calYear, calMonth, 15)).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push('<span></span>');
  for (let d = 1; d <= days; d++) {
    const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      ev = events[iso] || [];
    cells.push(
      `<button class="cal-day ${iso === today ? 'today' : ''} ${iso === calSel ? 'selected' : ''}" data-action="cal-day:${iso}" aria-label="${dateLong(iso)}${ev.length ? ', ' + ev.length + ' agenda' : ''}">${d}${
        ev.length
          ? `<span class="cal-dots">${ev
              .slice(0, 3)
              .map(x => `<i style="background:${iso === calSel ? '#fff' : AGENDA_COLORS[x.kind][0]}"></i>`)
              .join('')}</span>`
          : ''
      }</button>`,
    );
  }
  const list = events[calSel] || [];
  const selLabel = new Date(calSel + 'T12:00:00').toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  const tg = targetNow();
  const sugg = timelineSuggestions();
  modal(
    'Kalender Alerin',
    `<div class="cal-top"><div class="cal-title"><span class="cal-badge">${I('calendar')}</span><div><h3>${e(monthName.charAt(0).toUpperCase() + monthName.slice(1))}</h3><p>Kalender Akademik Alerin</p></div></div><div class="cal-nav"><button class="icon-btn" data-action="cal-prev" aria-label="Bulan sebelumnya">${I('chevronLeft')}</button><button class="btn text small" data-action="cal-today">Hari ini</button><button class="icon-btn" data-action="cal-next" aria-label="Bulan berikutnya">${I('chevronRight')}</button></div></div><div class="cal-grid">${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(x => `<span class="cal-dow">${x}</span>`).join('')}${cells.join('')}</div><p class="cal-next small" id="cal-target">${tg ? `${I('target')}<span>Target terdekat: <strong>${e(tg.text)}</strong> · ${dateLong(tg.date)}</span>` : `${I('target')}<span>Belum ada target terdekat.</span>`}</p><div class="cal-agenda"><div class="between"><h4>${e(selLabel)}</h4>${B('Tambah agenda', 'cal-add', 'text small', 'plus')}</div>${list.length ? list.map(agendaRow).join('') : '<p class="small muted mt">Belum ada agenda pada tanggal ini.</p>'}</div><details class="cal-suggest"><summary>Saran timeline Alerin · berdasarkan target selesai ${dateLong(S.profile.deadline)}</summary><p class="small">Alerin membagi tahap yang tersisa hingga target selesai skripsimu. Kamu memilih sendiri saran yang dimasukkan ke kalender; target dapat diubah kapan saja.</p>${sugg
      .map((s, i) => {
        const added = S.agendas.some(a => a.kind === 'alerin' && a.phase === s.phase);
        return `<div class="suggest-row"><span>${e(s.title.replace('Saran Alerin: ', ''))}</span><small>${dateLong(s.date)}</small>${added ? badge('Di kalender', 'green') : B('Tambahkan', 'cal-suggest:' + i, 'text small', 'plus')}</div>`;
      })
      .join(
        '',
      )}<div class="actions mt">${B('Tambahkan semua saran', 'cal-suggest-all', 'soft small', 'plus')}${B('Ubah target selesai', 'guide-view:konteks', 'text small', 'edit')}</div></details><div class="cal-google"><div class="flex"><span class="g-badge">G</span><div><strong>Google Kalender</strong><small>Sinkronkan deadline otomatis</small></div></div>${B('Integrasi Google Kalender', 'cal-google', 'google', 'external')}</div>`,
    '',
    true,
  );
  $('#overlay-root .modal')?.classList.add('calendar-modal');
}
/* Form agenda. Dipakai untuk menambah dan mengubah. */
function agendaModal(date, a = null, phase) {
  const st = stageInfo().idx;
  const ph = a ? a.phase : phase !== undefined ? phase : st !== null && st >= 0 ? st : '';
  const tahap = `<option value="">Tidak dikaitkan</option>${ALERIN.phases.map((p, i) => `<option value="${i}" ${String(ph) === String(i) ? 'selected' : ''}>${e(stageName(i))}</option>`).join('')}`;
  const tanggal = a ? a.date : date && date >= isoToday() ? date : isoToday();
  const judul = a ? a.title.replace(/^Catatan bimbingan · /, '') : '';
  modal(
    a ? 'Ubah agenda' : 'Tambah agenda',
    `<div class="field"><label for="agenda-title">Judul agenda <span class="required-label">Wajib</span></label><input id="agenda-title" type="text" maxlength="120" placeholder="Contoh: Bimbingan Bab I" value="${e(judul)}"></div><div class="field-grid"><div class="field"><label for="agenda-date">Tanggal <span class="required-label">Wajib</span></label><input id="agenda-date" type="date" max="${DATE_MAX}" value="${e(tanggal)}"></div><div class="field"><label for="agenda-time">Jam <span class="ml-opt-pill">Opsional</span></label><input id="agenda-time" type="time" value="${e((a?.time || '').replace('.', ':'))}"></div></div><div class="field"><label for="agenda-phase">Tahap terkait <span class="ml-opt-pill">Opsional</span></label><select id="agenda-phase">${tahap}</select><p class="small muted">Agenda yang dikaitkan tampil di tahap itu pada Peta Skripsi.</p></div><div class="field"><label for="agenda-note">Catatan <span class="ml-opt-pill">Opsional</span></label><textarea id="agenda-note" rows="2" maxlength="300" placeholder="Hal yang perlu disiapkan.">${e(a?.note || '')}</textarea></div><label class="check"><input type="checkbox" id="agenda-remind" ${!a || a.remind !== false ? 'checked' : ''}><span>Ingatkan aku lewat Alerin Chat</span></label>`,
    (agendaFrom === 'beranda' ? B('Batal', 'close-modal') : B('Kembali', 'calendar')) +
      B(a ? 'Simpan perubahan' : 'Simpan agenda', a ? 'cal-save:' + a.id : 'cal-save', 'primary'),
  );
}
function readAgenda(editId) {
  const old = editId ? S.agendas.find(x => x.id === editId) : null;
  const ph = $('#agenda-phase').value;
  const a = {
    ...(old || { kind: 'user' }),
    id: old ? old.id : uid(),
    title: capitalize($('#agenda-title').value),
    date: $('#agenda-date').value,
    time: ($('#agenda-time').value || '').replace(':', '.'),
    note: $('#agenda-note').value.trim(),
    remind: $('#agenda-remind').checked,
    phase: ph === '' ? undefined : +ph,
  };
  delete a.log;
  return a;
}
function saveAgenda(editId) {
  clearErrors();
  let ok = checkRequired('agenda-title', { asal: false });
  if (ok && isAsalShort($('#agenda-title').value))
    ok = fieldError('agenda-title', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
  if (!checkDate('agenda-date', { required: true, future: false })) ok = false;
  if (!ok) return focusFirstError();
  const a = readAgenda(editId);
  if (a.date < isoToday()) {
    pendingAgenda = a;
    modal(
      'Tanggal ini sudah lewat',
      `<p>Tanggal ini sudah lewat. Simpan sebagai catatan bimbingan?</p><p class="small muted">Catatan bimbingan ditandai “Sudah lewat”, tidak dipakai sebagai target, dan tidak memunculkan pengingat.</p>`,
      B('Ubah tanggal', 'cal-add-again', 'text') + B('Simpan sebagai catatan', 'cal-log-save', 'primary'),
    );
    return;
  }
  commitAgenda(a);
}
/* Simpan agenda baru atau perubahan, lalu tampilkan target terdekat yang baru. */
function commitAgenda(a, asLog = false) {
  const before = targetNow();
  const old = S.agendas.find(x => x.id === a.id);
  if (asLog) a.log = true;
  if (old) {
    for (const k of Object.keys(old)) delete old[k];
    Object.assign(old, a);
  } else S.agendas.push(a);
  record(
    old ? 'Agenda diubah' : asLog ? 'Catatan bimbingan disimpan' : 'Agenda ditambahkan',
    a.title + ' · ' + dateLong(a.date),
  );
  pendingAgenda = null;
  persist();
  calGoto(a.date);
  const fromHome = agendaFrom === 'beranda';
  agendaFrom = '';
  if (fromHome) closeModal(true);
  render();
  if (!fromHome) calendarModal();
  toast(
    (asLog ? 'Disimpan sebagai catatan bimbingan.' : old ? 'Agenda diperbarui.' : 'Agenda tersimpan di Kalender Alerin.') +
      targetChangeNote(before),
  );
}
function targetChangeNote(before) {
  const now = targetNow();
  const key = x => (x ? x.date + '|' + x.text : '');
  if (key(before) === key(now)) return '';
  return now ? ` Target terdekat sekarang: ${now.text} (${dateLong(now.date)}).` : ' Belum ada target terdekat.';
}
let editingTargetId = '';
function targetModal(pre = {}) {
  const list = ensureTargetsList();
  const matched = pre.editId ? list.find(x => x.id === pre.editId) : null;
  const tg = matched || (pre.fresh ? {} : (S.target || {}));
  editingTargetId = matched ? matched.id : pre.fresh ? '' : (S.target?.id || '');
  /* Target kecil bisa ditautkan ke pekerjaan aktif (Revisi 18 November, pilihan "Tidak sempat" di Beranda). */
  const act = activeTasks(),
    linkId = pre.taskId ?? tg.taskId ?? '',
    link =
      (pre.link || tg.taskId) && act.length
        ? selectField('target-task', 'Tautkan ke pekerjaan aktif', [['', 'Tidak ditautkan'], ...act.map(t => [t.id, t.title])], linkId, '', true)
        : '';
  const headingText = pre.title || (matched ? 'Ubah Target' : 'Target Terdekat');
  const placeholderText = pre.placeholder || 'Selesaikan draf Bab I';
  const initialText = pre.fresh ? '' : (pre.text ?? tg.text ?? '');
  const initialDate = pre.fresh ? '' : (pre.date ?? (tg.date >= isoToday() ? tg.date : ''));
  const headingHtml = `<span class="tg-modal-title-wrap"><span class="tg-modal-title-ico" aria-hidden="true">${I('target')}</span><span class="tg-modal-title-copy"><span class="tg-modal-title-text">${e(headingText)}</span><span class="tg-modal-title-sub">Pasang target berikutnya agar progres <br class="tg-mb-br">tetap terpantau.</span></span></span>`;
  const bodyHtml = `
    <div class="tg-form">
      <div class="field tg-field">
        <div class="tg-label-row">
          <label for="target-text">Yang ingin dicapai<span class="required-star">*</span></label>
        </div>
        <textarea id="target-text" rows="3" maxlength="200" spellcheck="false" placeholder="Contoh: ${e(placeholderText)}">${e(initialText)}</textarea>
      </div>
      <div class="field tg-field">
        <div class="tg-label-row">
          <label for="target-date">Tanggal target<span class="required-star">*</span></label>
        </div>
        <input id="target-date" type="date" min="${isoToday()}" max="${DATE_MAX}" value="${e(initialDate)}">
      </div>
      ${link}
    </div>
  `;
  const footerHtml = `
    <div class="tg-footer-actions">
      <div class="tg-footer-right">
        <button type="button" class="btn tg-btn-cancel" data-action="close-modal">Batal</button>
        <button type="button" class="btn tg-btn-save" data-action="save-target">Simpan</button>
      </div>
    </div>
  `;
  modal(headingHtml, bodyHtml, footerHtml, 'target-modal');
}
function saveTarget() {
  clearErrors();
  let ok = checkRequired('target-text');
  if (!checkFutureDate('target-date', { required: true })) ok = false;
  if (!ok) return focusFirstError();
  const sel = $('#target-task'),
    taskId = sel ? sel.value : S.target?.taskId || '';
  const list = ensureTargetsList();
  const dateVal = $('#target-date').value;
  const textVal = capitalize($('#target-text').value);
  const entry = {
    id: editingTargetId || uid(),
    date: dateVal,
    text: textVal,
    ...(taskId ? { taskId } : {}),
  };
  const wasEdit = Boolean(editingTargetId);
  if (editingTargetId) {
    const idx = list.findIndex(x => x.id === editingTargetId);
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
  } else {
    list.push(entry);
  }
  list.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  S.targets = list;
  const today = isoToday();
  const nearest = list.find(x => x.date >= today) || list[0] || {};
  S.target = nearest.date ? { ...nearest } : {};
  editingTargetId = '';
  record(wasEdit ? 'Target diperbarui' : 'Target terdekat dipasang', dateLong(entry.date) + ' · ' + entry.text);
  closeModal(true);
  persist();
  render();
  toast(wasEdit ? 'Target berhasil diperbarui.' : 'Target berhasil ditambahkan.');
}

Object.assign(ACTIONS, {
  calendar: () => {
    agendaFrom = '';
    calendarModal();
  },
  'cal-prev': (arg, button, key) => {
    calMonth += key === 'cal-prev' ? -1 : 1;
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    calendarModal();
  },
  'cal-today': () => {
    calGoto(isoToday());
    calendarModal();
  },
  'cal-day': arg => {
    calSel = arg;
    calendarModal();
  },
  'cal-open': arg => {
    calGoto(arg);
    calendarModal();
  },
  'cal-add': () => {
    agendaFrom = '';
    agendaModal(calSel);
  },
  'cal-add-stage': arg => {
    agendaFrom = '';
    agendaModal(isoToday(), null, +arg);
  },
  'cal-edit': arg => {
    agendaFrom = '';
    const a = S.agendas.find(x => x.id === arg);
    if (a) agendaModal(a.date, a);
  },
  'cal-save': arg => {
    saveAgenda(arg || null);
  },
  'cal-add-again': () => {
    const a = pendingAgenda;
    agendaModal(isoToday(), a && S.agendas.some(x => x.id === a.id) ? { ...a, date: isoToday() } : null);
    if (a) {
      $('#agenda-title').value = a.title;
      $('#agenda-note').value = a.note;
      $('#agenda-time').value = (a.time || '').replace('.', ':');
      $('#agenda-phase').value = a.phase ?? '';
    }
    $('#agenda-date')?.focus();
  },
  'cal-log-save': () => {
    if (pendingAgenda) commitAgenda(pendingAgenda, true);
  },
  'cal-del': arg => {
    const a = S.agendas.find(x => x.id === arg);
    if (!a) return;
    modal(
      'Hapus agenda?',
      `<p><strong>${e(a.title)}</strong> · ${dateLong(a.date)}${a.time ? ' · ' + e(a.time) + ' WIB' : ''}</p><p class="small muted">Agenda dihapus dari Kalender Alerin dan Peta Skripsi. Kalau agenda ini target terdekatmu, target berganti ke agenda berikutnya.</p>`,
      B('Batal', 'cal-open:' + a.date, 'text') + B('Hapus agenda', 'cal-del-ok:' + a.id, 'danger', 'trash'),
    );
  },
  'cal-del-ok': arg => {
    const a = S.agendas.find(x => x.id === arg);
    if (!a) return;
    const before = targetNow();
    S.agendas = S.agendas.filter(x => x.id !== arg);
    record('Agenda dihapus', a.title + ' · ' + dateLong(a.date));
    persist();
    calGoto(a.date);
    render();
    calendarModal();
    toast('Agenda dihapus.' + targetChangeNote(before));
  },
  'cal-suggest': (arg, button, key) => {
    const list = timelineSuggestions(),
      pick = key === 'cal-suggest' ? [list[+arg]] : list;
    let n = 0;
    for (const s of pick) {
      if (!s || S.agendas.some(a => a.kind === 'alerin' && a.phase === s.phase)) continue;
      S.agendas.push({ id: uid(), title: s.title, date: s.date, time: '', kind: 'alerin', phase: s.phase });
      n++;
    }
    if (n) record('Saran timeline ditambahkan', n + ' agenda dari saran Alerin');
    persist();
    render();
    calendarModal();
    toast(n ? `${n} saran timeline masuk ke kalender.` : 'Saran sudah ada di kalender.');
  },
  'cal-google': () => {
    modal(
      'Integrasi Google Kalender',
      '<p>Integrasi Google Kalender belum terhubung pada prototipe ini. Pada produk, deadline dan agenda disinkronkan setelah kamu memberi izin akun Google.</p>',
      B('Kembali ke kalender', 'calendar', 'primary', 'calendar'),
    );
  },
  target: () => {
    targetModal();
  },
  'target-edit': id => {
    targetModal({ editId: id });
  },
  'target-del-confirm': id => {
    const list = ensureTargetsList();
    const targetItem = list.find(x => x.id === id);
    if (!targetItem) return;
    const titleHtml = `<span class="cfg-m-title-wrap"><span class="cfg-m-title-ico is-danger" aria-hidden="true">${I('trash')}</span><span class="cfg-m-title-text">Hapus Target?</span></span>`;
    const body = `<div class="cfg-m-body">
      <p class="cfg-m-lead">Target ini akan dihapus dari daftar Target Terdekat kamu dan tidak dapat dikembalikan.</p>
      <div class="cfg-m-summary">
        <span class="cfg-m-summary-kicker">Target Terjadwal</span>
        <div class="cfg-m-summary-title">${e(targetItem.text)}</div>
        <div class="cfg-m-summary-meta">${e(dateLong(targetItem.date))}</div>
      </div>
    </div>`;
    const foot = `<button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-danger" data-action="target-del:${e(targetItem.id)}">Hapus Target</button>`;
    modal(titleHtml, body, foot, 'cfg-confirm-modal');
  },
  'target-del': id => {
    const list = ensureTargetsList();
    const removed = list.find(x => x.id === id);
    S.targets = list.filter(x => x.id !== id);
    if (editingTargetId === id) editingTargetId = '';
    const today = isoToday();
    const nearest = S.targets.find(x => x.date >= today) || S.targets[0] || {};
    S.target = nearest.date ? { ...nearest } : {};
    if (removed) record('Target dihapus', removed.text);
    closeModal(true);
    persist();
    render();
    toast('Target dihapus.');
  },
  'save-target': () => {
    saveTarget();
  },
  'target-clear': () => {
    S.targets = [];
    S.target = {};
    editingTargetId = '';
    record('Target terdekat dihapus');
    persist();
    closeModal(true);
    render();
    const now = targetNow();
    toast('Target dihapus.' + (now ? ` Target terdekat sekarang: ${now.text}.` : ''));
  },
});
ACTIONS['cal-next'] = ACTIONS['cal-prev'];
ACTIONS['cal-suggest-all'] = ACTIONS['cal-suggest'];
