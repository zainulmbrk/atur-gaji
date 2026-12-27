import { BudgetEditor } from "@/components/budget-editor";
import { Shell } from "@/components/shell";
import { loadMonth, type Search } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Search }) {
  const { month, budget, rows } = await loadMonth(searchParams);
  return (
    <Shell active="/anggaran" month={month}>
      <BudgetEditor key={month} month={month} initial={budget} isNew={rows[0]?.month !== month} />
    </Shell>
  );
}
