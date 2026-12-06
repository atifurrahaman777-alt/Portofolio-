// Terapkan tema tersimpan sebelum halaman tampil.
// Bengkel memakai kertas terang sebagai bawaan; gelap hanya jika dipilih.
try {
  if (localStorage.getItem('mz-theme') !== 'dark') document.body.classList.add('light-mode');
} catch (e) {
  document.body.classList.add('light-mode');
}
