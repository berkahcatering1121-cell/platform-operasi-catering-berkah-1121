// Informasi bisnis yang tampil di situs publik (halaman pemesanan).
//
// Catatan: nomor WhatsApp di sini memang DITUJUKAN untuk dilihat pelanggan
// (untuk konfirmasi pesanan), jadi aman tampil publik.
export const BUSINESS = {
  name: 'Catering Berkah 1121',
  tagline: 'Masakan penuh berkah, untuk setiap momen berharga.',
  // Nomor WhatsApp admin, format internasional tanpa "+" atau spasi.
  whatsapp: '6285891214141',

  // Pembayaran online akan menggunakan Xendit. Selama integrasi Xendit belum
  // aktif, link pembayaran dikirim admin manual via WhatsApp setelah konfirmasi.
  onlinePaymentReady: false,
  paymentProvider: 'Xendit',

  // Pelanggan wajib login (daftar) sebelum memesan. Set false untuk mengizinkan
  // pemesanan tanpa akun (checkout sebagai tamu).
  requireLoginToOrder: true,
}

/** Build a wa.me link with a prefilled message. */
export function waLink(message: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`
}
