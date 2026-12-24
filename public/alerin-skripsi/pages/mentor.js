'use strict';
/* Halaman mentor. */
const MINMA_WA = '6281234361959';
const DISCLAIMER =
  'Disclaimer: Alerin AI tidak menjamin hasil analisis yang sempurna, kamu perlu mengecek hasilnya kembali, konsultasikan pada Dosen Pembimbing atau Mentor Class Program, ya.';
const waLink = text => `https://wa.me/${MINMA_WA}?text=${encodeURIComponent(text)}`;

/* Temuan yang dibawa lewat "Kirim ke Mentor". Kosong kalau pemeriksaannya sudah bukan yang terbaru. */
function mentorFindings(r = latestReview()) {
  return r && S.mentorReview === r.id ? r.findings : [];
}

function mentorSummaryData(r = latestReview(), note = '') {
  const t = activeTasks()[0],
    rev = pendingRevisions()[0],
    st = stageInfo(),
    bawaan = mentorFindings(r);

  const judul = S.title || 'Belum ditentukan';
  const tahap =
    st.idx !== null
      ? `${positionLabel(st.idx)} · ${st.source}`
      : st.akun !== null && ALERIN.phases[st.akun]
        ? `${ALERIN.phases[st.akun][0]} · menurut personalisasi`
        : 'Penentuan Topik atau Judul · menurut personalisasi';
  const kendala = String(ensureKonteks().kendala || '').trim() || 'Belum dicatat';

  let temuan = 'Belum ada pemeriksaan.';
  if (r && r.findings && r.findings.length) {
    temuan =
      `${r.scope} · ${r.findings.length} hal perlu diperbaiki: ` +
      r.findings.slice(0, 3).map(f => f.title).join('; ');
  } else if (bawaan.length) {
    temuan = bawaan.map((f, i) => `${i + 1}) ${f.title} (${f.location})`).join('; ');
  }

  const dasar = r ? r.scope : 'Belum ada bahan pemeriksaan.';
  const prioritas = t ? t.title : 'Belum ada pekerjaan aktif.';
  const arahan = rev
    ? `${rev.topic} · ${rev.text.length > 140 ? rev.text.slice(0, 137) + '…' : rev.text}`
    : 'Belum ada arahan tertunda.';
  const pertanyaan = note.trim() || '[isi sebelum bimbingan]';

  return { judul, tahap, kendala, temuan, dasar, prioritas, arahan, pertanyaan };
}

function mentorSummaryHtml(r, note = '') {
  const d = mentorSummaryData(r, note);
  return `
    <div class="mentor-summary-item">Ringkasan untuk Mentor</div>
    <div class="mentor-summary-item">Judul: ${e(d.judul)}</div>
    <div class="mentor-summary-item">Tahap: ${e(d.tahap)}</div>
    <div class="mentor-summary-item">Kendala: ${e(d.kendala)}</div>
    <div class="mentor-summary-item">Temuan pemeriksaan terbaru:<br/>${e(d.temuan)}</div>
    <div class="mentor-summary-item">Dasar pemeriksaan: ${e(d.dasar)}</div>
    <div class="mentor-summary-item">Prioritas Utama: ${e(d.prioritas)}</div>
    <div class="mentor-summary-item">Arahan dosen: ${e(d.arahan)}</div>
    <div class="mentor-summary-item">Pertanyaan: ${e(d.pertanyaan)}</div>
  `;
}

function mentorMessage(r, note = '') {
  const d = mentorSummaryData(r, note);
  return `Halo Minma, saya ${S.profile.name || ''}, mahasiswa ${S.profile.level || 'S1'} ${S.profile.major || ''} semester ${S.profile.semester || '-'}. Saya ingin konsultasi dengan Mentor Class Program.

Ringkasan untuk Mentor
Judul: ${d.judul}
Tahap: ${d.tahap}
Kendala: ${d.kendala}
Temuan pemeriksaan terbaru:
${d.temuan}
Dasar pemeriksaan: ${d.dasar}
Prioritas Utama: ${d.prioritas}
Arahan dosen: ${d.arahan}
Pertanyaan: ${d.pertanyaan}`.replace(/  +/g, ' ');
}

const MENTOR_EXAMPLE_TEXT =
  'Halo Minma! Saya pengguna Alerin Skripsi jurusan Akuntansi dan ingin diskusi dengan Mentor Class Program. Saat ini saya sedang di tahap Proposal Skripsi. Bagian yang ingin saya diskusikan adalah cara menyusun tabel penelitian terdahulu. Boleh dibantu carikan Mentor yang sesuai?';

const MENTOR_PLACEHOLDER = 'Tuliskan kendala atau pertanyaan skripsimu di sini...';

const MENTOR_MAX_LEN = 1000;
let mentorExampleOpen = true;

const MENTOR_EMPTY_ERROR =
  'Harap isi kolom dengan benar agar Minma (Admin Class Program) bisa mencarikan Mentor sesuai kebutuhanmu.';

