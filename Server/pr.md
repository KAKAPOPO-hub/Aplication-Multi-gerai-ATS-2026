# Backend Development Roadmap — KosD

## 1. Struktur Git Branch

| Branch | Tanggung Jawab |
|---|---|
| `main` | Versi stabil aplikasi |
| `dev` | Integrasi dan pengujian seluruh fitur |
| `fitur-auth` | Login, Register, JWT, Authentication Middleware, Role Middleware |
| `fitur-post` | CRUD Properti Kos dan Kamar |
| `fitur-rental` | Pengajuan penyewaan dan pengelolaan penghuni |
| `fitur-transaction` | Tagihan dan pembayaran |
| `fitur-management` | Pengaduan, kategori, fasilitas, dan administrasi |

## 2. Status Fitur yang Sudah Dikerjakan

### Auth — `fitur-auth`
- [x] Register
- [x] Login
- [x] JWT Authentication
- [x] Authentication Middleware
- [x] Role Middleware

### Property & Rooms — `fitur-post`
- [x] Create Property
- [x] Get My Properties
- [x] Get Property By ID
- [x] Update Property
- [x] Delete Property
- [x] Create Room
- [x] Get My Rooms
- [x] Get Room By ID
- [x] Update Room
- [x] Delete Room

Catatan: Status implementasi perlu diverifikasi kembali melalui kode dan pengujian Postman.

## 3. Fitur yang Belum Dikerjakan

### A. Rental — `fitur-rental`

**Rental Applications**
- [ ] Create Application
- [ ] Get My Applications
- [ ] Get Owner Applications
- [ ] Update Application Status (Approve / Reject)
- [ ] Cancel Application

**Tenancies**
- [ ] Get My Tenancy
- [ ] Get Owner Tenancies
- [ ] Create Tenancy
- [ ] Update Tenancy
- [ ] Complete Tenancy

### B. Transaction — `fitur-transaction`

**Bills**
- [ ] Create Bill
- [ ] Get My Bills
- [ ] Get Owner Bills
- [ ] Get Bill By ID
- [ ] Update Bill
- [ ] Delete Bill

**Payments**
- [ ] Create Payment
- [ ] Get My Payments
- [ ] Get Owner Payments
- [ ] Verify Payment
- [ ] Reject Payment

### C. Management — `fitur-management`

**Complaints**
- [ ] Create Complaint
- [ ] Get My Complaints
- [ ] Get Owner Complaints
- [ ] Update Complaint Status
- [ ] Respond Complaint

**Categories**
- [ ] Create Category
- [ ] Get Categories
- [ ] Update Category
- [ ] Delete Category

**Facilities**
- [ ] Create Facility
- [ ] Get Facilities
- [ ] Update Facility
- [ ] Delete Facility

**Property Facilities**
- [ ] Add Facility To Property
- [ ] Get Property Facilities
- [ ] Remove Facility From Property

**Admin**
- [ ] Get All Users
- [ ] Get User By ID
- [ ] Update User Role
- [ ] Delete User

## 4. Integrasi dan Pengujian — `dev`

- [ ] Integrasi seluruh feature branch ke `dev`
- [ ] Pengujian endpoint menggunakan Postman
- [ ] Pengujian autentikasi dan hak akses berdasarkan role
- [ ] Pengujian relasi antar tabel
- [ ] Pengujian validasi input
- [ ] Perbaikan bug
- [ ] Memastikan seluruh fitur berjalan bersama

## 5. Finalisasi — `main`

- [ ] Pastikan seluruh fitur utama selesai
- [ ] Pastikan tidak ada error kritis
- [ ] Merge `dev` ke `main`
- [ ] Siapkan backend untuk integrasi Flutter

## 6. Alur Git

1. Buat atau pindah ke feature branch yang sesuai.
2. Kerjakan fitur pada branch tersebut.
3. Lakukan commit setelah pekerjaan selesai.
4. Push branch ke repository GitHub.
5. Buat Pull Request menuju `dev`.
6. Lakukan pengujian setelah integrasi.
7. Jika sudah stabil, merge `dev` ke `main`.

## Catatan Pengembangan

- Gunakan schema database yang sudah tersedia.
- Jangan membuat tabel baru tanpa kebutuhan yang jelas.
- Gunakan Authentication Middleware dan Role Middleware pada endpoint yang membutuhkan autentikasi.
- Pastikan Owner hanya dapat mengakses properti, kamar, tagihan, dan data penghuni miliknya sendiri.
- Pastikan User hanya dapat mengakses data miliknya sendiri.
- Jangan menghapus data yang masih memiliki relasi transaksi atau riwayat penyewaan.
- Pertahankan struktur folder dan pola coding project yang sudah digunakan.