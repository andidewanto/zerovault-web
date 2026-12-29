// Menandai gaya.css dan halaman.js dengan sidik isinya di index.html, supaya browser tidak memakai salinan lama.
// Jalankan setelah mengubah salah satunya: node versi.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const berkas = (nama) => new URL(nama, import.meta.url);
let html = readFileSync(berkas('index.html'), 'utf8');
for (const nama of ['gaya.css', 'halaman.js']) {
  const sidik = createHash('sha256').update(readFileSync(berkas(nama))).digest('hex').slice(0, 8);
  html = html.replace(new RegExp(`"${nama.replace('.', '\\.')}(\\?v=\\w+)?"`), `"${nama}?v=${sidik}"`);
}
writeFileSync(berkas('index.html'), html);
