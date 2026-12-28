"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DRE_OPTIONS, type DreOption } from "@/types/dreOption";

type Props = {
  readonly value: string;
  readonly onChange: (next: string) => void;
  // DREs do próprio sistema, sem a opção "Todas"; sem elas, a lista fixa.
  readonly options?: ReadonlyArray<DreOption>;
  readonly className?: string;
};

export default function DreSelect({
  value,
  onChange,
  options,
  className,
}: Props) {
  const dres = options ? [DRE_OPTIONS[0], ...options] : DRE_OPTIONS;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn(
          "h-9 w-[200px] [&>[data-slot=select-value]]:block [&>[data-slot=select-value]]:min-w-0 [&>[data-slot=select-value]]:flex-1 [&>[data-slot=select-value]]:truncate [&>[data-slot=select-value]]:text-left",
          className,
        )}
        aria-label="Filtrar por DRE"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {dres.map((dre) => (
          <SelectItem key={dre.value} value={dre.value}>
            {dre.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
