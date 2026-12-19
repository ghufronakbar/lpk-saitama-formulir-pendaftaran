import lpkSaitama from '../../../images/brand/lpk-saitama.webp';
import imJapan from '../../../images/logos/im-japan.webp';
import kemnaker from '../../../images/logos/kemnaker.webp';
import kp2mi from '../../../images/logos/kp2mi.webp';
import ptSaitama from '../../../images/logos/pt-saitama.webp';

const partners = [
    {
        src: ptSaitama,
        alt: 'PT Saitama Juara Mendunia',
        width: 410,
        height: 112,
    },
    {
        src: kp2mi,
        alt: 'Kementerian Pelindungan Pekerja Migran Indonesia (KP2MI)',
        width: 299,
        height: 112,
    },
    {
        src: kemnaker,
        alt: 'Kementerian Ketenagakerjaan Republik Indonesia',
        width: 195,
        height: 67,
    },
    { src: imJapan, alt: 'IM Japan', width: 280, height: 112 },
];

/**
 * Deret logo resmi pada hero landing page Program IM Japan.
 */
export default function PartnerLogos() {
    return (
        <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-navy-100 sm:px-6 dark:ring-0">
            <ul className="grid grid-cols-2 place-items-center gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-7">
                {partners.map((logo) => (
                    <li key={logo.alt}>
                        <img
                            src={logo.src}
                            alt={logo.alt}
                            width={logo.width}
                            height={logo.height}
                            decoding="async"
                            className="h-8 w-auto sm:h-9 lg:h-10"
                        />
                    </li>
                ))}
            </ul>

            <div className="mt-4 flex items-center justify-center gap-3 border-t border-navy-100 pt-4 text-left">
                <img
                    src={lpkSaitama}
                    alt="Logo LPK Saitama Magelang"
                    width={256}
                    height={256}
                    decoding="async"
                    className="size-11 shrink-0 object-contain sm:size-12"
                />
                <div className="leading-tight">
                    <p className="text-sm font-extrabold text-navy-800 uppercase">
                        LPK Saitama Magelang
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-600">
                        Spesialis &amp; Mitra Terbaik IM Japan No. 1 di
                        Indonesia · SK Disnakertrans 188.4/2691/24/2013
                    </p>
                </div>
            </div>
        </div>
    );
}
