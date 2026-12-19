<?php

namespace App\Enums;

/**
 * Jenis berkas wajib yang diunggah pendaftar pada formulir Program Reguler / IM Japan.
 */
enum DocumentType: string
{
    case Photo = 'photo';
    case Ktp = 'ktp';
    case Kk = 'kk';
    case Akta = 'akta';
    case Ijazah = 'ijazah';
    case ParentKtp = 'parent_ktp';
    case PaymentProof = 'payment_proof';

    public function label(): string
    {
        return match ($this) {
            self::Photo => 'Pas Foto Soft File (Background Merah)',
            self::Ktp => 'KTP Siswa',
            self::Kk => 'Kartu Keluarga (KK)',
            self::Akta => 'Akta Kelahiran',
            self::Ijazah => 'Ijazah SD s.d. Pendidikan Terakhir',
            self::ParentKtp => 'KTP Orang Tua / Wali',
            self::PaymentProof => 'Bukti Transfer Pendaftaran',
        };
    }

    public function hint(): string
    {
        return match ($this) {
            self::Photo => 'Pas foto rapi latar belakang merah dalam format soft file JPG atau PNG (maks. 5 MB).',
            self::Ktp => 'Foto atau scan KTP siswa asli, seluruh sisi terlihat jelas (JPG, PNG, atau PDF, maks. 5 MB).',
            self::Kk => 'Foto atau scan Kartu Keluarga yang memuat nama siswa (JPG, PNG, atau PDF, maks. 5 MB).',
            self::Akta => 'Foto atau scan Akta Kelahiran (JPG, PNG, atau PDF, maks. 5 MB).',
            self::Ijazah => 'Unggah Ijazah SD, SMP, SMA/SMK/MA hingga pendidikan terakhir (bisa 1 file PDF gabungan atau hingga 5 foto terpisah, maks. 5 MB/file).',
            self::ParentKtp => 'Foto atau scan KTP orang tua / wali (JPG, PNG, atau PDF, maks. 5 MB).',
            self::PaymentProof => 'Foto struk ATM, tangkapan layar m-Banking, atau PDF bukti transfer biaya pendaftaran (JPG, PNG, atau PDF, maks. 5 MB).',
        };
    }

    public function allowsPdf(): bool
    {
        return $this !== self::Photo;
    }

    public function allowsMultiple(): bool
    {
        return $this === self::Ijazah;
    }

    public function maxFiles(): int
    {
        return $this->allowsMultiple() ? 5 : 1;
    }

    public function acceptAttribute(): string
    {
        return $this->allowsPdf() ? 'image/jpeg,image/png,application/pdf' : 'image/jpeg,image/png';
    }

    /**
     * @return array{key: string, label: string, hint: string, accept: string, allows_pdf: bool, multiple: bool, max_files: int}
     */
    public function toMeta(): array
    {
        return [
            'key' => $this->value,
            'label' => $this->label(),
            'hint' => $this->hint(),
            'accept' => $this->acceptAttribute(),
            'allows_pdf' => $this->allowsPdf(),
            'multiple' => $this->allowsMultiple(),
            'max_files' => $this->maxFiles(),
        ];
    }
}
