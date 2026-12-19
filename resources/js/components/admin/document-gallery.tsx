import {
    ChevronLeft,
    ChevronRight,
    CircleDashed,
    Download,
    ExternalLink,
    FileText,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatSize, isPdf } from '@/lib/documents';
import type { AdminDocumentFile, AdminDocumentGroup } from '@/types';

type LightboxItem = AdminDocumentFile & { groupLabel: string };

/**
 * Galeri 7 berkas unggahan pendaftar (mendukung multi-file seperti beberapa foto ijazah).
 */
export default function DocumentGallery({
    documents,
}: {
    documents: AdminDocumentGroup[];
}) {
    const allImages: LightboxItem[] = documents.flatMap((group) =>
        group.files
            .filter((file) => !isPdf(file.mime))
            .map((file, idx) => ({
                ...file,
                groupLabel:
                    group.files.length > 1
                        ? `${group.label} #${idx + 1}`
                        : group.label,
            })),
    );

    const [openId, setOpenId] = useState<number | null>(null);
    const openIndex = allImages.findIndex((item) => item.id === openId);
    const current = openIndex >= 0 ? allImages[openIndex] : null;
    const totalFiles = documents.reduce(
        (sum, group) => sum + group.files.length,
        0,
    );

    const move = (step: number) => {
        if (allImages.length === 0) {
            return;
        }

        const next =
            allImages[(openIndex + step + allImages.length) % allImages.length];
        setOpenId(next.id);
    };

    return (
        <section className="rounded-xl border bg-card">
            <header className="flex items-center justify-between gap-2 border-b px-5 py-3">
                <h3 className="font-semibold">Berkas Unggahan</h3>
                <span className="text-sm text-muted-foreground">
                    {totalFiles} file
                </span>
            </header>

            <div className="grid gap-5 p-5">
                {documents.map((group) => (
                    <div key={group.type} className="grid gap-2">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                                {group.label}
                            </p>
                            {group.multiple && (
                                <span className="text-xs text-muted-foreground">
                                    {group.files.length} file
                                </span>
                            )}
                        </div>

                        {group.files.length === 0 ? (
                            <div className="flex items-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-xs text-destructive">
                                <CircleDashed className="size-4 shrink-0" />
                                Belum diunggah
                            </div>
                        ) : (
                            <ul className="grid grid-cols-2 gap-3">
                                {group.files.map((file, idx) => (
                                    <li
                                        key={file.id}
                                        className="grid min-w-0 gap-1.5"
                                    >
                                        {isPdf(file.mime) ? (
                                            <a
                                                href={file.url}
                                                target="_blank"
                                                rel="noopener"
                                                className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border bg-muted/40 text-red-700 hover:bg-muted dark:text-red-400"
                                            >
                                                <FileText className="size-8" />
                                                <span className="text-[11px] font-semibold">
                                                    Buka PDF
                                                    {group.files.length > 1
                                                        ? ` #${idx + 1}`
                                                        : ''}
                                                </span>
                                            </a>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenId(file.id)
                                                }
                                                className="block w-full overflow-hidden rounded-lg border bg-muted/40 outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            >
                                                <img
                                                    src={file.url}
                                                    alt={group.label}
                                                    loading="lazy"
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                            </button>
                                        )}

                                        <div className="flex items-center justify-between gap-1">
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-medium">
                                                    {file.original_name}
                                                </p>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {formatSize(
                                                        file.size_bytes,
                                                    )}
                                                </p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 shrink-0"
                                                asChild
                                            >
                                                <a
                                                    href={file.download_url}
                                                    aria-label={`Unduh ${file.original_name}`}
                                                >
                                                    <Download className="size-3.5" />
                                                </a>
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>

            <Dialog
                open={current !== null}
                onOpenChange={(open) => !open && setOpenId(null)}
            >
                <DialogContent className="grid max-w-[calc(100%-1rem)] gap-3 p-3 sm:max-w-4xl sm:p-4">
                    {current && (
                        <>
                            <div className="pr-8">
                                <DialogTitle>{current.groupLabel}</DialogTitle>
                                <DialogDescription>
                                    {current.original_name} ·{' '}
                                    {formatSize(current.size_bytes)}
                                </DialogDescription>
                            </div>

                            <div className="relative flex items-center justify-center rounded-md bg-muted/60">
                                <img
                                    src={current.url}
                                    alt={current.groupLabel}
                                    className="max-h-[70vh] w-auto max-w-full object-contain"
                                />
                                {allImages.length > 1 && (
                                    <>
                                        <Button
                                            variant="secondary"
                                            size="icon"
                                            className="absolute left-2 rounded-full shadow"
                                            onClick={() => move(-1)}
                                            aria-label="Berkas sebelumnya"
                                        >
                                            <ChevronLeft />
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            size="icon"
                                            className="absolute right-2 rounded-full shadow"
                                            onClick={() => move(1)}
                                            aria-label="Berkas berikutnya"
                                        >
                                            <ChevronRight />
                                        </Button>
                                    </>
                                )}
                            </div>

                            <div className="flex flex-wrap justify-end gap-2">
                                <Button variant="outline" asChild>
                                    <a
                                        href={current.url}
                                        target="_blank"
                                        rel="noopener"
                                    >
                                        <ExternalLink className="size-4" />
                                        Buka di tab baru
                                    </a>
                                </Button>
                                <Button asChild>
                                    <a href={current.download_url}>
                                        <Download className="size-4" />
                                        Unduh
                                    </a>
                                </Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    );
}
