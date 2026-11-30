// Terapkan tema tersimpan sebelum halaman tampil.
try {
  if (localStorage.getItem('mz-theme') === 'light') document.body.classList.add('light-mode');
} catch (e) {
  // Tanpa penyimpanan, biarkan tema gelap sebagai nilai awal.
}
