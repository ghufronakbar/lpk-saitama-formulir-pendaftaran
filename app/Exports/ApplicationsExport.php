<?php

namespace App\Exports;

use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Support\ApplicationFilters;
use App\Support\Region;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithCustomChunkSize;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Events\AfterSheet;
use Maatwebsite\Excel\Events\BeforeSheet;
use PhpOffice\PhpSpreadsheet\Cell\Cell;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Cell\DefaultValueBinder;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

/**
 * Export pendaftar Program IM Japan ke .xlsx sesuai filter aktif.
 *
 * @implements WithMapping<Application>
 */
class ApplicationsExport extends DefaultValueBinder implements FromQuery, ShouldAutoSize, WithColumnFormatting, WithColumnWidths, WithCustomChunkSize, WithCustomValueBinder, WithEvents, WithHeadings, WithMapping, WithStyles, WithTitle
{
    public const MAX_ROWS = 5000;

    private const DATETIME = 'dd/mm/yyyy hh:mm';

    private const TEXT = '@';

    private const WIDE = 30;

    private const EXTRA_WIDE = 38;

    private int $rowNumber = 0;

    public function __construct(private readonly ApplicationFilters $filters) {}

    /**
     * @return list<array{0: string, 1: string|null, 2: int|null}>
     */
    public static function dataColumns(): array
    {
        $columns = [
            ['No', null, null],
            ['No. Pendaftaran', null, null],
            ['Angkatan', null, null],
            ['Status', null, null],
            ['Tanggal Daftar', self::DATETIME, null],
            ['Nama Lengkap', null, null],
            ['No. HP / WA', self::TEXT, null],
            ['Email Aktif', null, null],
            ['Nama Orang Tua / Wali', null, null],
            ['No. Telp. Orang Tua / Wali', self::TEXT, null],
            ['Pekerjaan Orang Tua / Wali', null, null],
            ['Tempat Lahir', null, null],
            ['Tanggal Lahir', 'dd/mm/yyyy', null],
            ['Usia', '0', null],
            ['Jenis Kelamin', null, null],
            ['Menikah', null, null],
            ['Agama', null, null],
            ['Golongan Darah', null, null],
            ['Media Sosial (FB/IG/Twitter)', null, null],
            ['Alamat Lengkap', null, self::EXTRA_WIDE],
            ['Desa/Kelurahan', null, null],
            ['Kecamatan', null, null],
            ['Kabupaten/Kota', null, null],
            ['Provinsi', null, null],
            ['Penglihatan', null, null],
            ['Tangan Dominan', null, null],
            ['Tinggi Badan (cm)', '0', null],
            ['Berat Badan (kg)', '0.0', null],
            ['Lingkar Pinggang (cm)', '0', null],
            ['Minum Beralkohol', null, null],
            ['Merokok', null, null],
        ];

        foreach (Application::HEALTH_QUESTIONS as $question) {
            $columns[] = [$question['short'], null, null];
            $columns[] = ['Keterangan '.$question['short'], null, self::WIDE];
        }

        return [
            ...$columns,
            ['Riwayat Pendidikan', null, self::EXTRA_WIDE],
            ['Hobi', null, self::WIDE],
            ['Pernah ke Jepang / Visa', null, self::WIDE],
            ['Alasan / Motivasi IM Japan', null, self::EXTRA_WIDE],
            ['Pengalaman Kerja', null, self::EXTRA_WIDE],
            ['Kontak Darurat', null, self::EXTRA_WIDE],
            ['Versi S&K Disetujui', null, null],
        ];
    }

    /**
     * @return Builder<Application>
     */
    public function query(): Builder
    {
        return $this->filters->apply(
            Application::query()->with(['batch', 'documents', 'termsDocument', ...Application::REGION_RELATIONS]),
        );
    }

    public function chunkSize(): int
    {
        return 500;
    }

    public function title(): string
    {
        return 'Pendaftar IM Japan';
    }

    /**
     * @return list<string>
     */
    public function headings(): array
    {
        return [
            ...array_column(self::dataColumns(), 0),
            ...array_map(fn (DocumentType $type) => 'Berkas '.$type->label(), DocumentType::cases()),
        ];
    }

