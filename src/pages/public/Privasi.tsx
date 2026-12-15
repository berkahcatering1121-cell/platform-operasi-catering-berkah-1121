import { H, LegalShell, Li, P, Ul } from './LegalShell'

export default function Privasi() {
  return (
    <LegalShell title="Kebijakan Privasi">
      <P>
        Kebijakan Privasi ini menjelaskan bagaimana <b>Catering Berkah 1121</b> mengumpulkan, menggunakan, dan
        melindungi data Anda ketika memesan melalui aplikasi.
      </P>

      <H>1. Data yang Kami Kumpulkan</H>
      <Ul>
        <Li>Data pemesan: nama, nomor WhatsApp/telepon, dan alamat pengiriman.</Li>
        <Li>Detail pesanan: menu, jumlah, tanggal acara, jam, dan catatan.</Li>
        <Li>Bukti pembayaran yang Anda unggah (bila memilih transfer).</Li>
      </Ul>

      <H>2. Penggunaan Data</H>
      <P>
        Data digunakan semata-mata untuk memproses dan mengantar pesanan Anda, menghubungi Anda terkait konfirmasi,
        serta keperluan administrasi dan pembukuan Catering Berkah 1121.
      </P>

      <H>3. Penyimpanan & Keamanan</H>
      <Ul>
        <Li>Data pesanan disimpan pada layanan basis data (Supabase) dengan kontrol akses berbasis peran (Row Level Security).</Li>
        <Li>Hanya staf berwenang yang dapat melihat data pesanan untuk keperluan pemrosesan.</Li>
        <Li>Bukti pembayaran disimpan secara privat dan hanya diakses staf berwenang.</Li>
      </Ul>

      <H>4. Berbagi dengan Pihak Ketiga</H>
      <P>
        Kami <b>tidak menjual</b> data Anda. Data hanya diproses oleh penyedia infrastruktur (hosting & basis data)
        sejauh diperlukan untuk menjalankan layanan, atau bila diwajibkan oleh hukum yang berlaku.
      </P>

      <H>5. Retensi Data</H>
      <P>
        Data pesanan disimpan selama diperlukan untuk kebutuhan operasional, layanan purnajual, dan pembukuan, lalu
        dapat diarsipkan atau dihapus sesuai kebijakan kami.
      </P>

      <H>6. Hak Anda</H>
      <P>
        Anda dapat meminta koreksi atau penghapusan data pribadi Anda dengan menghubungi kami melalui WhatsApp resmi.
      </P>

      <H>7. Perubahan Kebijakan</H>
      <P>Kebijakan ini dapat diperbarui; tanggal pembaruan akan dicantumkan di halaman ini.</P>

      <H>8. Kontak</H>
      <P>Pertanyaan terkait privasi dapat disampaikan melalui WhatsApp resmi Catering Berkah 1121.</P>
    </LegalShell>
  )
}
