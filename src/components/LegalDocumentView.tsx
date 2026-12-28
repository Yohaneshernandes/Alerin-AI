import React from "react";
import type { LegalProfileView } from "@/utils/legalNotifications";

interface LegalDocumentViewProps {
  kind: LegalProfileView;
  onNavigateLegal?: (target: LegalProfileView) => void;
}

const EMAIL_LINK = (
  <a
    href="mailto:support@alerin.id"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    support@alerin.id
  </a>
);

const ALERIN_SITE_LINK = (
  <a
    href="https://alerin.id"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    alerin.id
  </a>
);

const CLASS_PROGRAM_PRIVACY_LINK = (
  <a
    href="https://classprogram.id/kebijakan-privasi"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    Kebijakan Privasi Class Program
  </a>
);

const GOOGLE_PRIVACY_LINK = (
  <a
    href="https://policies.google.com/privacy"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    Kebijakan Privasi Google
  </a>
);

const GOOGLE_API_POLICY_LINK = (
  <a
    href="https://developers.google.com/terms/api-services-user-data-policy"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    Google API Services User Data Policy
  </a>
);

const GOOGLE_PARTNER_SITES_LINK = (
  <a
    href="https://policies.google.com/technologies/partner-sites"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] hover:underline"
  >
    Penggunaan data oleh Google di situs mitra
  </a>
);

const SIMPKTN_LINK = (
  <a
    href="https://simpktn.kemendag.go.id/layanan-konsumen"
    target="_blank"
    rel="noopener noreferrer"
    className="font-medium text-[#1A73E8] break-all hover:underline"
  >
    https://simpktn.kemendag.go.id/layanan-konsumen
  </a>
);

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[15.5px] md:text-base font-bold text-slate-900 mb-3">
      {children}
    </h2>
  );
}

function LeadItem({
  lead,
  children,
}: {
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
      <strong className="font-bold text-slate-900">{lead}</strong>{" "}
      {children}
    </p>
  );
}

