<?php

namespace Database\Factories;

use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\ApplicationDocument;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ApplicationDocument>
 */
class ApplicationDocumentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'application_id' => Application::factory(),
            'type' => DocumentType::Photo,
            'path' => 'berkas/dummy/photo.jpg',
            'original_name' => 'pas-foto.jpg',
            'mime' => 'image/jpeg',
            'size_bytes' => 120_000,
        ];
    }

    public function ofType(DocumentType $type): static
    {
        return $this->state(fn () => [
            'type' => $type,
            'path' => "berkas/dummy/{$type->value}.jpg",
            'original_name' => "{$type->value}.jpg",
        ]);
    }
}
