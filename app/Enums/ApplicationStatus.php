<?php

namespace App\Enums;

/**
 * Status verifikasi pendaftaran IM Japan oleh admin.
 */
enum ApplicationStatus: string
{
    case Submitted = 'submitted';
    case InReview = 'in_review';
    case Accepted = 'accepted';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Submitted => 'Menunggu Verifikasi',
            self::InReview => 'Sedang Diproses',
            self::Accepted => 'Diterima',
            self::Rejected => 'Tidak Lolos',
        };
    }

    /**
     * @return list<self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Submitted => [self::InReview, self::Accepted, self::Rejected],
            self::InReview => [self::Accepted, self::Rejected],
            self::Accepted, self::Rejected => [self::InReview],
        };
    }

    public function canTransitionTo(self $to): bool
    {
        return in_array($to, $this->allowedTransitions(), true);
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => ['value' => $case->value, 'label' => $case->label()], self::cases());
    }
}
