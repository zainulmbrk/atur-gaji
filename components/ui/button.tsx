import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"button"> & { variant?: "default" | "ghost" };

export function Button({ className, variant = "default", ...props }: Props) {
  return (
    <button
      type="button"
      className={cn(
        "h-10 rounded-md px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary",
        variant === "default" ? "bg-primary text-primary-foreground hover:opacity-90" : "text-destructive hover:bg-background",
        className,
      )}
      {...props}
    />
  );
}