function mentorPage() {
  const note = String(S.mentorNote || '').slice(0, MENTOR_MAX_LEN),
    msg = mentorMessage(latestReview(), note);

  return `
    <div class="mentor-page-head">
      <h1>Dukungan Mentor</h1>
      <p>Sampaikan kendala skripsimu untuk mendapat bimbingan langsung dari Mentor Class Program.</p>
    </div>
    <section class="mentor-card">
      <div class="mentor-info-banner" role="note">
        <span class="mentor-info-banner-ico" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </span>
        <p class="mentor-info-banner-text">Mentor Class Program akan membimbing dan mendampingi kamu dalam menemukan solusi terbaik dari kendala skripsimu saat ini.</p>
      </div>

      <div class="field mentor-field">
        <div class="mentor-field-label-row mentor-v2-label-row">
          <label for="mentor-note" class="mentor-field-label mentor-v2-label">
            <span class="mentor-v2-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <line x1="8" y1="9" x2="16" y2="9" />
                <line x1="8" y1="13" x2="13" y2="13" />
              </svg>
            </span>
            <span class="mentor-v2-label-text">Tulis kendala skripsimu di sini<span class="req">*</span></span>
          </label>
        </div>

        <div class="mentor-example-box${mentorExampleOpen ? ' is-open' : ''}">
          <button type="button" class="mentor-example-toggle" data-action="mentor-example-toggle" aria-expanded="${mentorExampleOpen}" aria-controls="mentor-example-panel">
            <span class="mentor-example-toggle-left">
              <span class="mentor-example-bulb" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                  <path d="M9 18h6" />
                  <path d="M10 22h4" />
                </svg>
              </span>
              <span>Lihat Contoh Redaksi</span>
            </span>
            <svg class="mentor-example-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          ${
            mentorExampleOpen
              ? `
            <div id="mentor-example-panel" class="mentor-example-body">
              <p class="mentor-example-text">${e(MENTOR_EXAMPLE_TEXT)}</p>
              <button type="button" class="mentor-example-copy-btn" data-action="mentor-copy-example">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Salin Teks</span>
              </button>
            </div>
          `
              : ''
          }
        </div>

        <textarea id="mentor-note" data-mentor="1" maxlength="${MENTOR_MAX_LEN}" placeholder="${e(MENTOR_PLACEHOLDER)}" class="mentor-textarea">${e(note)}</textarea>
        <div class="mentor-counter-row">
          <span id="mentor-note-count" class="mentor-counter">${note.length} / ${MENTOR_MAX_LEN}</span>
        </div>
      </div>
      <div class="mentor-actions">
        <a class="mentor-btn-wa" id="mentor-link" href="${waLink(msg)}" target="_blank" rel="noopener">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.23c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.53.59.19 1.14.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.23-.17-.48-.29"/>
          </svg>
          <span>Lanjut ke WhatsApp</span>
        </a>
      </div>
    </section>
  `;
}

function showMentorError(message) {
  const el = document.getElementById('mentor-note');
  if (!el) return;
  const wrap = el.closest('.field') || el.parentElement;
  wrap?.classList.add('invalid');
  el.setAttribute('aria-invalid', 'true');
  let errEl = wrap?.querySelector('.field-error');
  if (!errEl) {
    errEl = document.createElement('p');
    errEl.className = 'field-error mentor-v2-error';
    errEl.id = 'mentor-note-err';
    errEl.setAttribute('role', 'alert');
    (wrap || el).appendChild(errEl);
  }
  errEl.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
    <span>${e(message)}</span>
  `;
  el.setAttribute('aria-describedby', errEl.id);
}

function onMentorInput(el) {
  S.mentorNote = String(el.value || '').slice(0, MENTOR_MAX_LEN);
  unsaved = true;
  const counterEl = document.getElementById('mentor-note-count');
  if (counterEl) counterEl.textContent = `${S.mentorNote.length} / ${MENTOR_MAX_LEN}`;
  if (el.value.trim().length > 0) {
    const wrap = el.closest('.mentor-field');
    if (wrap) clearErrors(wrap);
  }
  const message = mentorMessage(latestReview(), el.value.trim());
  const link = $('#mentor-link');
  if (link) link.href = waLink(message);
}

function checkMentorLink(ev) {
  clearErrors();
  const note = $('#mentor-note')?.value.trim() || '';
  if (note.length < 10 || isAsal(note)) {
    ev.preventDefault();
    showMentorError(MENTOR_EMPTY_ERROR);
    focusFirstError();
    return;
  }
  S.mentorNote = note;
  persist();
  record('Pesan ke mentor disiapkan', 'WhatsApp Minma');
}

Object.assign(ACTIONS, {
  'mentor-example-toggle': () => {
    mentorExampleOpen = !mentorExampleOpen;
    render();
  },
  'mentor-copy-example': () => {
    copyText(MENTOR_EXAMPLE_TEXT);
    toast('Contoh redaksi disalin ke papan klip.');
  },
  'mentor-from-review': () => {
    const r = latestReview();
    if (!r) return go('periksa');
    S.mentorReview = r.id;
    if (!String(S.mentorNote || '').trim())
      S.mentorNote = `Saya ingin meminta tinjauan mentor atas hasil pemeriksaan ${r.scope}${r.findings.length ? `, terutama ${r.findings.length} temuan yang tercantum` : ''}.`;
    record('Hasil pemeriksaan dibawa ke Dukungan Mentor', r.scope);
    persist();
    go('mentor');
    toast('Temuan terbaru sudah terisi. Tambahkan kendalamu bila perlu.');
  },
  'mentor-clear-review': () => {
    S.mentorReview = '';
    persist();
    render();
    toast('Temuan tidak disertakan di pesan.');
  },
});
