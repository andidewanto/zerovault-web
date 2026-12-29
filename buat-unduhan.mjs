// Mengunci edisi Lite dan Lengkap dari versi terbaru ZeroVault untuk halaman ini: node buat-unduhan.mjs [folder-zerovault]
// Hanya isi commit terakhir yang diambil, jadi .env dan database tidak pernah ikut.
import { execFileSync } from 'node:child_process';
import { webcrypto as c } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const repo = resolve(process.argv[2] ?? new URL('../zerovault', import.meta.url).pathname);
const sandi = (process.env.ZV_SANDI ?? await new Promise((ok) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Kata sandi unduhan: ', (v) => { rl.close(); console.log(); ok(v); });
  rl._writeToOutput = () => {};
})).trim();
if (sandi.length < 12) { console.error('Kata sandi minimal 12 karakter.'); process.exit(1); }

const git = (...a) => execFileSync('git', ['-C', repo, ...a]).toString().trim();
const sementara = mkdtempSync(join(tmpdir(), 'zerovault-'));
const tujuan = new URL('unduhan/', import.meta.url);
mkdirSync(tujuan, { recursive: true });
const info = { tanggal: git('log', '-1', '--format=%cs'), edisi: {} };
try {
  for (const edisi of ['lite', 'lengkap']) {
    const berkas = join(sementara, edisi + '.zip');
    execFileSync('sh', [join(repo, 'buat-zip.sh'), edisi, berkas], { stdio: ['ignore', 'ignore', 'inherit'] });
    const zip = readFileSync(berkas);
    const garam = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
    const dasar = await c.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveKey']);
    const kunci = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: garam, iterations: 600000 }, dasar, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const isi = await c.subtle.encrypt({ name: 'AES-GCM', iv }, kunci, zip);
    writeFileSync(new URL(`zerovault-${edisi}.enc`, tujuan), Buffer.concat([garam, iv, Buffer.from(isi)]));
    info.edisi[edisi] = { versi: Buffer.from(iv).toString('hex').slice(0, 8), ukuran: zip.length };
    console.log(`Selesai: unduhan/zerovault-${edisi}.enc (${(zip.length / 1048576).toFixed(1)} MB, commit ${git('rev-parse', '--short', 'HEAD')})`);
  }
} finally { rmSync(sementara, { recursive: true, force: true }); }
writeFileSync(new URL('info.json', tujuan), JSON.stringify(info) + '\n');
