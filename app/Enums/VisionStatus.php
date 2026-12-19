<?php

namespace App\Enums;

enum VisionStatus: string
{
    case Normal = 'normal';
    case Plus = 'plus';
    case Minus = 'minus';
    case ColorBlind = 'color_blind';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Normal => 'Normal',
            self::Plus => 'Plus (+)',
            self::Minus => 'Minus (-)',
            self::ColorBlind => 'Buta Warna',
            self::Other => 'Lainnya / Silinder',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => ['value' => $case->value, 'label' => $case->label()], self::cases());
    }
}
