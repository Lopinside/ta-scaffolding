# TA Scaffolding Extension

Extension Visual Studio Code untuk membantu pembuatan struktur file proyek secara otomatis (scaffolding).

## Fitur

- Generate scaffold dengan klik kanan folder
- Mendukung template REST API dan MVC
- Otomatis membuat file:
  - Controller
  - Service
  - Route
- Mendukung custom template melalui folder `.scaffold`
- Otomatis membuat file konfigurasi `scaffold.config.json`

## Cara Penggunaan

1. Klik kanan pada folder di Explorer
2. Pilih **Generate Scaffold**
3. Masukkan nama module (contoh: admin)
4. Pilih jenis template (REST API / MVC)
5. File akan otomatis dibuat

## Custom Template

User dapat membuat template sendiri dengan membuat folder:

.scaffold/

Kemudian mengedit file template sesuai kebutuhan.

## Author

Nama: (Isi nama kamu)