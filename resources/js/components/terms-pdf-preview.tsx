import { Download, ExternalLink, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatSize } from '@/lib/documents';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    versionLabel?: string | null;
    originalName: string;
    sizeBytes: number;
    previewUrl: string;
    downloadUrl: string;
    heightClass?: string;
    className?: string;
};

/**
 * Komponen preview dokumen PDF Syarat & Ketentuan dinamis.
 * Memakai iframe same-origin dengan toolbar aksi (buka tab baru & unduh)
 * agar tetap nyaman dibaca di browser desktop maupun seluler.
 */
export default function TermsPdfPreview({
    title,
    versionLabel,
    originalName,
    sizeBytes,
    previewUrl,
    downloadUrl,
    heightClass = 'h-[480px] sm:h-[620px]',
    className,
}: Props) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-2xl border bg-card shadow-sm',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-navy-50/70 px-4 py-3 sm:px-5 dark:bg-navy-900/60">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy-700 text-sun-400">
                        <FileText className="size-5" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-bold text-navy-900 dark:text-white">
                                {title}
                            </p>
                            {versionLabel && (
                                <span className="rounded-full bg-sun-400 px-2 py-0.5 text-xs font-bold text-navy-900">
                                    {versionLabel}
                                </span>
                            )}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                            {originalName} · {formatSize(sizeBytes)}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <ExternalLink className="size-4" />
                            Layar Penuh
                        </a>
                    </Button>
                    <Button size="sm" asChild>
                        <a href={downloadUrl}>
                            <Download className="size-4" />
                            Unduh PDF
                        </a>
                    </Button>
                </div>
            </div>

            <div
                className={cn(
                    'relative w-full bg-neutral-100 dark:bg-navy-950',
                    heightClass,
                )}
            >
                <iframe
                    src={`${previewUrl}#toolbar=1&navpanes=0&view=FitH`}
                    title={title}
                    className="size-full border-0"
                />
            </div>

            <p className="border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
                Jika pratinjau PDF tidak tampil di browser ponselmu, klik{' '}
                <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-navy-700 underline underline-offset-2 dark:text-sun-400"
                >
                    Layar Penuh
                </a>{' '}
                atau{' '}
                <a
                    href={downloadUrl}
                    className="font-semibold text-navy-700 underline underline-offset-2 dark:text-sun-400"
                >
                    Unduh PDF
                </a>{' '}
                untuk membacanya secara lengkap.
            </p>
        </div>
    );
}
