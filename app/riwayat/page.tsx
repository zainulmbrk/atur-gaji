import { Shell } from "@/components/shell";
import { Card } from "@/components/ui/card";
import { remaining, rupiah, total } from "@/lib/budget";
import { getText } from "@/lib/i18n";
import { translate } from "@/lib/phrases";
import { loadMonth, type Search } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Search }) {
  const { month, rows } = await loadMonth(searchParams);
  const { lang, t } = await getText();
  const tr = (s: string) => translate(lang, s);
  return (
    <Shell active="/riwayat" month={month}>
      <Card className="overflow-x-auto">
        {rows.length === 0 ? (
          <p className="text-sm">
            {tr("Belum ada riwayat. Simpan anggaran pertama Anda di menu Anggaran.")}
          </p>
        ) : (
          <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
            <thead>
              <tr>
                {[
                  tr("Bulan"),
                  tr("Pemasukan"),
                  tr("Pengeluaran"),
                  tr("Tabungan"),
                  tr("Tabungan target"),
                  tr("Sisa"),
                ].map((h) => (
                  <th key={h} className="p-2 first:text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month} className="border-t border-border">
                  <td className="p-2 text-left">{new Date(`${r.month}-01T00:00:00Z`).toLocaleDateString(t.locale, { month: "long", year: "numeric", timeZone: "UTC" })}</td>
                  {[
                    total(r.incomes),
                    total(r.expenses),
                    r.savings,
                    r.wedding,
                    remaining(r),
                  ].map((v, i) => (
                    <td key={i} className="p-2">
                      {rupiah(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-foreground font-bold">
                <td className="p-2 text-left">Total ({rows.length} {tr("bulan")})</td>
                {[
                  rows.reduce((n, r) => n + total(r.incomes), 0),
                  rows.reduce((n, r) => n + total(r.expenses), 0),
                  rows.reduce((n, r) => n + r.savings, 0),
                  rows.reduce((n, r) => n + r.wedding, 0),
                  rows.reduce((n, r) => n + remaining(r), 0),
                ].map((v, i) => (
                  <td key={i} className="p-2">
                    {rupiah(v)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        )}
      </Card>
    </Shell>
  );
}
