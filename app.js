// ============================================
// TOKOIOS CATALOG SYSTEM - Fashion Demo
// ============================================

// Global variables
let companyData = {};
let kategoriData = [];
let produkData = [];
let kategoriAktif = 'semua';

// ============================================
// LOAD DATA DARI JSON
// ============================================
async function loadData() {
  try {
    console.log('🔄 Memulai load data...');
    
    const [companyRes, kategoriRes, produkRes] = await Promise.all([
      fetch('data/company.json'),
      fetch('data/kategori.json'),
      fetch('data/produk.json')
    ]);
    
    // Cek apakah response OK
    if (!companyRes.ok) throw new Error('company.json tidak ditemukan');
    if (!kategoriRes.ok) throw new Error('kategori.json tidak ditemukan');
    if (!produkRes.ok) throw new Error('produk.json tidak ditemukan');
    
    companyData = await companyRes.json();
    kategoriData = await kategoriRes.json();
    produkData = await produkRes.json();
    
    console.log('✅ Data loaded successfully');
    console.log(' Produk:', produkData.length, 'items');
    console.log('📂 Kategori:', kategoriData.length, 'items');
    console.log('🏢 Company:', companyData.nama);
    
  } catch (error) {
    console.error('❌ Error loading data:', error);
    console.error('Pastikan file JSON ada di folder data/');
  }
}

// ============================================
// RENDER KATEGORI
// ============================================
function renderKategori() {
  const container = document.getElementById('kategoriContainer');
  if (!container) {
    console.error('❌ Container kategori tidak ditemukan!');
    return;
  }
  
  console.log(' Rendering kategori...');
  
  let html = `
    <div class="kategori-card ${kategoriAktif === 'semua' ? 'active' : ''}" 
         onclick="filterKategori('semua')">
      <div class="kategori-icon">🛍️</div>
      <div class="kategori-name">Semua</div>
      <div class="kategori-count">${produkData.length} produk</div>
    </div>
  `;
  
  html += kategoriData.map(kat => `
    <div class="kategori-card ${kategoriAktif === kat.id ? 'active' : ''}" 
         onclick="filterKategori('${kat.id}')">
      <div class="kategori-icon">${kat.icon}</div>
      <div class="kategori-name">${kat.nama}</div>
      <div class="kategori-count">${kat.jumlah} produk</div>
    </div>
  `).join('');
  
  container.innerHTML = html;
  console.log('✅ Kategori rendered:', kategoriData.length + 1, 'cards');
}

// ============================================
// FILTER KATEGORI
// ============================================
function filterKategori(kategoriId) {
  console.log('🔍 Filter kategori:', kategoriId);
  kategoriAktif = kategoriId;
  renderKategori();
  
  if (kategoriId === 'semua') {
    renderProduk();
  } else {
    const filtered = produkData.filter(p => p.kategori === kategoriId);
    console.log(' Produk filtered:', filtered.length, 'items');
    renderProduk(filtered);
  }
}

// ============================================
// RENDER PRODUK
// ============================================
function renderProduk(produk = produkData) {
  const container = document.getElementById('produkContainer');
  if (!container) {
    console.error('❌ Container produk tidak ditemukan!');
    return;
  }
  
  console.log(' Rendering produk...');
  
  if (produk.length === 0) {
    container.innerHTML = '<p style="text-align:center;grid-column:1/-1;padding:2rem;color:var(--color-gray-600);">Tidak ada produk di kategori ini</p>';
    return;
  }
  
  container.innerHTML = produk.map(p => `
    <div class="produk-card">
      <div class="produk-image">
        <img src="${p.gambar}" alt="${p.nama}" loading="lazy" 
             onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=\\'placeholder-img\\'>Foto Produk</div>'">
      </div>
      <div class="produk-info">
        <div class="produk-kategori">${p.kategori}</div>
        <h4 class="produk-nama">${p.nama}</h4>
        <div class="produk-harga">
          <span class="harga">Rp ${formatRupiah(p.harga)}</span>
          <span class="harga-coret">Rp ${formatRupiah(p.harga_coret)}</span>
        </div>
        <div class="produk-moq">MOQ: ${p.moq} pcs</div>
        <button class="btn-detail" onclick="lihatDetail('${p.id}')">Lihat Detail</button>
      </div>
    </div>
  `).join('');
  
  console.log('✅ Produk rendered:', produk.length, 'cards');
}

