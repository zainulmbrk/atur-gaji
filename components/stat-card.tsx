import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { rupiah } from "@/lib/budget";

export function StatCard({ label, value, note, highlight }: { label: string; value: number; note: string; highlight?: boolean }) {
  return (
    <Card className={cn(highlight && "border-primary bg-primary text-primary-foreground")}>
      <p className="text-sm font-semibold">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold tabular-nums", value < 0 && "underline decoration-wavy")}>{rupiah(value)}</p>
      <p className="mt-1 text-xs opacity-75">{note}</p>
    </Card>
  );
}
