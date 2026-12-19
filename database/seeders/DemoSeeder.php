<?php

namespace Database\Seeders;

use App\Enums\ApplicationStatus;
use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\Batch;
use App\Models\TermsDocument;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Data pendaftar contoh untuk pengembangan lokal (JANGAN jalankan di production).
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->first();
        $batch = Batch::query()->open()->ordered()->first() ?? Batch::factory()->create();
        $terms = TermsDocument::active();

        $regions = DB::table('indonesia_villages as v')
            ->join('indonesia_districts as d', 'd.code', '=', 'v.district_code')
            ->join('indonesia_cities as c', 'c.code', '=', 'd.city_code')
            ->join('indonesia_provinces as p', 'p.code', '=', 'c.province_code')
            ->select([
                'p.code as province_code',
                'c.code as city_code',
                'd.code as district_code',
                'v.code as village_code',
            ])
            ->inRandomOrder()
            ->limit(25)
            ->get();

        $statuses = [
            ApplicationStatus::Submitted,
            ApplicationStatus::Submitted,
            ApplicationStatus::Submitted,
            ApplicationStatus::InReview,
            ApplicationStatus::InReview,
            ApplicationStatus::Accepted,
            ApplicationStatus::Rejected,
        ];

        $sampleJpeg = self::sampleJpeg();

        for ($i = 0; $i < 25; $i++) {
            $status = $statuses[$i % count($statuses)];
            $region = $regions->get($i);

            $overrides = [
                'batch_id' => $batch->id,
                'status' => $status,
                'terms_document_id' => $terms?->id,
            ];

            if ($region !== null) {
                $overrides['province_code'] = (string) $region->province_code;
                $overrides['city_code'] = (string) $region->city_code;
                $overrides['district_code'] = (string) $region->district_code;
                $overrides['village_code'] = (string) $region->village_code;
            }

            if ($i % 5 === 0) {
                $overrides['has_scar'] = true;
                $overrides['scar_note'] = 'Bekas luka jahitan kecil 2 cm di lutut kanan (kecelakaan sepeda 2019).';
            }

            if ($i % 7 === 0) {
                $overrides['has_cavities'] = true;
                $overrides['cavities_note'] = '1 gigi geraham kanan bawah sedang dalam proses tambal.';
            }

            $application = Application::factory()->create($overrides);

            foreach (DocumentType::cases() as $type) {
                $path = sprintf('berkas/%s/%s-demo.jpg', $application->ulid, $type->value);
                Storage::disk('local')->put($path, $sampleJpeg);

                $application->documents()->create([
                    'type' => $type,
                    'path' => $path,
                    'original_name' => "{$type->value}-demo.jpg",
                    'mime' => 'image/jpeg',
                    'size_bytes' => strlen($sampleJpeg),
                ]);
            }

            $application->statusLogs()->create([
                'from_status' => null,
                'to_status' => ApplicationStatus::Submitted,
                'changed_by' => null,
                'note' => 'Formulir dikirim oleh peserta.',
                'created_at' => $application->submitted_at,
            ]);

            if ($status !== ApplicationStatus::Submitted) {
                $application->statusLogs()->create([
                    'from_status' => ApplicationStatus::Submitted,
                    'to_status' => $status,
                    'changed_by' => $admin?->id,
                    'note' => match ($status) {
                        ApplicationStatus::InReview => 'Bukti transfer sudah diterima, menunggu pengecekan berkas fisik.',
                        ApplicationStatus::Accepted => 'Lolos verifikasi awal & pembayaran terkonfirmasi.',
                        ApplicationStatus::Rejected => 'Kondisi fisik belum memenuhi standar IM Japan.',
                    },
                    'created_at' => $application->submitted_at->addHours(6),
                ]);
            }
        }

        $this->command?->info('25 pendaftar contoh beserta berkas berhasil dibuat.');
    }

    private static function sampleJpeg(): string
    {
        $image = imagecreatetruecolor(240, 320);
        $bg = imagecolorallocate($image, 238, 244, 251);
        $accent = imagecolorallocate($image, 21, 64, 106);

        if ($bg !== false && $accent !== false) {
            imagefilledrectangle($image, 0, 0, 240, 320, $bg);
            imagefilledrectangle($image, 30, 40, 210, 280, $accent);
        }

        ob_start();
        imagejpeg($image, null, 75);

        return (string) ob_get_clean();
    }
}
