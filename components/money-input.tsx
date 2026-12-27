import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = { value: number; onChange: (v: number) => void; label: string; className?: string };

export function MoneyInput({ value, onChange, label, className }: Props) {
  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rp</span>
      <Input aria-label={label} inputMode="numeric" className="pl-10 text-right tabular-nums" placeholder="0"
        value={value ? value.toLocaleString("id-ID") : ""}
        onChange={(e) => onChange(Math.min(2_000_000_000, Number(e.target.value.replace(/\D/g, ""))))} />
    </div>
  );
}
