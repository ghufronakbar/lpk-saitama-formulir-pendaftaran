<?php

namespace App\Models;

use App\Enums\TemplateKind;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * File PDF resmi dinamis LPK Saitama (Syarat & Ketentuan dan Surat Pernyataan Siswa Baru).
 *
 * @property int $id
 * @property TemplateKind $kind
 * @property string $title
 * @property string|null $version_label
 * @property string $path
 * @property string $original_name
 * @property string $mime
 * @property int $size_bytes
 * @property bool $is_active
 * @property int|null $uploaded_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable([
    'kind',
    'title',
    'version_label',
    'path',
    'original_name',
    'mime',
    'size_bytes',
    'is_active',
])]
class TermsDocument extends Model
{
    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'kind' => 'terms',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => TemplateKind::class,
            'size_bytes' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function uploadedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public static function active(TemplateKind $kind = TemplateKind::Terms): ?self
    {
        return self::query()
            ->where('kind', $kind->value)
            ->where('is_active', true)
            ->latest('id')
            ->first();
    }
}
