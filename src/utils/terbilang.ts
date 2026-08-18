/**
 * Konversi angka ke kalimat terbilang Bahasa Indonesia
 * Contoh: 250000 -> "Dua Ratus Lima Puluh Ribu Rupiah"
 */
export function terbilang(angka: number): string {
  if (isNaN(angka) || angka === 0) return 'Nol Rupiah';

  const bilangan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  function sebut(nominal: number): string {
    nominal = Math.floor(Math.abs(nominal));
    let hasil = '';

    if (nominal < 12) {
      hasil = ' ' + bilangan[nominal];
    } else if (nominal < 20) {
      hasil = sebut(nominal - 10) + ' Belas';
    } else if (nominal < 100) {
      hasil = sebut(Math.floor(nominal / 10)) + ' Puluh' + sebut(nominal % 10);
    } else if (nominal < 200) {
      hasil = ' Seratus' + sebut(nominal - 100);
    } else if (nominal < 1000) {
      hasil = sebut(Math.floor(nominal / 100)) + ' Ratus' + sebut(nominal % 100);
    } else if (nominal < 2000) {
      hasil = ' Seribu' + sebut(nominal - 1000);
    } else if (nominal < 1000000) {
      hasil = sebut(Math.floor(nominal / 1000)) + ' Ribu' + sebut(nominal % 1000);
    } else if (nominal < 1000000000) {
      hasil = sebut(Math.floor(nominal / 1000000)) + ' Juta' + sebut(nominal % 1000000);
    } else if (nominal < 1000000000000) {
      hasil = sebut(Math.floor(nominal / 1000000000)) + ' Miliar' + sebut(nominal % 1000000000);
    } else if (nominal < 1000000000000000) {
      hasil = sebut(Math.floor(nominal / 1000000000000)) + ' Triliun' + sebut(nominal % 1000000000000);
    }

    return hasil;
  }

  const hasilKonversi = sebut(angka).trim();
  return (hasilKonversi + ' Rupiah').replace(/\s+/g, ' ');
}

/**
 * Format angka ke format mata uang Rupiah
 * Contoh: 1500000 -> "Rp 1.500.000"
 */
export function formatRupiah(nominal: number | string): string {
  const num = typeof nominal === 'string' ? parseFloat(nominal.replace(/[^0-9.-]+/g, '')) || 0 : nominal;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format angka ribuan biasa tanpa 'Rp'
 * Contoh: 1500000 -> "1.500.000"
 */
export function formatAngka(nominal: number): string {
  return new Intl.NumberFormat('id-ID').format(nominal || 0);
}

/**
 * Parse string Rupiah/input ke numeric
 */
export function parseNominal(value: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
}

/**
 * Format tanggal YYYY-MM-DD ke format Indonesia (contoh: "18 Agustus 2026")
 */
export function formatTanggalIndo(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;

  const tahun = parts[0];
  const bulanIndex = parseInt(parts[1], 10) - 1;
  const hari = parseInt(parts[2], 10);

  const namaBulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  return `${hari} ${namaBulan[bulanIndex] || ''} ${tahun}`;
}

export function formatTanggalPendek(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateNoTransaksi(count: number, dateStr?: string): string {
  const date = dateStr ? new Date(dateStr) : new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const seq = String(count + 1).padStart(4, '0');
  return `TRX-${year}${month}-${seq}`;
}

export function generateNoKwitansi(count: number, dateStr?: string): string {
  const date = dateStr ? new Date(dateStr) : new Date();
  const year = date.getFullYear();
  const seq = String(count + 1).padStart(4, '0');
  return `KWT/${year}/${seq}`;
}
