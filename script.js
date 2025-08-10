// script.js

// Ambil elemen
const form = document.getElementById('form-transaksi');
const tanggalInput = document.getElementById('tanggal');
const keteranganInput = document.getElementById('keterangan');
const jenisInput = document.getElementById('jenis');
const jumlahInput = document.getElementById('jumlah');

const filterDari = document.getElementById('filter-dari');
const filterSampai = document.getElementById('filter-sampai');
const btnFilter = document.getElementById('btn-filter');
const btnReset = document.getElementById('btn-reset');

const tabelBody = document.querySelector('#tabel-transaksi tbody');
const totalPemasukanEl = document.getElementById('total-pemasukan');
const totalPengeluaranEl = document.getElementById('total-pengeluaran');
const saldoEl = document.getElementById('saldo');

let transaksi = [];

// Load data dari localStorage
function loadData() {
  const data = localStorage.getItem('transaksi');
  transaksi = data ? JSON.parse(data) : [];
}

// Simpan data ke localStorage
function saveData() {
  localStorage.setItem('transaksi', JSON.stringify(transaksi));
}

// Format angka ke Rp
function formatRp(angka) {
  return angka.toLocaleString('id-ID');
}

// Render tabel transaksi sesuai filter (opsional)
function renderTable(filtered = null) {
  const dataToShow = filtered || transaksi;
  tabelBody.innerHTML = '';

  if (dataToShow.length === 0) {
    tabelBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Tidak ada data</td></tr>`;
    updateSummary([]);
    return;
  }

  dataToShow.forEach((t, index) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${t.tanggal}</td>
      <td>${t.keterangan}</td>
      <td>${t.jenis}</td>
      <td>${formatRp(t.jumlah)}</td>
      <td><button onclick="hapusData(${index})">Hapus</button></td>
    `;

    tabelBody.appendChild(tr);
  });

  updateSummary(dataToShow);
}

// Update rekap pemasukan, pengeluaran, saldo
function updateSummary(data) {
  const totalPemasukan = data.filter(t => t.jenis === 'pemasukan').reduce((acc, cur) => acc + cur.jumlah, 0);
  const totalPengeluaran = data.filter(t => t.jenis === 'pengeluaran').reduce((acc, cur) => acc + cur.jumlah, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  totalPemasukanEl.textContent = formatRp(totalPemasukan);
  totalPengeluaranEl.textContent = formatRp(totalPengeluaran);
  saldoEl.textContent = formatRp(saldo);
}

// Tambah transaksi baru
form.addEventListener('submit', e => {
  e.preventDefault();

  const tanggal = tanggalInput.value;
  const keterangan = keteranganInput.value.trim();
  const jenis = jenisInput.value;
  const jumlah = Number(jumlahInput.value);

  if (!tanggal || !keterangan || !jenis || jumlah <= 0) {
    alert('Harap isi semua data dengan benar!');
    return;
  }

  transaksi.push({ tanggal, keterangan, jenis, jumlah });
  saveData();
  renderTable();

  form.reset();
});

// Hapus data transaksi
function hapusData(index) {
  if (confirm('Yakin ingin menghapus data ini?')) {
    transaksi.splice(index, 1);
    saveData();
    renderTable();
  }
}

// Filter data berdasarkan tanggal
btnFilter.addEventListener('click', () => {
  const dari = filterDari.value;
  const sampai = filterSampai.value;

  if (!dari && !sampai) {
    alert('Isi minimal satu tanggal filter!');
    return;
  }

  const filtered = transaksi.filter(t => {
    if (dari && sampai) {
      return t.tanggal >= dari && t.tanggal <= sampai;
    } else if (dari) {
      return t.tanggal >= dari;
    } else if (sampai) {
      return t.tanggal <= sampai;
    }
  });

  renderTable(filtered);
});

// Reset filter
btnReset.addEventListener('click', () => {
  filterDari.value = '';
  filterSampai.value = '';
  renderTable();
});

// Export laporan ke WhatsApp
function exportToWhatsApp() {
  if (transaksi.length === 0) {
    alert('Tidak ada data untuk dikirim!');
    return;
  }

  let message = 'Laporan Pembukuan:\n\n';

  transaksi.forEach(t => {
    message += `${t.tanggal} | ${t.keterangan} | ${t.jenis} | Rp${formatRp(t.jumlah)}\n`;
  });

  const totalPemasukan = transaksi.filter(t => t.jenis === 'pemasukan').reduce((acc, cur) => acc + cur.jumlah, 0);
  const totalPengeluaran = transaksi.filter(t => t.jenis === 'pengeluaran').reduce((acc, cur) => acc + cur.jumlah, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  message += `\nTotal Pemasukan: Rp${formatRp(totalPemasukan)}`;
  message += `\nTotal Pengeluaran: Rp${formatRp(totalPengeluaran)}`;
  message += `\nSaldo: Rp${formatRp(saldo)}`;

  // Encode message ke URL
  const encodedMessage = encodeURIComponent(message);
  // Nomor tujuan (ubah sesuai kebutuhan), contoh: Indonesia +62
  const phoneNumber = '62'; // kosong berarti user pilih sendiri

  const waUrl = phoneNumber
    ? `https://wa.me/${phoneNumber}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;

  window.open(waUrl, '_blank');
}

// Tambahkan tombol Export WA di bawah rekapitulasi
const summarySection = document.querySelector('.summary-section');
const btnExportWA = document.createElement('button');
btnExportWA.textContent = 'Kirim Laporan ke WhatsApp';
btnExportWA.style.marginTop = '15px';
btnExportWA.style.backgroundColor = '#25D366'; // warna hijau WA
btnExportWA.style.border = 'none';
btnExportWA.style.padding = '10px 15px';
btnExportWA.style.color = 'white';
btnExportWA.style.fontWeight = 'bold';
btnExportWA.style.borderRadius = '8px';
btnExportWA.style.cursor = 'pointer';

btnExportWA.addEventListener('click', exportToWhatsApp);
summarySection.appendChild(btnExportWA);

// Inisialisasi data dan tampilkan tabel
loadData();
renderTable();