// ============================================
// FORMAT RUPIAH
// ============================================
function formatRupiah(angka) {
  return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ============================================
// SETUP SEARCH
// ============================================
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) {
    console.error('❌ Search input tidak ditemukan!');
    return;
  }
  
  console.log(' Search setup complete');
  
  searchInput.addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase();
    const filtered = produkData.filter(p => 
      p.nama.toLowerCase().includes(keyword) ||
      p.kategori.toLowerCase().includes(keyword)
    );
    renderProduk(filtered);
  });
}

// Variabel untuk menyimpan produk yang sedang dilihat
let produkAktif = null;

// Lihat detail produk → buka modal
function lihatDetail(produkId) {
  const produk = produkData.find(p => p.id === produkId);
  if (!produk) {
    console.error('❌ Produk tidak ditemukan:', produkId);
    return;
  }
  
  produkAktif = produk;
  
  // Isi data ke modal
  document.getElementById('modalImg').src = produk.gambar;
  document.getElementById('modalImg').alt = produk.nama;
  document.getElementById('modalKategori').textContent = produk.kategori.toUpperCase();
  document.getElementById('modalNama').textContent = produk.nama;
  document.getElementById('modalHarga').textContent = 'Rp ' + formatRupiah(produk.harga);
  document.getElementById('modalHargaCoret').textContent = 'Rp ' + formatRupiah(produk.harga_coret);
  document.getElementById('modalDeskripsi').textContent = produk.deskripsi;
  document.getElementById('modalMOQ').textContent = produk.moq + ' pcs';
  document.getElementById('modalKategoriText').textContent = produk.kategori;
  
  // Tampilkan modal
  document.getElementById('productModal').classList.add('active');
  document.body.style.overflow = 'hidden'; // Disable scroll background
  
  console.log('️ Modal dibuka untuk:', produk.nama);
}

// Tutup modal
function closeModal() {
  document.getElementById('productModal').classList.remove('active');
  document.body.style.overflow = 'auto'; // Enable scroll kembali
  produkAktif = null;
}

// Order via WhatsApp dari modal
function orderViaWhatsApp() {
  if (!produkAktif) return;
  
  const pesan = `Halo, saya tertarik dengan produk:
- Nama: ${produkAktif.nama}
- Harga: Rp ${formatRupiah(produkAktif.harga)}
- MOQ: ${produkAktif.moq} pcs
- Kategori: ${produkAktif.kategori}

Apakah masih tersedia?`;
  
  const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(pesan)}`;
  window.open(waUrl, '_blank');
}

// Tutup modal saat klik di luar konten
document.addEventListener('click', (e) => {
  const modal = document.getElementById('productModal');
  if (e.target === modal) {
    closeModal();
  }
});

// Tutup modal dengan tombol ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

// ============================================
// INITIALIZE SAAT DOM LOADED
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 DOM loaded, starting app...');
  
  await loadData();
  
  if (produkData.length > 0 && kategoriData.length > 0) {
    renderKategori();
    renderProduk();
    setupSearch();
    console.log('✅ App initialized successfully');
  } else {
    console.error('❌ Data tidak lengkap, app tidak bisa diinitialize');
  }
});

// ============================================
// FAQ TOGGLE
// ============================================
function toggleFaq(element) {
  const faqItem = element.parentElement;
  const isActive = faqItem.classList.contains('active');
  
  // Tutup semua FAQ
  document.querySelectorAll('.faq-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Buka yang diklik jika sebelumnya tidak aktif
  if (!isActive) {
    faqItem.classList.add('active');
  }
}

// ============================================
// SCROLL ANIMATION
// ============================================
function setupScrollAnimation() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('section').forEach(section => {
    section.classList.add('fade-in');
    observer.observe(section);
  });
}

// Panggil saat DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(setupScrollAnimation, 100);
});

// ============================================
// FAQ TOGGLE - FIXED VERSION
// ============================================
function toggleFaq(element) {
  const faqItem = element.parentElement;
  const isActive = faqItem.classList.contains('active');
  
  console.log('🔍 FAQ clicked:', faqItem.querySelector('.faq-text').textContent);
  
  // Tutup semua FAQ terlebih dahulu
  document.querySelectorAll('.faq-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Jika yang diklik sebelumnya tidak aktif, buka sekarang
  if (!isActive) {
    faqItem.classList.add('active');
    console.log('✅ FAQ opened');
  } else {
    console.log('❌ FAQ closed');
  }
}