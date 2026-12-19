/** 250000 → "Rp 250.000" */
export function formatRupiah(amount: number): string {
    return `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`;
}
