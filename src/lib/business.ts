// Informasi bisnis yang tampil di situs publik (halaman pemesanan).
// GANTI nilai di bawah dengan data asli Catering Berkah 1121.
//
// Catatan: nomor WhatsApp & rekening di sini memang DITUJUKAN untuk dilihat
// pelanggan (untuk konfirmasi pesanan & transfer), jadi aman tampil publik.
export const BUSINESS = {
  name: 'Catering Berkah 1121',
  tagline: 'Masakan penuh berkah, untuk setiap momen berharga.',
  // Nomor WhatsApp admin, format internasional tanpa "+" atau spasi.
  // Contoh: 62 diikuti nomor tanpa angka 0 di depan.
  whatsapp: '6281234567890',
  // Rekening untuk pembayaran transfer.
  bank: {
    name: 'BCA',
    account: '1234567890',
    holder: 'Catering Berkah 1121',
  },
  // Opsional: URL gambar QRIS (kosongkan bila belum ada).
  qrisImageUrl: '',
}

/** Build a wa.me link with a prefilled message. */
export function waLink(message: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`
}
