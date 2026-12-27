'use strict';
/* Nama halaman, rute, dan penggambar halaman. */
const pageNames = {
  beranda: 'Beranda',
  mulai: 'Mulai Skripsi',
  periksa: 'Periksa Skripsi',
  progres: 'Progres Aktif',
  peta: 'Timeline Skripsi',
  pustaka: 'Daftar Pustaka',
  mentor: 'Dukungan Mentor',
  profil: 'Data akun & personalisasi',
  pedoman: 'Pedoman Skripsi',
  riwayat: 'Riwayat penelitian',
  pengaturan: 'Data Penggunaan',
  paket: 'Paket Alerin Skripsi',
  batasan: 'Ketentuan Penggunaan',
  'hasil-awal': 'Arah penelitian awal',
  'hasil-periksa': 'Hasil Pemeriksaan',
  ditunda: 'Pekerjaan ditunda',
};
function go(r) {
  closeModal(true);
  menuOpen = false;
  document.body.classList.remove('sidebar-open');
  if (location.hash === '#' + r) render();
  else location.hash = r;
}
function safeRoute(r) {
  r = String(r || '').split('?')[0];
  if (r === 'referensi') r = 'pustaka';
  if (r === 'uji' || r === 'revisi') r = 'beranda';
  return Object.hasOwn(pageNames, r) ? r : 'beranda';
}
function render() {
  route = safeRoute(location.hash.slice(1));
  if (route !== 'mulai' && typeof window.resetMulaiPending5Bab === 'function') {
    window.resetMulaiPending5Bab();
  }
  const pages = {
    beranda: berandaPage,
    mulai: mulaiPage,
    periksa: periksaPage,
    'hasil-awal': hasilAwalPage,
    'hasil-periksa': hasilPeriksaPage,
    progres: progresPage,
    ditunda: ditundaPage,
    peta: petaPage,
    pustaka: pustakaPage,
    mentor: mentorPage,
    profil: profilPage,
    pedoman: pedomanPage,
    riwayat: riwayatPage,
    pengaturan: pengaturanPage,
    paket: paketPage,
    batasan: batasanPage,
  };
  document.body.classList.toggle('collapsed', !!S.collapsed);
  document.body.classList.toggle('no-motion', !S.settings.motion);
  document.body.classList.toggle('reading-large', S.settings.reading === 'large');
  document.body.classList.toggle('dark', S.settings.theme === 'dark');
  applySusunan();
  syncQueue();
  let content = pages[route]();
  $('#app').innerHTML = shell(content);
  document.title = `${pageNames[route]} · Alerin Skripsi`;
}
