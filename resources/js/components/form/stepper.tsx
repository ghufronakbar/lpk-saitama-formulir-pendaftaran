import { Check } from 'lucide-react';
import { FORM_STEPS } from '@/lib/registration-form';
import { cn } from '@/lib/utils';

type Props = {
    step: number;
    reached: number;
    onSelect: (step: number) => void;
};

/** Indikator 5 langkah formulir pendaftaran IM Japan. */
export default function Stepper({ step, reached, onSelect }: Props) {
    return (
        <nav aria-label="Langkah pendaftaran">
            <ol className="grid grid-cols-5 gap-1">
                {FORM_STEPS.map((item) => {
                    const active = item.number === step;
                    const done = item.number < reached && !active;
                    const enabled = item.number <= reached;

                    return (
                        <li key={item.number} className="relative">
                            {item.number > 1 && (
                                <span
                                    aria-hidden
                                    className={cn(
                                        'absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2',
                                        item.number <= reached
                                            ? 'bg-navy-700 dark:bg-sun-400'
                                            : 'bg-border',
                                    )}
                                />
                            )}
                            <button
                                type="button"
                                disabled={!enabled}
                                aria-current={active ? 'step' : undefined}
                                onClick={() => onSelect(item.number)}
                                className="relative flex w-full flex-col items-center gap-1.5 rounded-md py-1 text-center outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed"
                            >
                                <span
                                    className={cn(
                                        'flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold',
                                        active &&
                                            'border-navy-700 bg-navy-700 text-white dark:border-sun-400 dark:bg-sun-400 dark:text-navy-950',
                                        done &&
                                            'border-navy-700 bg-background text-navy-700 dark:border-sun-400 dark:text-sun-400',
                                        !active &&
                                            !done &&
                                            'border-border bg-background text-muted-foreground',
                                    )}
                                >
                                    {done ? (
                                        <Check className="size-4" />
                                    ) : (
                                        item.number
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        'text-[11px] leading-tight sm:text-xs',
                                        active
                                            ? 'font-semibold text-foreground'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    <span className="md:hidden">
                                        {item.short}
                                    </span>
                                    <span className="hidden md:inline">
                                        {item.title}
                                    </span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
