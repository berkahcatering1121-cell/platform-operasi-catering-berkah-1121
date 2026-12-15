import Modal from '@/components/ui/Modal'

export type LegalDoc = 'terms' | 'privacy'

const UPDATED = '15 Desember 2026'

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-5 text-[13.5px] font-extrabold text-ink">{children}</h3>
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-body">{children}</p>
}
function Li({ children }: { children: React.ReactNode }) {
  return <li className="text-[12.5px] leading-relaxed text-ink-body">{children}</li>
}

function Terms() {
  return (
    <div>
      <p className="text-[11.5px] text-ink-muted">Terakhir diperbarui: {UPDATED}</p>
      <P>
        Dokumen ini mengatur penggunaan aplikasi <b>Catering Berkah 1121 — Platform Operasi</b>, sebuah sistem
        internal untuk mengelola operasional, pembelian, penjualan, dan keuangan Catering Berkah 1121. Dengan masuk
        dan menggunakan aplikasi, Anda menyetujui ketentuan di bawah ini.
      </P>

      <H>1. Sifat Layanan</H>
      <P>
        Aplikasi ini bersifat <b>internal dan terbatas</b>, hanya untuk staf yang telah diberi akun dan hak akses oleh
        Catering Berkah 1121. Aplikasi tidak ditujukan untuk umum.
      </P>

      <H>2. Akun & Keamanan</H>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <Li>Akun diberikan oleh admin. Anda bertanggung jawab menjaga kerahasiaan ID dan kata sandi Anda.</Li>
        <Li>Semua aktivitas yang terjadi melalui akun Anda menjadi tanggung jawab Anda.</Li>
        <Li>Segera laporkan ke Super Admin bila akun Anda hilang, bocor, atau disalahgunakan.</Li>
      </ul>

      <H>3. Penggunaan yang Diperbolehkan</H>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <Li>Gunakan aplikasi hanya untuk keperluan pekerjaan di Catering Berkah 1121.</Li>
        <Li>Dilarang mengakses, menyalin, mengubah, atau menghapus data tanpa wewenang.</Li>
        <Li>Dilarang membagikan data ke pihak luar atau mencoba merusak/menembus sistem.</Li>
      </ul>

      <H>4. Kerahasiaan Data</H>
      <P>
        Seluruh data di dalam aplikasi — termasuk data keuangan, pelanggan, karyawan, pemasok, resep, dan HPP —
        adalah <b>informasi rahasia milik Catering Berkah 1121</b>. Anda dilarang menyebarkannya ke luar perusahaan
        tanpa izin tertulis.
      </P>

      <H>5. Keakuratan Data</H>
      <P>
        Anda bertanggung jawab atas keakuratan data yang Anda masukkan. Kesalahan input dapat memengaruhi perhitungan
        HPP, margin, laba rugi, dan laporan keuangan lainnya.
      </P>

      <H>6. Ketersediaan Layanan</H>
      <P>
        Layanan disediakan “sebagaimana adanya”. Dapat terjadi pemeliharaan atau gangguan teknis, dan kami tidak
        menjamin layanan selalu bebas dari gangguan atau kesalahan.
      </P>

      <H>7. Penghentian Akses</H>
      <P>
        Akses dapat dibatasi atau dicabut sewaktu-waktu, misalnya bila terjadi pelanggaran ketentuan ini atau bila
        Anda tidak lagi bekerja di Catering Berkah 1121.
      </P>

      <H>8. Perubahan Ketentuan</H>
      <P>
        Ketentuan ini dapat diperbarui dari waktu ke waktu. Dengan terus menggunakan aplikasi setelah pembaruan, Anda
        dianggap menyetujui ketentuan yang berlaku.
      </P>

      <H>9. Kontak</H>
      <P>Pertanyaan terkait ketentuan ini dapat disampaikan kepada admin atau Super Admin Catering Berkah 1121.</P>
    </div>
  )
}

function Privacy() {
  return (
    <div>
      <p className="text-[11.5px] text-ink-muted">Terakhir diperbarui: {UPDATED}</p>
      <P>
        Kebijakan ini menjelaskan bagaimana aplikasi <b>Catering Berkah 1121 — Platform Operasi</b> mengumpulkan,
        menggunakan, dan melindungi data di dalamnya.
      </P>

      <H>1. Data yang Dikumpulkan</H>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <Li>Data akun: ID pengguna, nama, peran, dan hak akses modul.</Li>
        <Li>Data operasional & keuangan yang diinput: penjualan, pembelian, gaji, biaya operasional, hutang, aset, petty cash, dan mutasi bank.</Li>
        <Li>Lampiran foto (mis. bukti/nota) yang Anda unggah.</Li>
        <Li>Data teknis seperlunya untuk menjalankan dan mengamankan layanan.</Li>
      </ul>

      <H>2. Penggunaan Data</H>
      <P>
        Data digunakan untuk menjalankan operasional dan pelaporan keuangan internal: menghitung HPP, margin, laba
        rugi, arus kas, rekonsiliasi bank, serta mengatur hak akses pengguna.
      </P>

      <H>3. Penyimpanan & Keamanan</H>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <Li>Data disimpan pada layanan basis data (Supabase) dengan kontrol akses berbasis peran (Row Level Security).</Li>
        <Li>Kata sandi disimpan dalam bentuk ter-enkripsi satu arah (hash) dan tidak dapat dilihat oleh siapa pun, termasuk admin.</Li>
        <Li>Akses data dibatasi sesuai izin modul masing-masing pengguna.</Li>
      </ul>

      <H>4. Siapa yang Dapat Mengakses</H>
      <P>
        Hanya staf berwenang sesuai perannya. Super Admin memiliki akses penuh untuk keperluan pengelolaan. Data
        <b> tidak dijual</b> dan tidak dibagikan ke pihak ketiga untuk tujuan pemasaran.
      </P>

      <H>5. Berbagi dengan Pihak Ketiga</H>
      <P>
        Data hanya diproses oleh penyedia infrastruktur (hosting dan basis data) sejauh diperlukan untuk menjalankan
        layanan, atau bila diwajibkan oleh hukum yang berlaku.
      </P>

      <H>6. Retensi Data</H>
      <P>
        Data disimpan selama diperlukan untuk kebutuhan operasional dan kepatuhan, lalu dapat diarsipkan atau dihapus
        sesuai kebijakan Catering Berkah 1121.
      </P>

      <H>7. Hak Anda</H>
      <P>
        Anda dapat meminta koreksi atau penghapusan data pribadi akun Anda dengan menghubungi Super Admin.
      </P>

      <H>8. Perubahan Kebijakan</H>
      <P>Kebijakan ini dapat diperbarui; tanggal pembaruan akan dicantumkan di atas.</P>

      <H>9. Kontak</H>
      <P>Pertanyaan terkait privasi dapat disampaikan kepada admin atau Super Admin Catering Berkah 1121.</P>
    </div>
  )
}

export default function LegalModal({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  return (
    <Modal
      open={doc !== null}
      onClose={onClose}
      wide
      title={doc === 'privacy' ? 'Kebijakan Privasi' : 'Ketentuan Layanan'}
      subtitle="Catering Berkah 1121 · Platform Operasi"
    >
      <div className="cb-scroll max-h-[66vh] overflow-y-auto pr-1">
        {doc === 'privacy' ? <Privacy /> : <Terms />}
      </div>
    </Modal>
  )
}
