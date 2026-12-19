<?php

namespace App\Support;

use App\Enums\ApplicationStatus;
use App\Enums\Gender;
use App\Models\Application;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Filter daftar pendaftar dan export Excel.
 */
final readonly class ApplicationFilters
{
    public const PER_PAGE = 25;

    public const STATUS_ALL = 'all';

    public function __construct(
        public string $search,
        public string $status,
        public ?Gender $gender,
        public ?int $batchId,
        public ?string $from,
        public ?string $to,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $rawStatus = (string) $request->query('status', self::STATUS_ALL);
        $validStatus = $rawStatus === self::STATUS_ALL || ApplicationStatus::tryFrom($rawStatus) !== null
            ? $rawStatus
            : self::STATUS_ALL;

        $rawBatch = $request->query('batch');
        $batchId = is_string($rawBatch) && ctype_digit($rawBatch) && (int) $rawBatch > 0
            ? (int) $rawBatch
            : null;

        return new self(
            search: Str::limit(Str::squish((string) $request->query('q', '')), 100, ''),
            status: $validStatus,
            gender: Gender::tryFrom((string) $request->query('gender', '')),
            batchId: $batchId,
            from: self::validDate($request->query('from')),
            to: self::validDate($request->query('to')),
        );
    }

    /**
     * @param  Builder<Application>  $query
     * @return Builder<Application>
     */
    public function apply(Builder $query): Builder
    {
        if ($this->status !== self::STATUS_ALL) {
            $query->where('status', $this->status);
        }

        if ($this->gender !== null) {
            $query->where('gender', $this->gender);
        }

        if ($this->batchId !== null) {
            $query->where('batch_id', $this->batchId);
        }

        if ($this->from !== null) {
            $query->where('submitted_at', '>=', CarbonImmutable::parse($this->from)->startOfDay());
        }

        if ($this->to !== null) {
            $query->where('submitted_at', '<=', CarbonImmutable::parse($this->to)->endOfDay());
        }

        if ($this->search !== '') {
            $term = addcslashes($this->search, '%_\\');
            $like = "%{$term}%";
            $normalizedPhone = PhoneNumber::normalize($this->search);
            $refTail = str_starts_with(strtoupper($this->search), 'IMJ-')
                ? substr($this->search, 4)
                : $this->search;

            $query->where(function (Builder $sub) use ($like, $normalizedPhone, $refTail) {
                $sub->where('full_name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhere('parent_name', 'like', $like);

                if ($normalizedPhone !== '' && $normalizedPhone !== $this->search) {
                    $sub->orWhere('phone', 'like', '%'.addcslashes($normalizedPhone, '%_\\').'%');
                }

                if (strlen($refTail) >= 4) {
                    $sub->orWhere('ulid', 'like', '%'.addcslashes($refTail, '%_\\').'%');
                }
            });
        }

        return $query->latest('submitted_at')->latest('id');
    }

    public function isFiltered(): bool
    {
        return $this->search !== ''
            || $this->status !== self::STATUS_ALL
            || $this->gender !== null
            || $this->batchId !== null
            || $this->from !== null
            || $this->to !== null;
    }

    /**
     * @return array{q: string, status: string, gender: string, batch: string, from: string, to: string}
     */
    public function toArray(): array
    {
        return [
            'q' => $this->search,
            'status' => $this->status,
            'gender' => $this->gender !== null ? $this->gender->value : '',
            'batch' => $this->batchId !== null ? (string) $this->batchId : '',
            'from' => $this->from ?? '',
            'to' => $this->to ?? '',
        ];
    }

    private static function validDate(mixed $value): ?string
    {
        if (! is_string($value) || preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) !== 1) {
            return null;
        }

        try {
            $parsed = CarbonImmutable::createFromFormat('Y-m-d', $value);

            return $parsed !== null && $parsed->format('Y-m-d') === $value ? $value : null;
        } catch (\Throwable) {
            return null;
        }
    }
}
