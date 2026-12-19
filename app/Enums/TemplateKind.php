<?php

namespace App\Enums;

/**
 * Jenis dokumen template PDF resmi LPK Saitama yang dikelola dinamis oleh admin.
 */
enum TemplateKind: string
{
    case Terms = 'terms';
    case Statement = 'statement';

    public function label(): string
    {
        return match ($this) {
            self::Terms => 'Syarat & Ketentuan Siswa',
            self::Statement => 'Surat Pernyataan Siswa Baru',
        };
    }

    public function defaultTitle(): string
    {
        return match ($this) {
            self::Terms => 'Syarat dan Ketentuan Siswa LPK Saitama',
            self::Statement => 'Surat Pernyataan Siswa Baru LPK Saitama',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Terms => 'Tampil sebagai pratinjau wajib di halaman /syarat-dan-ketentuan dan langkah 4 formulir pendaftaran.',
            self::Statement => 'Template resmi yang diunduh calon siswa untuk dicetak dan ditandatangani bermaterai bersama orang tua/wali.',
        };
    }
}