    /**
     * @param  Application  $application
     * @return list<string|int|float|null>
     */
    public function map($application): array
    {
        $groupedDocs = $application->documents->groupBy(fn (ApplicationDocument $document) => $document->type->value);

        $healthValues = [];

        foreach (Application::HEALTH_QUESTIONS as $question) {
            $healthValues[] = self::yesNo((bool) $application->getAttribute($question['flag']));
            $healthValues[] = $application->getAttribute($question['note']);
        }

        $educationsText = implode("\n", array_map(
            fn (array $row) => "{$row['start_period']} - {$row['end_period']}: {$row['school_name']}",
            $application->educations,
        ));

        $workText = implode("\n", array_map(
            fn (array $row) => "{$row['start_period']} - {$row['end_period']}: {$row['detail']}",
            $application->work_experiences ?? [],
        ));

        $emergencyText = implode("\n", array_map(
            fn (array $row) => "{$row['name']} ({$row['relation']}, {$row['age']} th) - {$row['phone']}",
            $application->emergency_contacts,
        ));

        return [
            ++$this->rowNumber,
            $application->referenceNumber(),
            $application->batch?->fullLabel(),
            $application->status->label(),
            self::excelDate($application->submitted_at),
            $application->full_name,
            $application->phone,
            $application->email,
            $application->parent_name,
            $application->parent_phone,
            $application->parent_occupation,
            $application->birth_place,
            self::excelDate($application->birth_date),
            $application->birth_date->age,
            $application->gender->label(),
            self::yesNo($application->is_married),
            $application->religion->label(),
            $application->blood_type?->label(),
            $application->social_media,
            $application->address,
            self::regionName($application->getRelationValue('village')),
            self::regionName($application->getRelationValue('district')),
            self::regionName($application->getRelationValue('city')),
            self::regionName($application->getRelationValue('province')),
            $application->vision_status->label(),
            $application->dominant_hand->label(),
            $application->height_cm,
            (float) $application->weight_kg,
            $application->waist_cm,
            self::yesNo($application->drinks_alcohol),
            self::yesNo($application->smokes),
            ...$healthValues,
            $educationsText,
            $application->hobbies,
            $application->japan_visit_history,
            $application->motivation,
            $workText === '' ? null : $workText,
            $emergencyText,
            $application->termsDocument !== null
                ? ($application->termsDocument->version_label ?? $application->termsDocument->title)
                : null,
            ...array_map(function (DocumentType $type) use ($application, $groupedDocs) {
                $docs = $groupedDocs->get($type->value);

                if ($docs === null || $docs->isEmpty()) {
                    return null;
                }

                if ($docs->count() === 1) {
                    /** @var ApplicationDocument $first */
                    $first = $docs->first();

                    return route('dashboard.applications.documents.show', [
                        'application' => $application->ulid,
                        'document' => $first->id,
                    ]);
                }

                // Multi-file (mis. beberapa foto ijazah): encode jumlah + link halaman detail.
                return 'MULTI|'.$docs->count().'|'.route('dashboard.applications.show', $application->ulid);
            }, DocumentType::cases()),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function columnFormats(): array
    {
        $formats = [];

        foreach (self::dataColumns() as $index => [, $format]) {
            if ($format !== null) {
                $formats[Coordinate::stringFromColumnIndex($index + 1)] = $format;
            }
        }

        return $formats;
    }

    /**
     * @return array<string, int>
     */
    public function columnWidths(): array
    {
        $widths = [];

        foreach (self::dataColumns() as $index => [, , $width]) {
            if ($width !== null) {
                $widths[Coordinate::stringFromColumnIndex($index + 1)] = $width;
            }
        }

        return $widths;
    }

    /**
     * @return array<int|string, array<string, mixed>>
     */
    public function styles(Worksheet $sheet): array
    {
        $styles = [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '15406A']],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            ],
        ];

        foreach (array_keys($this->columnWidths()) as $column) {
            $styles["{$column}:{$column}"] = ['alignment' => ['wrapText' => true]];
        }

        return $styles;
    }

    /**
     * @return array<class-string, callable>
     */
    public function registerEvents(): array
    {
        return [
            BeforeSheet::class => function (BeforeSheet $event) {
                $event->sheet->getDelegate()->getParent()?->getDefaultStyle()
                    ->getAlignment()->setVertical(Alignment::VERTICAL_TOP);
            },
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $lastRow = max(1, $sheet->getHighestDataRow());
                $lastColumn = Coordinate::stringFromColumnIndex(count($this->headings()));

                $sheet->freezePane('A2');
                $sheet->setAutoFilter("A1:{$lastColumn}{$lastRow}");

                $firstLinkIndex = count(self::dataColumns()) + 1;
                $firstLink = Coordinate::stringFromColumnIndex($firstLinkIndex);

                foreach (range(0, count(DocumentType::cases()) - 1) as $offset) {
                    $column = Coordinate::stringFromColumnIndex($firstLinkIndex + $offset);

                    for ($row = 2; $row <= $lastRow; $row++) {
                        $cell = $sheet->getCell("{$column}{$row}");
                        $raw = $cell->getValue();

                        if (is_string($raw) && str_starts_with($raw, 'MULTI|')) {
                            [, $count, $url] = explode('|', $raw, 3);
                            $cell->setValueExplicit("{$count} file (lihat detail)", DataType::TYPE_STRING);
                            $cell->getHyperlink()->setUrl($url);
                        } elseif (is_string($raw) && $raw !== '') {
                            $cell->setValueExplicit('Buka', DataType::TYPE_STRING);
                            $cell->getHyperlink()->setUrl($raw);
                        }
                    }
                }

                if ($lastRow > 1) {
                    $sheet->getStyle("{$firstLink}2:{$lastColumn}{$lastRow}")->getFont()
                        ->setUnderline(true)->getColor()->setRGB('0563C1');
                }
            },
        ];
    }

    public function bindValue(Cell $cell, mixed $value): bool
    {
        if (is_string($value)) {
            $cell->setValueExplicit($value, DataType::TYPE_STRING);

            if ($value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                $cell->getStyle()->setQuotePrefix(true);
            }

            return true;
        }

        return parent::bindValue($cell, $value);
    }

    private static function regionName(mixed $region): ?string
    {
        return $region instanceof Model ? Region::format((string) $region->getAttribute('name')) : null;
    }

    private static function excelDate(?DateTimeInterface $date): ?float
    {
        return $date === null ? null : (float) ExcelDate::dateTimeToExcel($date);
    }

    private static function yesNo(bool $value): string
    {
        return $value ? 'Ya' : 'Tidak';
    }
}
