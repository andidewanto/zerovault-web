document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pilih = (tombol) => $$('button', tombol.parentElement).forEach((b) => b.setAttribute('aria-pressed', b === tombol));

// Contoh obrolan
$$('.obrolan .pilih button').forEach((b) => b.onclick = () => { pilih(b); $('#siapa').textContent = b.textContent; });

// Petunjuk per sistem operasi
const pakaiOs = (os) => {
  pilih($(`[data-os=${os}]`));
  $$('[data-untuk]').forEach((el) => el.classList.toggle('tampil', el.dataset.untuk === os));
};
$$('[data-os]').forEach((b) => b.onclick = () => pakaiOs(b.dataset.os));

// Tombol salin perintah
$$('pre').forEach((pre) => {
  const baris = document.createElement('div'), salin = document.createElement('button');
  baris.className = 'baris'; salin.type = 'button'; salin.textContent = 'Salin';
  if (pre.dataset.untuk) { baris.dataset.untuk = pre.dataset.untuk; delete pre.dataset.untuk; }
  pre.replaceWith(baris); baris.append(pre, salin);
  salin.onclick = async () => {
    try { await navigator.clipboard.writeText(pre.textContent); salin.textContent = 'Tersalin'; }
    catch { getSelection().selectAllChildren(pre); salin.textContent = 'Terpilih'; }
    setTimeout(() => { salin.textContent = 'Salin'; }, 1800);
  };
});
const ua = navigator.userAgent;
pakaiOs(/Macintosh/.test(ua) ? 'mac' : /Linux/.test(ua) && !/Android/.test(ua) ? 'linux' : 'windows');

// Unduhan: isi berkas = garam (16) + iv (12) + ZIP terenkripsi AES-256-GCM
const form = $('#buka'), sandi = $('#sandi'), status = $('#status'), kirim = $('[type=submit]', form), lihat = $('.lihat');
const edisi = () => form.elements.edisi.value;
let info, tulisInfo = () => {};
$$('[name=edisi]', form).forEach((r) => r.onchange = () => { tulisInfo(); status.textContent = ''; });
fetch('unduhan/info.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : Promise.reject()).then((d) => {
  info = d;
  const tanggal = new Date(d.tanggal + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  tulisInfo = () => { $('#info').textContent = `Versi ${tanggal}, ukuran ${Math.round(d.edisi[edisi()].ukuran / 1048576)} MB.`; };
  tulisInfo();
}).catch(() => {});
lihat.onclick = () => {
  const buka = sandi.type === 'password';
  sandi.type = buka ? 'text' : 'password'; lihat.textContent = buka ? 'Tutup' : 'Lihat'; lihat.setAttribute('aria-pressed', buka);
};
form.onsubmit = async (e) => {
  e.preventDefault();
  if (!crypto.subtle) { status.textContent = 'Browser ini tidak bisa membuka file terkunci. Buka tautan ini di Chrome, Edge, Firefox, atau Safari terbaru.'; return; }
  const versi = edisi(), nama = `zerovault-${versi}.zip`;
  kirim.disabled = true; status.textContent = 'Mengambil file…';
  try {
    const r = await fetch(`unduhan/zerovault-${versi}.enc?v=${info?.edisi[versi].versi ?? ''}`);
    if (!r.ok) { throw new Error('ambil'); }
    const isi = new Uint8Array(await r.arrayBuffer());
    status.textContent = 'Memeriksa kata sandi…';
    const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(sandi.value.trim()), 'PBKDF2', false, ['deriveKey']);
    const kunci = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: isi.slice(0, 16), iterations: 600000 }, dasar, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    let zip;
    try { zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: isi.slice(16, 28) }, kunci, isi.slice(28)); }
    catch { status.textContent = 'Kata sandi salah. Cek huruf besar, tanda baca, dan spasinya, lalu coba lagi.'; sandi.focus(); sandi.select(); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([zip], { type: 'application/zip' })); a.download = nama;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    status.textContent = `Terbuka. ${nama} sedang disimpan ke folder unduhanmu.`;
  } catch { status.textContent = 'File tidak bisa diambil. Cek koneksi internetmu, lalu coba lagi.'; }
  finally { kirim.disabled = false; }
};