export default function LegalDocumentView({
  kind,
  onNavigateLegal,
}: LegalDocumentViewProps) {
  const PrivacyCrossLink = ({ label }: { label: string }) =>
    onNavigateLegal ? (
      <button
        type="button"
        onClick={() => onNavigateLegal("privacy-policy")}
        className="font-medium text-[#1A73E8] hover:underline cursor-pointer text-left inline"
      >
        {label}
      </button>
    ) : (
      <strong className="font-semibold text-slate-800">{label}</strong>
    );

  if (kind === "privacy-policy") {
    return (
      <div className="w-full">
        <div className="rounded-2xl border border-blue-100 bg-[#F3F7FE] p-5 md:p-6">
          <h1 className="text-base md:text-lg font-bold text-slate-900">
            Kebijakan Privasi Alerin
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Terakhir Diperbarui 7 Desember 2026
          </p>
          <p className="mt-3.5 text-[13.5px] md:text-sm leading-7 text-slate-600">
            PT Zona Media Indonesia (Zona Media Group) mengoperasikan Alerin dan bertindak sebagai Pengendali Data Pribadi untuk pemrosesan yang dijelaskan dalam kebijakan ini.
          </p>
          <p className="mt-3 text-[13.5px] md:text-sm leading-7 text-slate-600">
            Kebijakan ini menjelaskan data yang kami proses saat Anda menggunakan Alerin, tujuan pemrosesan, pilihan privasi, dan cara menggunakan hak Anda.
          </p>
        </div>

        <div className="divide-y divide-slate-200/80">
          {/* 1. Ketentuan Umum */}
          <section className="py-6 space-y-3">
            <SectionHeading>1. Ketentuan Umum</SectionHeading>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Kebijakan ini berlaku untuk situs {ALERIN_SITE_LINK} dan layanan di dalamnya, termasuk Alerin Chat, Alerin Jurnal, Alerin Skripsi, Alerin Parafrase, serta pengaturan akun dan fitur pendukungnya. Dalam kebijakan ini, “kami” berarti PT Zona Media Indonesia dalam penyelenggaraan Alerin. “Data Pribadi” berarti informasi tentang orang perseorangan yang teridentifikasi atau dapat diidentifikasi, secara langsung maupun tidak langsung.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Alamat email dan kata sandi yang sama dapat digunakan di Alerin dan Class Program. Anda tetap masuk secara terpisah pada masing-masing platform. Menghapus akun Alerin hanya menghapus akun dan data dalam lingkup layanan Alerin. Akun dan data Anda di Class Program tetap tersedia sesuai {CLASS_PROGRAM_PRIVACY_LINK}.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Jaga kerahasiaan kata sandi dan akses ke perangkat Anda. Hindari memasukkan data sensitif atau informasi rahasia yang tidak diperlukan ke dalam obrolan.
            </p>
          </section>

          {/* 2. Data Pribadi yang Kami Proses */}
          <section className="py-6 space-y-3.5">
            <SectionHeading>2. Data Pribadi yang Kami Proses</SectionHeading>
            <LeadItem lead="a. Akun dan profil.">
              Nama, alamat email, informasi autentikasi dan pemulihan akun, nomor telepon dan foto profil jika diberikan, serta informasi profil akademik seperti jenjang, jurusan, semester, dan kampus jika Anda mengisinya.
            </LeadItem>
            <LeadItem lead="b. Pengaturan dan personalisasi.">
              Pilihan bahasa, tema, gaya bicara dan karakteristik jawaban, nama panggilan, deskripsi minat dan gaya riset, serta informasi yang disimpan dalam Memori Alerin atau ditampilkan dalam Ringkasan Memori.
            </LeadItem>
            <LeadItem lead="c. Konten pada fitur yang Anda pilih.">
              Kami memproses masukan yang Anda berikan dan hasil yang dibuat untuk Anda.
            </LeadItem>
            <ul className="list-disc pl-5 space-y-2.5 text-[13.5px] md:text-sm leading-7 text-slate-600">
              <li>
                <strong className="font-bold text-slate-900">Alerin Chat.</strong>{" "}
                Pesan, lampiran seperti foto dan dokumen, masukan suara, jawaban, dan riwayat obrolan. Saat Anda memilih mengambil foto dengan kamera atau merekam suara melalui mikrofon, izin perangkat digunakan untuk fungsi yang Anda pilih. Anda dapat mengubah izin kamera atau mikrofon dari pengaturan perangkat atau peramban. Pencabutan izin menghentikan akses perangkat melalui izin itu. Untuk menghapus media yang sudah dikirim, gunakan pilihan penghapusan yang tersedia atau hubungi kanal pada bagian 10.
              </li>
              <li>
                <strong className="font-bold text-slate-900">Alerin Jurnal.</strong>{" "}
                Kata kunci, topik, judul, nama penulis, DOI, teks atau dokumen, pilihan filter, hasil penelusuran, Literature Review, Peta Penelitian, serta riwayat dan koleksi yang Anda simpan. DOI adalah pengenal tetap untuk publikasi ilmiah.
              </li>
              <li>
                <strong className="font-bold text-slate-900">Alerin Skripsi.</strong>{" "}
                Informasi penelitian, naskah atau dokumen yang Anda masukkan, hasil pemeriksaan dan arahan, catatan revisi, progres penelitian, serta referensi yang Anda kelola. Saat Anda menggunakan pemeriksaan rekaman arahan dosen, kami memproses rekaman yang Anda unggah dan hasil pemeriksaannya untuk membantu Anda meninjau arahan. Pastikan Anda berwenang mengunggah rekaman yang memuat suara atau Data Pribadi orang lain. Jika Anda menggunakan Dukungan Mentor, kami juga memproses kendala yang Anda tulis pada fitur tersebut.
              </li>
              <li>
                <strong className="font-bold text-slate-900">Alerin Parafrase.</strong>{" "}
                Teks atau dokumen masukan, bahasa, mode dan tingkat perubahan yang dipilih, hasil parafrase, serta riwayat pada fitur tersebut.
              </li>
            </ul>
            <LeadItem lead="d. Fitur pendukung dan bantuan.">
              Informasi yang Anda masukkan ke Proyek Saya dan Alerin Kalender, termasuk agenda untuk sinkronisasi apabila Anda menghubungkan Google Kalender. Kami juga memproses informasi yang Anda sampaikan melalui Saran &amp; Laporan atau kanal bantuan, termasuk saat meminta bantuan atau menggunakan hak atas Data Pribadi Anda.
            </LeadItem>
            <LeadItem lead="e. Paket, transaksi, dan data teknis.">
              Kami memproses status paket dan masa aktif untuk mengelola akses. Saat Anda membeli paket, kami memproses nama, alamat email atau nomor telepon transaksi, metode pembayaran, tanggal dan waktu, nominal, serta status pembayaran untuk mencatat pembelian dan menangani kendala transaksi. Kami juga memproses alamat IP serta informasi sesi, perangkat, dan peramban yang diperlukan untuk menjalankan dan mengamankan layanan.
            </LeadItem>
            <LeadItem lead="f. Pengajuan Paket Business.">
              Jika Anda mengirim formulir pengajuan, kami memproses nama, alamat email, instansi, tujuan penggunaan, dan pilihan fitur yang Anda masukkan untuk menilai dan menindaklanjuti pengajuan.
            </LeadItem>
            <LeadItem lead="g. Data penggunaan untuk analitik.">
              Kami menggunakan Google Analytics untuk mengukur kunjungan dan interaksi pengguna dengan Alerin. Penggunaan cookie dan teknologi untuk analitik dijelaskan pada bagian 7.
            </LeadItem>
          </section>

          {/* 3. Tujuan dan Dasar Pemrosesan Data Pribadi */}
          <section className="py-6 space-y-3.5">
            <SectionHeading>3. Tujuan dan Dasar Pemrosesan Data Pribadi</SectionHeading>
            <LeadItem lead="a. Menyediakan layanan yang Anda minta.">
              Kami menggunakan data yang diperlukan untuk membuat dan mengelola akun, memverifikasi akses, memproses masukan dan dokumen, menampilkan hasil, menyimpan aktivitas pada fitur yang Anda pakai, mengaktifkan paket, serta memberikan dukungan layanan. Dasarnya adalah pelaksanaan perjanjian layanan dengan Anda atau pemenuhan permintaan Anda sebelum perjanjian dibuat.
            </LeadItem>
            <LeadItem lead="b. Menyesuaikan pengalaman di akun Anda.">
              Kami menggunakan preferensi yang Anda pilih dan, jika aktif, konteks yang disimpan dalam Memori Alerin agar jawaban lebih sesuai dengan kebutuhan Anda. Personalisasi berlaku pada akun Alerin Anda. Untuk personalisasi opsional yang didasarkan pada persetujuan, kami meminta persetujuan secara terpisah dan menyediakan cara untuk menariknya. Anda dapat mengubah preferensi serta mengelola Memori Alerin melalui Profil &gt; Personalisasi.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Saat Memori Alerin dimatikan, jawaban berikutnya dibuat tanpa menggunakan isi Memori Alerin yang sudah tersimpan. Selama fitur itu nonaktif, Alerin tidak menambahkan informasi baru ke Memori. Informasi yang telah ada tetap tersimpan. Untuk mengelolanya, buka Profil &gt; Personalisasi &gt; Kelola memori Alerin. Anda juga dapat mengajukan permintaan penghapusan melalui kanal pada bagian 10.
            </p>
            <LeadItem lead="c. Keamanan layanan.">
              Kami memproses data teknis yang diperlukan untuk mengamankan akun, mendeteksi penyalahgunaan, dan menangani gangguan. Dasarnya adalah kepentingan yang sah untuk menjaga keamanan layanan dengan mempertimbangkan kebutuhan pemrosesan dan dampaknya terhadap hak Anda.
            </LeadItem>
            <LeadItem lead="d. Memenuhi kewajiban hukum.">
              Kami menggunakan data yang diperlukan untuk memenuhi kewajiban yang berlaku, termasuk kewajiban pembukuan, pelindungan data, dan pemenuhan permintaan yang mengikat secara hukum dari pihak yang berwenang.
            </LeadItem>
            <LeadItem lead="e. Penggunaan data pada fitur AI.">
              Pesan, profil, Memori Alerin, unggahan beserta isinya, masukan suara, dan hasil keluaran tidak digunakan untuk melatih atau menyetel ulang model kecerdasan artifisial (AI) milik Alerin maupun pihak ketiga. Data yang relevan digunakan untuk memenuhi permintaan Anda dan, apabila diaktifkan, menyesuaikan jawaban di akun Anda.
            </LeadItem>
            <LeadItem lead="f. Pemasaran internal lintas unit bisnis.">
              Alerin dan unit lain dalam PT Zona Media Indonesia hanya menggunakan alamat email atau nomor telepon untuk mengirim penawaran internal kepada pengguna berusia 18 tahun ke atas yang memberikan persetujuan eksplisit secara terpisah. Pilihan ini bersifat sukarela. Anda dapat menggunakan layanan utama tanpa menyetujuinya dan dapat menarik persetujuan kapan saja melalui kontak pada bagian 10. Jika Anda menarik persetujuan, kami menghentikan penggunaan kontak Anda untuk penawaran tersebut. Kami mengecualikan data pengguna di bawah 18 tahun dari pemasaran. Isi obrolan, perintah yang Anda masukkan (prompt), Memori Alerin, unggahan, rekaman suara, hasil keluaran, serta data Google Kalender tidak digunakan untuk pemasaran.
            </LeadItem>
            <LeadItem lead="g. Analitik layanan.">
              Kami menggunakan Google Analytics untuk mengetahui halaman dan fitur yang digunakan agar kami dapat mengevaluasi layanan. Untuk analitik yang didasarkan pada kepentingan yang sah, kami mempertimbangkan kebutuhan pengukuran dan dampaknya terhadap privasi Anda. Jika persetujuan diperlukan, kami memintanya sebelum menjalankan analitik tersebut. Informasi yang diproses dan pilihan Anda dijelaskan pada bagian 7.
            </LeadItem>
          </section>

          {/* 4. Akses dan Pengungkapan Data Pribadi */}
          <section className="py-6 space-y-3.5">
            <SectionHeading>4. Akses dan Pengungkapan Data Pribadi</SectionHeading>
            <LeadItem lead="a. Konten dan akses.">
              Kami tidak menjual Data Pribadi. Kami menggunakan konten untuk menjalankan fitur yang Anda pilih dan tidak memberikannya kepada pihak lain untuk pemasaran atau pemanfaatan komersial mereka sendiri. Akses internal dibatasi sesuai keperluan tugas. Jika naskah penelitian, foto, rekaman, atau lampiran memuat data orang lain, pastikan Anda berwenang menggunakannya. Hapus pengenal yang tidak diperlukan, misalnya nama dan nomor telepon responden.
            </LeadItem>
            <LeadItem lead="b. Bagikan Obrolan.">
              Jika Anda membagikan satu obrolan, siapa pun yang memiliki tautannya dapat melihat seluruh riwayat obrolan tersebut tanpa masuk ke akun Alerin. Isi yang dapat diakses mencakup teks, gambar, dan file. Gambar dan file dalam obrolan dapat dibuka atau diunduh melalui tautan.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Tautan berlaku selama 24 jam sejak dibagikan. Tautan berhenti berfungsi lebih awal jika Anda menghapus obrolan sumber. Periksa isi dan lampiran sebelum membuat atau meneruskan tautan. Orang yang sudah menyalin atau mengunduh konten dapat tetap menyimpan salinannya setelah tautan berhenti berfungsi.
            </p>
            <LeadItem lead="c. Dukungan Mentor oleh Class Program.">
              Jika Anda memilih mengirim permintaan kepada tim mentor Class Program, admin Class Program hanya menerima teks kendala yang Anda kirim. Anda dapat memeriksa dan mengubah teks tersebut sebelumnya. Naskah, lampiran, rekaman, riwayat obrolan, dan Memori Alerin tidak ikut terkirim melalui fitur ini. Informasi pribadi yang Anda cantumkan sendiri dalam teks kendala dapat dibaca oleh tim tersebut.
            </LeadItem>
            <LeadItem lead="d. Penyedia pembayaran.">
              Seluruh transaksi pembelian paket diproses melalui penyedia gerbang pembayaran pihak ketiga. Data transaksi digunakan untuk memulai, memproses, mengonfirmasi, dan mencatat pembayaran serta menangani kendala transaksi. Pemrosesan oleh penyedia tunduk pada kebijakan privasi dan ketentuan layanan penyedia tersebut. Alerin tidak menyimpan nomor kartu pembayaran atau kredensial perbankan sensitif secara langsung. Alerin tidak melakukan perpanjangan paket secara otomatis. Jika ingin memperpanjang, Anda dapat melakukan pembelian kembali.
            </LeadItem>
            <LeadItem lead="e. Google Kalender.">
              Jika Anda menghubungkan Alerin Kalender dengan Google Kalender, data agenda disinkronkan secara otomatis dalam dua arah sesuai izin yang Anda berikan. Selama kedua kalender terhubung, pembuatan, perubahan, atau penghapusan agenda yang termasuk dalam sinkronisasi pada satu kalender diterapkan juga ke kalender lainnya. Agenda yang disinkronkan tersimpan pada masing-masing kalender. Memutus koneksi menghentikan sinkronisasi berikutnya. Riwayat dan agenda yang sudah tersimpan tetap ada di masing-masing kalender. Pemrosesan di Google Kalender mengikuti {GOOGLE_PRIVACY_LINK}.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Penggunaan dan pemindahan informasi yang diterima Alerin dari Google API mengikuti {GOOGLE_API_POLICY_LINK}, termasuk ketentuan Limited Use. Informasi tersebut digunakan untuk fungsi kalender yang Anda minta.
            </p>
            <LeadItem lead="f. Penyedia pemrosesan AI.">
              Penyedia layanan AI di luar Indonesia menerima masukan yang diperlukan untuk menjalankan permintaan Anda. Masukan dapat berupa prompt, teks, gambar, dokumen, isi yang diambil dari unggahan, atau audio, sesuai fitur yang Anda gunakan. Kami tidak meneruskan Data Pribadi dari profil akun kepada penyedia AI. Informasi pribadi yang Anda cantumkan dalam isi permintaan atau lampiran dapat ikut diproses. Konteks percakapan yang relevan dan, jika diaktifkan, isi Memori Alerin dapat menjadi bagian dari masukan untuk menyusun jawaban.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Untuk seluruh fitur AI Alerin, masa simpan data masukan pada penyedia AI untuk pemeriksaan atau audit penyalahgunaan paling lama 30 hari. Batas ini berlaku untuk semua jenis masukan, termasuk file, gambar, dan audio. Alerin tidak mengaktifkan penyimpanan tambahan atas masukan tersebut pada penyedia untuk tujuan lain. Penyedia memproses data untuk Alerin berdasarkan instruksi dan kewajiban pelindungan data yang mengikat.
            </p>
            <LeadItem lead="g. Pengungkapan yang diwajibkan hukum.">
              Kami dapat mengungkapkan informasi apabila diwajibkan oleh peraturan perundang-undangan atau permintaan pihak berwenang yang sah dan mengikat. Pengungkapan dibatasi pada informasi yang diperlukan untuk memenuhi kewajiban tersebut.
            </LeadItem>
            <LeadItem lead="h. Transfer ke luar Indonesia.">
              Data masukan untuk fitur AI diproses di luar Indonesia. Layanan komputasi awan, Google Analytics, dan Google Kalender juga dapat melibatkan pemrosesan di luar Indonesia. Sebelum mentransfer Data Pribadi, kami memastikan negara tempat penerima berkedudukan memberikan tingkat pelindungan setara atau lebih tinggi daripada yang disyaratkan hukum Indonesia. Jika syarat itu tidak terpenuhi, kami wajib memastikan adanya pelindungan yang memadai dan mengikat. Jika kedua syarat tersebut tidak terpenuhi, kami harus memperoleh persetujuan Anda sebelum transfer dilakukan.
            </LeadItem>
          </section>

          {/* 5. Penyimpanan, Penghapusan, dan Keamanan Data Pribadi */}
          <section className="py-6 space-y-3.5">
            <SectionHeading>5. Penyimpanan, Penghapusan, dan Keamanan Data Pribadi</SectionHeading>
            <LeadItem lead="a. Penyimpanan di Alerin.">
              Kami menyimpan data akun, riwayat, dan konten yang Anda simpan selama diperlukan untuk menyediakan layanan. Selama akun aktif, sistem tidak menghapus data secara otomatis hanya karena usianya. Kami tetap mengakhiri pemrosesan dan menghapus atau memusnahkan Data Pribadi ketika tujuannya telah tercapai atau syarat penghapusan menurut hukum terpenuhi. Data yang wajib dipertahankan hanya digunakan untuk memenuhi kewajiban tersebut.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Dokumen yang menjadi dasar pembukuan atau pencatatan pajak wajib disimpan selama 10 tahun. Untuk catatan perdagangan elektronik yang wajib kami simpan menurut hukum, masa minimum sejak data diperoleh adalah 10 tahun bagi data terkait transaksi keuangan dan 5 tahun bagi data perdagangan nonkeuangan yang tercakup, misalnya konfirmasi pesanan atau pengaduan transaksi. Kewajiban ini berlaku pada catatan perdagangan yang bersangkutan.
            </p>
            <LeadItem lead="b. Penghapusan data dan akun.">
              Jika Anda menggunakan pilihan hapus untuk suatu data, data yang dipilih otomatis dihapus dari sistem aktif Alerin. Jika Anda meminta penghapusan akun Alerin, tersedia masa tenggang 30 hari sejak proses penghapusan dimulai. Anda dapat membatalkannya selama masa itu. Setelah 30 hari, jika tidak dibatalkan, akun dan data yang termasuk dalam penghapusan otomatis dihapus permanen dan tidak dapat dipulihkan melalui akun. Catatan yang wajib disimpan menurut hukum mengikuti ketentuan pada huruf a. Akun Class Program tetap tersedia sebagaimana dijelaskan pada bagian 1.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Anda dapat meminta penghapusan data atau akun, atau meminta bantuan untuk membatalkan penghapusan akun dalam masa 30 hari, melalui kanal pada bagian 10. Kami memberitahukan penghapusan atau pemusnahan Data Pribadi kepada Anda sesuai hukum. Masa tenggang akun ini terpisah dari masa simpan data masukan pada penyedia AI dan tidak menunda pemenuhan hak yang mempunyai tenggat tersendiri pada bagian 6.
            </p>
            <LeadItem lead="c. Keamanan.">
              Kami menjaga kerahasiaan Data Pribadi dan menerapkan pengamanan teknis serta operasional yang sesuai dengan jenis dan risiko data. Jika terjadi kegagalan pelindungan Data Pribadi, kami menyampaikan pemberitahuan tertulis kepada subjek data yang terdampak dan lembaga yang berwenang dalam waktu paling lambat 3 × 24 jam sesuai UU Pelindungan Data Pribadi. Pemberitahuan memuat data yang terungkap, waktu dan cara terjadinya pengungkapan, serta langkah penanganan dan pemulihan. Kami juga melakukan pemberitahuan kepada masyarakat jika diwajibkan oleh hukum.
            </LeadItem>
          </section>

          {/* 6. Hak Anda dan Cara Mengajukannya */}
          <section className="py-6 space-y-3.5">
            <SectionHeading>6. Hak Anda dan Cara Mengajukannya</SectionHeading>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Anda memiliki hak berikut berdasarkan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
            </p>
            <LeadItem lead="a.">
              Memperoleh penjelasan mengenai identitas kami, kepentingan hukum, tujuan penggunaan data, dan pertanggungjawaban kami.
            </LeadItem>
            <LeadItem lead="b.">
              Melengkapi, memperbarui, atau memperbaiki Data Pribadi yang tidak lengkap atau tidak akurat.
            </LeadItem>
            <LeadItem lead="c.">
              Mengakses dan memperoleh salinan Data Pribadi Anda, serta mengakses rekam jejak pemrosesan sesuai jangka waktu penyimpanan yang berlaku.
            </LeadItem>
            <LeadItem lead="d.">
              Meminta pengakhiran pemrosesan, penghapusan, atau pemusnahan Data Pribadi Anda.
            </LeadItem>
            <LeadItem lead="e.">
              Menarik persetujuan atas pemrosesan yang menggunakan persetujuan sebagai dasarnya, serta meminta penundaan atau pembatasan pemrosesan secara proporsional.
            </LeadItem>
            <LeadItem lead="f.">
              Mengajukan keberatan atas keputusan yang semata-mata didasarkan pada pemrosesan otomatis, termasuk pemrofilan, apabila menimbulkan akibat hukum atau berdampak signifikan bagi Anda.
            </LeadItem>
            <LeadItem lead="g.">
              Memperoleh Data Pribadi Anda dalam format yang lazim atau dapat dibaca oleh sistem elektronik, serta meminta pengirimannya kepada pengendali lain jika sistem dapat berkomunikasi secara aman dan persyaratan hukum terpenuhi.
            </LeadItem>
            <LeadItem lead="h.">
              Menyampaikan keluhan kepada kami atau kepada otoritas yang berwenang, serta menggugat dan meminta ganti rugi sesuai ketentuan hukum.
            </LeadItem>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Ajukan permohonan secara tercatat melalui kanal pada bagian 10. Jelaskan data atau akun yang berkaitan dan tindakan yang Anda minta. Jika data Anda terdapat dalam konten yang diunggah orang lain, Anda juga dapat menghubungi kami meskipun tidak mempunyai akun Alerin. Kami dapat meminta informasi yang diperlukan untuk memastikan identitas dan, bila Anda mewakili orang lain, kewenangan Anda. Kami memberikan akses, memperbarui atau memperbaiki data, menghentikan pemrosesan yang didasarkan pada persetujuan yang ditarik, atau menunda dan membatasi pemrosesan sesuai permintaan yang berlaku, dalam waktu paling lambat 3 × 24 jam sejak permintaan diterima, dengan memperhatikan ketentuan dan pengecualian yang berlaku untuk masing-masing hak.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Kami menyampaikan hasil perbaikan data dan memberi tahu Anda setelah penundaan atau pembatasan pemrosesan dilaksanakan. Jika ada pembatasan menurut hukum yang memengaruhi permintaan Anda, kami menjelaskannya sepanjang diizinkan oleh hukum.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Anda dapat menyunting informasi melalui Profil &gt; Profil serta mengatur gaya jawaban, melihat dan mengelola memori, atau menonaktifkan Memori Alerin melalui Profil &gt; Personalisasi. Anda juga dapat menggunakan kanal pada bagian 10 untuk permintaan yang memerlukan bantuan kami.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Kami memproses Data Pribadi penyandang disabilitas dengan memperhatikan kebutuhan khusus yang bersangkutan. Bila Anda penyandang disabilitas dan memerlukan bantuan, Anda atau wali Anda dapat menghubungi kami. Kami berkomunikasi dengan cara yang sesuai dan memperoleh persetujuan Anda dan/atau wali Anda sesuai ketentuan hukum.
            </p>
          </section>

          {/* 7. Cookie dan Penyimpanan pada Peramban */}
          <section className="py-6 space-y-3">
            <SectionHeading>7. Cookie dan Penyimpanan pada Peramban</SectionHeading>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Cookie adalah data kecil yang disimpan peramban. Cookie dan teknologi penyimpanan serupa dapat digunakan untuk menjalankan fungsi akun, mempertahankan sesi ketika Anda masuk, dan mengingat pengaturan. Anda dapat mengatur penyimpanan melalui peramban. Menghapus atau memblokir penyimpanan yang diperlukan untuk sesi dapat membuat Anda keluar atau memengaruhi cara fitur bekerja.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Alerin menggunakan Google Analytics hanya untuk mengukur trafik situs dan pola penggunaan layanan. Google Analytics dapat menggunakan cookie atau pengenal serupa untuk memproses data kunjungan, interaksi dengan halaman, perangkat, dan peramban sesuai konfigurasi layanan. Alerin tidak mengirim nama, email, nomor telepon, atau data profil akun ke Google Analytics. Riwayat obrolan, isi prompt, dan file unggahan juga tidak dikirim. Analitik ini tidak digunakan untuk periklanan. Penjelasan lebih lanjut tersedia pada halaman {GOOGLE_PARTNER_SITES_LINK}.
            </p>
          </section>

          {/* 8. Batas Usia dan Pelindungan Data Pribadi Anak */}
          <section className="py-6 space-y-3">
            <SectionHeading>8. Batas Usia dan Pelindungan Data Pribadi Anak</SectionHeading>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Alerin terutama ditujukan bagi pengguna berusia 18 tahun ke atas. Jika Anda belum berusia 18 tahun, Anda hanya dapat menggunakan layanan yang diperbolehkan untuk usia Anda menurut hukum dan ketentuan layanan yang berlaku. Sebelum Anda menggunakan layanan tersebut, kami wajib memperoleh persetujuan yang sah dari orang tua atau wali atas pemrosesan Data Pribadi Anda. Orang tua atau wali dapat menghubungi kami melalui kontak pada bagian 10 sebelum anak mulai menggunakan Alerin dan harus mengawasi penggunaannya. Ketentuan yang sama berlaku jika Anda masuk dengan identitas akun Class Program.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Anak, orang tua, atau wali dapat menghubungi kami melalui kontak pada bagian 10 untuk menanyakan penggunaan yang diperbolehkan, menarik persetujuan, melaporkan penggunaan tanpa persetujuan, atau meminta penghapusan data anak. Kami dapat meminta informasi secukupnya untuk memeriksa identitas atau kewenangan pemohon. Kami menindaklanjuti laporan sesuai hukum, termasuk dengan membatasi akses dan menghapus data bila diwajibkan.
            </p>
          </section>

          {/* 9. Perubahan Kebijakan Privasi */}
          <section className="py-6 space-y-3">
            <SectionHeading>9. Perubahan Kebijakan Privasi</SectionHeading>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Kebijakan ini berlaku sejak dipublikasikan di {ALERIN_SITE_LINK}. Versi terbaru tersedia di Alerin. Kami memberitahukan perubahan informasi pemrosesan yang wajib diinformasikan sebelum perubahan berlaku. Jika pemrosesan baru atau perubahan membutuhkan persetujuan, kami meminta persetujuan terlebih dahulu. Kebijakan ini tunduk pada hukum Republik Indonesia.
            </p>
          </section>

          {/* 10. Cara Menghubungi Kami */}
          <section className="py-6 space-y-2.5">
            <SectionHeading>10. Cara Menghubungi Kami</SectionHeading>
            <p className="text-[13.5px] md:text-sm font-semibold text-slate-900">
              PT Zona Media Indonesia (Zona Media Group)
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Jl. Bandara Palmerah IV No. D-11B, Cemorokandang, Kec. Kedungkandang, Kota Malang, Jawa Timur 65139, Indonesia.
            </p>
            <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
              Untuk pertanyaan privasi, laporan pelindungan anak, pelaksanaan hak atas Data Pribadi, atau bantuan pembatalan penghapusan akun, hubungi {EMAIL_LINK}.
            </p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-blue-100 bg-[#F3F7FE] p-5 md:p-6">
        <h1 className="text-base md:text-lg font-bold text-slate-900">
          Ketentuan Penggunaan Alerin
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Terakhir Diperbarui 7 Desember 2026
        </p>
        <p className="mt-3.5 text-[13.5px] md:text-sm leading-7 text-slate-600">
          PT Zona Media Indonesia (Zona Media Group), yang dalam ketentuan ini disebut “kami”, mengoperasikan Alerin di {ALERIN_SITE_LINK}. Ketentuan ini berlaku untuk Alerin Chat, Alerin Jurnal, Alerin Skripsi, Alerin Parafrase, serta fitur pendukungnya.
        </p>
        <p className="mt-3 text-[13.5px] md:text-sm leading-7 text-slate-600">
          <PrivacyCrossLink label="Kebijakan Privasi Alerin" /> menjelaskan cara kami memproses data pribadi dan cara Anda menggunakan hak atas data tersebut.
        </p>
      </div>

      <div className="divide-y divide-slate-200/80">
        {/* 1. Tentang Alerin dan persetujuan Anda */}
        <section className="py-6 space-y-3">
          <SectionHeading>1. Tentang Alerin dan persetujuan Anda</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            PT Zona Media Indonesia (Zona Media Group), yang dalam ketentuan ini disebut “kami”, mengoperasikan Alerin di {ALERIN_SITE_LINK}. Ketentuan ini berlaku untuk Alerin Chat, Alerin Jurnal, Alerin Skripsi, Alerin Parafrase, serta fitur pendukungnya. <PrivacyCrossLink label="Kebijakan Privasi Alerin" /> menjelaskan cara kami memproses data pribadi dan cara Anda menggunakan hak atas data tersebut.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Sebelum menyetujui pembelian, Anda dapat membaca ketentuan ini, memeriksa pesanan, dan mengoreksi pilihan. Ketentuan ini dan rincian pesanan yang disetujui membentuk perjanjian pembelian. Anda berhak menyimpan atau mengunduh salinan keduanya.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Kirim <strong className="font-bold text-slate-900">pengaduan, keluhan, dan permintaan pengembalian dana</strong> ke {EMAIL_LINK}. Pilihan pemulihan layanan dan prosedur pengajuan tercantum pada Bagian 8 dan 9.
          </p>
        </section>

        {/* 2. Usia pengguna dan keamanan akun */}
        <section className="py-6 space-y-3">
          <SectionHeading>2. Usia pengguna dan keamanan akun</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Alerin terutama ditujukan bagi pengguna berusia 18 tahun ke atas. Jika Anda belum berusia 18 tahun, Anda hanya dapat menggunakan layanan yang diperbolehkan untuk usia Anda menurut hukum dan ketentuan layanan yang berlaku. Sebelum penggunaan dimulai, Alerin wajib memperoleh persetujuan yang sah dari orang tua atau wali atas pemrosesan data pribadi Anda. Orang tua atau wali wajib mengawasi penggunaan layanan oleh anak.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Sebelum anak mulai menggunakan Alerin, orang tua atau wali dapat menghubungi {EMAIL_LINK} untuk menanyakan layanan yang diperbolehkan dan tata cara memberikan persetujuan. Mengirim pertanyaan tidak otomatis memberikan akses. Anak, orang tua, atau wali dapat menggunakan email yang sama untuk melaporkan penggunaan tanpa persetujuan atau meminta penghapusan data anak. Orang tua atau wali juga dapat menarik persetujuannya.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Gunakan informasi akun yang benar, jaga kata sandi, dan segera laporkan dugaan akses tanpa izin. Ketentuan usia juga berlaku bila Anda menggunakan identitas akun Class Program. Orang yang menyetujui pembelian harus cakap hukum atau diwakili pihak yang berwenang. Jika bertindak atas nama organisasi, Anda harus berwenang mewakilinya.
          </p>
        </section>

        {/* 3. Bantuan akademik dan hasil AI */}
        <section className="py-6 space-y-3">
          <SectionHeading>3. Bantuan akademik dan hasil AI</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Alerin menggunakan kecerdasan artifisial (AI) untuk menjawab pertanyaan, menelusuri literatur, meninjau penelitian, dan memparafrasekan teks. Jawaban dapat keliru, termasuk saat memuat angka, kutipan, atau referensi yang tampak meyakinkan. Periksa sumber asli, DOI (pengenal publikasi ilmiah), rumus, dan pedoman kampus sebelum menggunakan hasil. Jika hanya abstrak atau sebagian naskah tersedia, periksa dokumen lengkap sebelum menyimpulkan isinya.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Perbedaan selera atas gaya bahasa atau pilihan kata, jika berdiri sendiri, tidak menunjukkan cacat tersembunyi atau menjadi dasar refund. Jika fitur gagal memproses permintaan atau hasilnya tidak memenuhi manfaat yang dijanjikan saat pembelian, Anda dapat meminta pemeriksaan dan pemulihan sesuai Bagian 8.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Ikuti aturan kampus atau penerbit mengenai penggunaan dan pengungkapan bantuan AI. Alerin membantu Anda mengerjakan karya sendiri. Alerin tidak menyediakan jasa joki atau menggantikan dosen pembimbing. Kami tidak menjanjikan nilai, kelulusan, penerimaan publikasi, atau skor tertentu pada pemeriksaan kemiripan teks, termasuk Turnitin.
          </p>
        </section>

        {/* 4. Aturan penggunaan */}
        <section className="py-6 space-y-3">
          <SectionHeading>4. Aturan penggunaan</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Anda wajib memiliki izin atau dasar yang sah untuk menggunakan materi yang dimasukkan, termasuk artikel berlisensi, data responden, dan rekaman suara dosen. Hapus identitas yang tidak diperlukan sebelum mengunggah. Saat menggunakan Alerin, Anda dilarang melakukan hal berikut.
          </p>
          <ul className="list-disc pl-5 space-y-2.5 text-[13.5px] md:text-sm leading-7 text-slate-600">
            <li>
              Memalsukan data, sumber, kutipan, atau identitas penulis untuk menyesatkan orang lain, serta menggunakan layanan untuk plagiarisme, penipuan, ancaman, atau pelecehan.
            </li>
            <li>
              Menyebarkan konten yang melanggar hukum, privasi, atau hak kekayaan intelektual, mengakses akun atau data orang lain tanpa wewenang, atau menyebarkan perangkat lunak berbahaya.
            </li>
            <li>
              Mengakali kuota atau pengamanan, membagikan akses akun perorangan untuk menghindari batas paket, menjual kembali akses tanpa izin tertulis, atau mengambil data secara otomatis dengan cara yang mengganggu layanan.
            </li>
            <li>
              Menghimpun keluaran secara massal untuk melatih model AI pesaing, menyalin layanan untuk dijual kembali, atau melakukan rekayasa balik untuk memperoleh kode perangkat lunak Alerin tanpa izin, kecuali sejauh diperbolehkan oleh hukum.
            </li>
          </ul>
        </section>

        {/* 5. Hak atas konten dan keluaran AI */}
        <section className="py-6 space-y-3">
          <SectionHeading>5. Hak atas konten dan keluaran AI</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Anda tetap memegang hak yang Anda miliki atas teks, gambar, audio, dokumen, dan materi lain yang Anda masukkan. Anda memberi kami izin untuk memproses konten sejauh diperlukan bagi fitur yang Anda pilih. Kami dapat melibatkan penyedia layanan yang dijelaskan dalam <PrivacyCrossLink label="Kebijakan Privasi Alerin" />. Konten Anda dan hasil keluarannya tidak digunakan untuk melatih atau menyetel ulang model AI kami maupun model pihak ketiga. Untuk pemeriksaan penyalahgunaan, penyedia AI dapat menyimpan masukan paling lama 30 hari, sebagaimana dijelaskan dalam <PrivacyCrossLink label="Kebijakan Privasi Alerin" />.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Anda dapat menggunakan keluaran sepanjang sesuai dengan hukum, hak pihak ketiga, dan aturan institusi yang berlaku. Pengguna lain dapat menerima hasil serupa. Periksa hak penggunaan materi pihak ketiga sebelum menerbitkannya. Hak atas merek, perangkat lunak, dan materi resmi Alerin tetap berada pada kami atau pemberi lisensinya. Anda memperoleh akses sesuai paket yang dipilih.
          </p>
        </section>

        {/* 6. Berbagi obrolan, Dukungan Mentor, dan integrasi */}
        <section className="py-6 space-y-3.5">
          <SectionHeading>6. Berbagi obrolan, Dukungan Mentor, dan integrasi</SectionHeading>
          <LeadItem lead="Bagikan Obrolan.">
            Siapa pun yang memiliki tautan dapat membuka seluruh obrolan tanpa login, termasuk melihat teks serta mengunduh gambar dan file. Tautan berlaku 24 jam sejak dibagikan dan berhenti lebih awal jika obrolan sumber dihapus. Periksa isi obrolan sebelum membagikannya. Salinan yang sudah disimpan penerima dapat tetap mereka miliki.
          </LeadItem>
          <LeadItem lead="Dukungan Mentor.">
            Anda dapat memeriksa dan mengubah teks kendala sebelum mengirimnya. Admin Class Program hanya menerima teks yang Anda kirim. Naskah, lampiran, rekaman, dan riwayat obrolan tidak ikut terkirim. Memori Alerin juga tidak disertakan. Jika ada penawaran bimbingan terpisah, periksa cakupan dan harganya sebelum menyetujui.
          </LeadItem>
          <LeadItem lead="Google Kalender dan sumber luar.">
            Jika Anda menghubungkan kalender, pembuatan, perubahan, dan penghapusan agenda yang disinkronkan berlaku pada kedua kalender. Memutus koneksi menghentikan sinkronisasi berikutnya. Agenda yang sudah tersimpan tetap ada. Akses ke teks lengkap artikel atau jurnal mengikuti ketentuan pemilik sumber.
          </LeadItem>
        </section>

        {/* 7. Paket, kuota, dan pembayaran */}
        <section className="py-6 space-y-3.5">
          <SectionHeading>7. Paket, kuota, dan pembayaran</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Alerin menyediakan akses gratis dan paket berbayar. Sebelum membayar, periksa fitur yang termasuk dalam paket, harga total dalam rupiah, biaya atau pajak jika ada, metode dan batas waktu pembayaran, waktu aktivasi, serta masa berlaku. Paket suatu produk mencakup produk lain hanya jika tercantum dalam penawaran.
          </p>
          <LeadItem lead="Kuota dan penggunaan wajar.">
            Kuota AI Alerin, batas unggahan, ekspor, atau penggunaan fitur mengikuti rincian paket yang ditawarkan sebelum pembelian. Pembatasan karena penyalahgunaan mengikuti Bagian 4 dan 11.
          </LeadItem>
          <LeadItem lead="Sisa kuota paket berbayar.">
            Saat masa aktif berakhir, sisa kuota yang belum digunakan hangus dan tidak ditambahkan ke periode berikutnya, kecuali penawaran paket secara tegas menyatakan lain. Jika kuota atau masa akses hilang akibat gangguan layanan, Anda tetap berhak atas pemulihan sesuai Bagian 8.
          </LeadItem>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Perubahan harga atau manfaat berlaku untuk pembelian berikutnya. Perubahan pada pesanan yang sudah disetujui memerlukan kesepakatan kedua pihak atau dasar hukum yang mengikat.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Penyedia gerbang pembayaran pihak ketiga memproses pembayaran. Setelah pembayaran terkonfirmasi, kami mengaktifkan akses sesuai rincian pesanan. Simpan bukti pembayaran. Paket tidak diperpanjang atau ditagihkan kembali secara otomatis. Untuk memperpanjang akses, Anda dapat membeli paket kembali.
          </p>
        </section>

        {/* 8. Pembatalan, pemulihan layanan, dan pengembalian dana */}
        <section className="py-6 space-y-3.5">
          <SectionHeading>8. Pembatalan, pemulihan layanan, dan pengembalian dana</SectionHeading>
          <LeadItem lead="Pembayaran ganda atau berlebih.">
            Jika jumlah yang berhasil dibayar melebihi nilai pesanan yang sama, kami mengembalikan seluruh selisihnya. Jika pembayaran masih tertunda atau Anda menduga ada transaksi tanpa izin, kirim rincian yang tersedia agar kami dapat memeriksa statusnya.
          </LeadItem>
          <LeadItem lead="Paket terlambat, keliru, atau gagal aktif.">
            Apabila pembayaran berhasil tetapi akses terlambat, tidak tersedia, atau berbeda dari pesanan, Anda dapat meminta aktivasi, penggantian sesuai pesanan, atau pembatalan sesuai hak Anda. Jika kami membatalkan pesanan berbayar sebelum menyediakan layanannya, kami mengembalikan seluruh pembayaran.
          </LeadItem>
          <LeadItem lead="Kuota terpotong atau akses terganggu.">
            Jika gangguan layanan Alerin memotong kuota tanpa memberikan layanan yang dijanjikan, kami memulihkan kuota yang terdampak. Jika gangguan tersebut mengurangi masa penggunaan paket, kami memperpanjang akses untuk mengganti waktu yang hilang. Jika pemulihan tidak menyelesaikan masalah, kami mengembalikan nilai bagian layanan yang tidak terpenuhi. Jika paket secara keseluruhan tidak dapat digunakan sebagaimana diperjanjikan, kami mengembalikan seluruh pembayaran.
          </LeadItem>
          <LeadItem lead="Salah memilih paket atau berubah pikiran.">
            Apabila informasi pembelian sudah jelas, paket tersedia sesuai pesanan, dan satu-satunya alasan pembatalan adalah salah memilih paket, berubah pikiran, atau tidak memakai paket selama masa aktif, alasan tersebut tidak memberi hak atas pengembalian dana. Jika ada penagihan ganda, informasi yang menyesatkan, kesalahan sistem, atau manfaat yang tidak diberikan, Anda tetap dapat meminta pemulihan.
          </LeadItem>
          <LeadItem lead="Hak penukaran dan pembatalan.">
            Jika layanan terlambat, tidak sesuai pesanan, rusak, kedaluwarsa, atau mengandung cacat tersembunyi, Anda dapat meminta penukaran atau pembatalan. Waktu pengajuan sekurang-kurangnya dua hari kerja sejak layanan diterima, sesuai Pasal 69 PP Nomor 80 Tahun 2019. Jika layanan belum diterima atau masalah baru diketahui kemudian, Anda tetap dapat mengajukan keluhan. Hak pengembalian dana atau ganti rugi yang diberikan hukum dapat digunakan tanpa menunggu upaya perbaikan selesai.
          </LeadItem>
        </section>

        {/* 9. Cara menyampaikan keluhan dan meminta refund */}
        <section className="py-6 space-y-3.5">
          <SectionHeading>9. Cara menyampaikan keluhan dan meminta refund</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            <strong className="font-bold text-slate-900">
              Kirim email ke {EMAIL_LINK}.
            </strong>{" "}
            Alamat ini merupakan satu-satunya kanal resmi Alerin untuk pengaduan, keluhan, keberatan, pembatalan, dan pengembalian dana (refund). Fitur Saran &amp; Laporan dapat digunakan untuk menyampaikan masukan produk.
          </p>
          <LeadItem lead="Jelaskan kendalanya.">
            Sebutkan fitur atau paket, waktu kejadian, tindakan yang Anda minta, dan email akun bila ada. Untuk transaksi, tambahkan tanggal, nominal, dan nomor pesanan atau bukti pembayaran jika tersedia. Untuk meminta koreksi atas hasil AI, sertakan bagian hasil yang perlu diperiksa. Cukup kirim bagian yang berkaitan. Tutupi data sensitif dan jangan kirim kata sandi, PIN, kode verifikasi, atau nomor kartu lengkap.
          </LeadItem>
          <LeadItem lead="Pemeriksaan dan tindak lanjut.">
            Tim dukungan Alerin mencatat pengaduan, memeriksa catatan layanan atau transaksi, dan meminta keterangan tambahan jika diperlukan. Kami menyampaikan hasil pemeriksaan, alasan keputusan, dan tindakan penyelesaian melalui email. Anda dapat membalas email yang sama untuk menanyakan perkembangan atau meminta peninjauan kembali.
          </LeadItem>
          <LeadItem lead="Waktu penyelesaian keluhan umum.">
            Kami menyelesaikan keluhan umum paling lambat 14 hari kerja sejak email pengaduan diterima di {EMAIL_LINK}. Untuk permintaan refund, berlaku tenggat pada paragraf berikut. Permintaan terkait data pribadi mengikuti tenggat dalam <PrivacyCrossLink label="Kebijakan Privasi Alerin" />. Jika hukum mewajibkan penanganan lebih cepat, tenggat yang lebih cepat berlaku.
          </LeadItem>
          <LeadItem lead="Keputusan dan pembayaran refund.">
            Kami menyampaikan keputusan dan alasannya paling lambat 7 hari kerja sejak email permintaan refund diterima. Untuk permintaan yang disetujui, kami mengembalikan dana paling lambat 7 hari kerja sejak persetujuan dan mengirimkan konfirmasi penyaluran. Kedua tenggat internal ini tunduk pada tenggat hukum yang lebih cepat. Untuk ganti rugi yang tunduk pada Pasal 19 UU Nomor 8 Tahun 1999 tentang Perlindungan Konsumen, kami menuntaskan pemeriksaan dan memberikan ganti rugi dalam 7 hari kalender setelah tanggal transaksi.
          </LeadItem>
          <LeadItem lead="Jumlah dan cara penyaluran.">
            Kami mengutamakan metode pembayaran asal. Jika metode tersebut tidak mendukung pengembalian, kami mengonfirmasi metode alternatif yang aman dengan Anda. Untuk refund sebagian, kami menjelaskan nominal, dasar perhitungannya menurut nilai layanan yang tidak terpenuhi, serta penyesuaian akses atau kuota pada pesanan terkait. Kami tidak mengganti refund yang telah disetujui atau diwajibkan dengan kuota, saldo, atau perpanjangan tanpa persetujuan Anda.
          </LeadItem>
        </section>

        {/* 10. Gangguan layanan, perubahan fitur, dan keadaan kahar */}
        <section className="py-6 space-y-3.5">
          <SectionHeading>10. Gangguan layanan, perubahan fitur, dan keadaan kahar</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Pemeliharaan sistem, gangguan jaringan, atau kendala pada penyedia AI dan pembayaran dapat memengaruhi akses. Apabila manfaat paket berbayar terdampak, kami memberi tahu pengguna mengenai gangguan yang diketahui, mengupayakan pemulihan, dan menangani hak pengguna sebagaimana diatur pada Bagian 8. Ketentuan yang sama berlaku bila kami mengubah atau menghentikan fitur selama paket masih aktif.
          </p>
          <LeadItem lead="Keadaan kahar.">
            Peristiwa di luar kendali wajar para pihak, seperti bencana alam atau terputusnya jaringan secara luas, dapat menjadi keadaan kahar jika benar-benar menghalangi pemenuhan kewajiban dan akibatnya tidak dapat dicegah dengan upaya yang wajar. Pihak yang mengandalkan keadaan kahar harus dapat menunjukkan kewajiban yang terhalang dan kaitannya dengan peristiwa tersebut. Sepanjang diizinkan hukum, pemenuhan kewajiban itu dapat tertunda selama hambatan berlangsung. Gangguan penyedia AI atau pembayaran juga harus memenuhi syarat ini. Jika Alerin terdampak, kami memberi tahu pengguna sesegera mungkin, membatasi dampak, dan memulihkan layanan. Hak atas bagian layanan berbayar yang tidak terpenuhi tetap mengikuti Bagian 8.
          </LeadItem>
        </section>

        {/* 11. Pembatasan akses dan penghapusan akun */}
        <section className="py-6 space-y-3">
          <SectionHeading>11. Pembatasan akses dan penghapusan akun</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Kami dapat membatasi atau menangguhkan akses sesuai tingkat risikonya jika ada alasan yang dapat dijelaskan, seperti dugaan akses tanpa izin, penipuan pembayaran, pelanggaran atas aturan penggunaan, ancaman terhadap keamanan pengguna, atau perintah sah pihak berwenang. Untuk pelanggaran berat, kami dapat menghentikan akses. Kami memberi tahu alasan, cakupan tindakan, dan cara meminta peninjauan sepanjang diizinkan hukum. Jika diperlukan tindakan segera, kami memberi tahu Anda setelah akun aman.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Anda dapat meminta penghapusan akun Alerin dan membatalkannya dalam 30 hari kalender sejak prosesnya dimulai. Untuk bantuan, hubungi {EMAIL_LINK} selama masa tenggang. Jika tidak dibatalkan, akun dan data yang tercakup akan dihapus permanen setelah masa itu. Catatan yang wajib disimpan mengikuti <PrivacyCrossLink label="Kebijakan Privasi Alerin" />.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Email dan kata sandi yang sama dapat digunakan di Alerin dan Class Program. Anda masuk secara terpisah pada masing-masing platform. Menghapus akun Alerin hanya menghapus akun di Alerin. Penghapusan akun dan permintaan refund merupakan proses terpisah. Sesudah akun dihapus, Anda tetap dapat mengajukan klaim transaksi melalui email.
          </p>
        </section>

        {/* 12. Tanggung jawab dan perubahan ketentuan */}
        <section className="py-6 space-y-3">
          <SectionHeading>12. Tanggung jawab dan perubahan ketentuan</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Kami bertanggung jawab atas layanan yang diperjanjikan dan pemenuhan hak konsumen. Anda berhak memperoleh informasi yang benar, menyampaikan keluhan, serta meminta perbaikan, penggantian, pengembalian dana, atau ganti rugi sesuai keadaan dan hukum yang berlaku.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Untuk klaim kerugian, tanggung jawab masing-masing pihak ditentukan oleh penyebab kerugian dan hukum yang berlaku. Misalnya, jika sanksi akademik semata-mata timbul karena pengguna mengaku sebagai penulis karya orang lain, sanksi itu menjadi tanggung jawab pengguna. Klaim kehilangan keuntungan atau kerugian lanjutan dinilai berdasarkan hubungan langsung dengan pelanggaran dan ketentuan hukum. Pembatasan ini tidak menghapus tanggung jawab Alerin atas kesalahan atau kelalaiannya maupun hak konsumen yang dijamin hukum.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Ketentuan terbaru tersedia di Alerin. Kami memberitahukan perubahan yang memengaruhi hak atau kewajiban Anda melalui layanan atau email sebelum berlaku. Pesanan yang sudah disetujui mengikuti ketentuan saat pembelian, kecuali kedua pihak menyepakati perubahan atau hukum mewajibkannya.
          </p>
        </section>

        {/* 13. Hukum dan penyelesaian sengketa */}
        <section className="py-6 space-y-3">
          <SectionHeading>13. Hukum dan penyelesaian sengketa</SectionHeading>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Ketentuan ini tunduk pada hukum Republik Indonesia. Anda dapat meminta penyelesaian secara musyawarah melalui email pada Bagian 9. Anda juga berhak menghubungi otoritas, memilih penyelesaian melalui Badan Penyelesaian Sengketa Konsumen (BPSK), atau mengajukan perkara ke pengadilan yang berwenang sesuai hukum, termasuk di tempat kedudukan konsumen apabila berlaku.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            <strong className="font-bold text-slate-900">Layanan pengaduan konsumen pemerintah</strong> tersedia melalui Direktorat Jenderal Perlindungan Konsumen dan Tertib Niaga, Kementerian Perdagangan RI, di {SIMPKTN_LINK}.
          </p>
        </section>

        {/* 14. Identitas dan kontak Alerin */}
        <section className="py-6 space-y-2.5">
          <SectionHeading>14. Identitas dan kontak Alerin</SectionHeading>
          <p className="text-[13.5px] md:text-sm font-semibold text-slate-900">
            PT Zona Media Indonesia (Zona Media Group)
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Jl. Bandara Palmerah IV No. D-11B, Cemorokandang, Kec. Kedungkandang, Kota Malang, Jawa Timur 65139, Indonesia.
          </p>
          <p className="text-[13.5px] md:text-sm leading-7 text-slate-600">
            Email resmi Alerin untuk pengaduan, keluhan, pengembalian dana, dan permintaan terkait data pribadi adalah {EMAIL_LINK}.
          </p>
        </section>
      </div>
    </div>
  );
}
