<?php

namespace App\Presenters;

use App\Enums\TemplateKind;
use App\Models\TermsDocument;

/**
 * Format metadata dokumen PDF resmi dinamis (S&K dan Surat Pernyataan) untuk publik dan admin.
 */
final class TermsPresenter
{
    /**
     * @return array{
     *     id: int,
     *     kind: string,
     *     kind_label: string,
     *     title: string,
     *     version_label: string|null,
     *     original_name: string,
     *     size_bytes: int,
     *     updated_at: string|null,
     *     preview_url: string,
     *     download_url: string
     * }|null
     */
    public static function activeForPublic(TemplateKind $kind = TemplateKind::Terms): ?array
    {
        $document = TermsDocument::active($kind);

        if ($document === null) {
            return null;
        }

        $routeName = $kind === TemplateKind::Statement ? 'statement.file' : 'terms.file';
        $version = $document->id;

        return [
            'id' => $document->id,
            'kind' => $document->kind->value,
            'kind_label' => $document->kind->label(),
            'title' => $document->title,
            'version_label' => $document->version_label,
            'original_name' => $document->original_name,
            'size_bytes' => $document->size_bytes,
            'updated_at' => $document->updated_at?->toIso8601String(),
            'preview_url' => route($routeName, ['v' => $version]),
            'download_url' => route($routeName, ['v' => $version, 'download' => 1]),
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     kind: string,
     *     kind_label: string,
     *     title: string,
     *     version_label: string|null,
     *     original_name: string,
     *     size_bytes: int,
     *     is_active: bool,
     *     uploaded_by: string|null,
     *     created_at: string|null,
     *     preview_url: string,
     *     download_url: string
     * }
     */
    public static function rowForAdmin(TermsDocument $document): array
    {
        return [
            'id' => $document->id,
            'kind' => $document->kind->value,
            'kind_label' => $document->kind->label(),
            'title' => $document->title,
            'version_label' => $document->version_label,
            'original_name' => $document->original_name,
            'size_bytes' => $document->size_bytes,
            'is_active' => $document->is_active,
            'uploaded_by' => $document->uploadedBy?->name,
            'created_at' => $document->created_at?->toIso8601String(),
            'preview_url' => route('dashboard.terms.file', ['termsDocument' => $document->id]),
            'download_url' => route('dashboard.terms.file', ['termsDocument' => $document->id, 'download' => 1]),
        ];
    }
}
