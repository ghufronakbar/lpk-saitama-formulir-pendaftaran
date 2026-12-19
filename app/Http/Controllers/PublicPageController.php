<?php

namespace App\Http\Controllers;

use App\Enums\TemplateKind;
use App\Presenters\BatchPresenter;
use App\Presenters\PaymentPresenter;
use App\Presenters\TermsPresenter;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman publik yang boleh diindeks mesin pencari: landing page IM Japan,
 * preview Syarat & Ketentuan (+ Surat Pernyataan), dan Kebijakan Privasi.
 */
class PublicPageController extends Controller
{
    public function home(): Response
    {
        $payment = PaymentPresenter::forPublic();

        return Inertia::render('landing/index', [
            'contact' => $this->contact($payment['whatsapp_number']),
            'since' => config('lpk.since'),
            'skNumber' => config('lpk.sk_number'),
            'payment' => $payment,
            'openBatches' => BatchPresenter::openForPublic(),
            'terms' => TermsPresenter::activeForPublic(TemplateKind::Terms),
            'statement' => TermsPresenter::activeForPublic(TemplateKind::Statement),
        ])->withViewData([
            'meta' => [
                'title' => 'Pendaftaran Program IM Japan - '.config('app.name'),
                'robots' => 'index, follow',
            ],
        ]);
    }

    public function terms(): Response
    {
        $payment = PaymentPresenter::forPublic();

        return Inertia::render('landing/terms', [
            'contact' => $this->contact($payment['whatsapp_number']),
            'terms' => TermsPresenter::activeForPublic(TemplateKind::Terms),
            'statement' => TermsPresenter::activeForPublic(TemplateKind::Statement),
        ])->withViewData([
            'meta' => [
                'title' => 'Syarat dan Ketentuan - '.config('app.name'),
                'og_title' => 'Syarat dan Ketentuan Siswa LPK Saitama',
                'description' => 'Pratinjau resmi dokumen Syarat dan Ketentuan serta Surat Pernyataan Siswa Baru Program IM Japan LPK Saitama Magelang.',
                'robots' => 'index, follow',
            ],
        ]);
    }

    public function privacy(): Response
    {
        $payment = PaymentPresenter::forPublic();

        return Inertia::render('landing/privacy', [
            'contact' => $this->contact($payment['whatsapp_number']),
            'legalName' => config('lpk.legal_name'),
            'updatedAt' => '20 Desember 2026',
        ])->withViewData([
            'meta' => [
                'title' => 'Kebijakan Privasi - '.config('app.name'),
                'og_title' => 'Kebijakan Privasi - '.config('lpk.meta.title'),
                'description' => 'Bagaimana LPK Saitama mengumpulkan, memakai, menyimpan, dan melindungi data pendaftar Program Reguler / IM Japan.',
                'robots' => 'index, follow',
            ],
        ]);
    }

    /**
     * @return array{whatsapp: string, address: string, maps_url: string, links: array{company: string, lpk: string, templates_drive: string}}
     */
    private function contact(string $whatsapp): array
    {
        return [
            'whatsapp' => $whatsapp,
            'address' => config('lpk.address'),
            'maps_url' => config('lpk.maps_url'),
            'links' => config('lpk.links'),
        ];
    }
}
