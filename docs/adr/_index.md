# Index Architecture Decision Record (ADR)

Daftar keputusan arsitektur (`ADR-*`).

| ID | Keputusan | Status | Requirement | Tanggal |
|---|---|---|---|---|
| [ADR-018](ADR-018-arsitektur-payroll-batch2-3.md) | Arsitektur Payroll & Kompensasi Batch 2 & 3 (`305`, `306`, `301`, `307`, `302`) | diterima | DES-032 | 2026-12-11 |
| [ADR-017](ADR-017-arsitektur-payroll-batch1.md) | Arsitektur Payroll & Kompensasi Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS) | diterima | DES-031 | 2026-12-11 |
| [ADR-016](ADR-016-kenaikan-jabatan-dan-notifikasi.md) | Arsitektur Menu Kenaikan Jabatan (Otomatis/Manual + Kode Warna) & Sistem Notifikasi | diterima | DES-030 | 2026-12-10 |
| [ADR-015](ADR-015-python-worker-redis-storage-mode.md) | Python Worker + Redis Cache/Queue & Storage Mode (`standalone` Disk Stream vs `kube` S3) | diterima | DES-026 | 2026-12-09 |
| [ADR-014](ADR-014-email-password-import-excel-multi-logo.md) | Pengiriman Password Email (Fallback Default), Ekstensi Skema Pegawai, Import Excel 2-Tahap, & Multi-Logo Perusahaan | diterima | DES-025 | 2026-12-09 |
| [ADR-013](ADR-013-multi-level-approval-departemen.md) | Multi-Level Approval Berbasis Hierarki Jabatan Per Departemen | diterima | DES-023 | 2026-12-09 |
| [ADR-001](ADR-001-frontend-auth-i18n-architecture.md) | Arsitektur Frontend, Autentikasi Cookie/Bearer, & i18n Terpusat | diterima | REQ-001 | 2026-12-02 |
| [ADR-002](ADR-002-pemisahan-enum-permission-ke-data.md) | Pemisahan Enum & Katalog User Permission ke Folder `src/data/` | diterima | DES-003 | 2026-12-02 |
| [ADR-003](ADR-003-rbac-master-lepas-actions-dan-user-override.md) | Pelepasan Ikatan `actions` pada Master Permission dan Dukungan User-Level Permission Override | diterima | DES-005 | 2026-12-03 |
| [ADR-004](ADR-004-bundle-executable-dan-dev-runner.md) | Bundle Executable Lintas OS (Windows & Linux) dan Dev Runner Terpadu | diterima | ARC-007 | 2026-12-04 |
| [ADR-005](ADR-005-mode-sistem-dan-kuota-user.md) | Mode Sistem (Standalone vs SaaS) & Pembatasan Kuota User Admin | diterima | ARC-008 | 2026-12-06 |
| [ADR-006](ADR-006-arsitektur-absensi-batch1.md) | Arsitektur Modul Absensi Batch 1 (`401`, `402`, `406`) | diterima | ARC-009 | 2026-12-06 |
| [ADR-007](ADR-007-arsitektur-absensi-batch2.md) | Arsitektur Modul Absensi Batch 2 (`403`, `404`, `405`) | diterima | ARC-010 | 2026-12-06 |
| [ADR-008](ADR-008-arsitektur-pengaturan-kepegawaian-laporan.md) | Arsitektur Modul Pengaturan (`500`), Kepegawaian (`100`), & Laporan Absensi (`802`) | diterima | ARC-011 | 2026-12-06 |
| [ADR-009](ADR-009-arsitektur-dashboard-summary.md) | Arsitektur Endpoint Agregasi Dashboard Summary | diterima | ARC-012 | 2026-12-06 |
| [ADR-010](ADR-010-sinkronisasi-pegawai-dan-akun-user.md) | Sinkronisasi Tambah Pegawai, Pembuatan Akun User, & Validasi Kuota Atomik | diterima | ARC-013 | 2026-12-06 |
| [ADR-011](ADR-011-lokasi-map-geofence-wfa-wfh.md) | Arsitektur Map Lokasi Kerja, Geofence Haversine, Multi-Lokasi Pegawai, & WFA/WFH | diterima | REQ-002 | 2026-12-06 |
| [ADR-012](ADR-012-approval-berbasis-jabatan-dan-shift-saya.md) | Approval Berbasis Jabatan (`MasterPosition`), Pengaturan Approval, & Isolasi Jadwal Shift Saya | diterima | DES-019 | 2026-12-08 |
