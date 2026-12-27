import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn("h-10 w-full min-w-0 rounded-md border border-border bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary", className)}
      {...props}
    />
  );
}
