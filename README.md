# Halaman ZeroVault

Landing page dan unduhan [ZeroVault](https://andidewanto.github.io/zerovault-web/), catatan proyek untuk semua asisten AI di komputermu.

`unduhan/zerovault-lite.enc` dan `unduhan/zerovault-lengkap.enc` adalah ZIP yang dikunci dengan AES-256-GCM dan dibuka di browser. Kata sandinya dibagikan terpisah.

Memperbarui unduhan setelah ada commit baru di ZeroVault:

```
node buat-unduhan.mjs ../zerovault
```

Setelah mengubah `gaya.css` atau `halaman.js`, supaya browser tidak memakai salinan lama:

```
node versi.mjs
```
