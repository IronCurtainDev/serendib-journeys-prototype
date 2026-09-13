"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type BrandSelectOption = {
  value: string;
  label: string;
};

type BrandSelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: BrandSelectOption[];
  placeholder?: string;
  "aria-label"?: string;
  name?: string;
  className?: string;
  triggerClassName?: string;
};

export function BrandSelect({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder = "Select",
  "aria-label": ariaLabel,
  name,
  className,
  triggerClassName,
}: BrandSelectProps) {
  return (
    <div className={cn("w-full", className)}>
      {name ? <input type="hidden" name={name} value={value ?? defaultValue ?? ""} /> : null}
      <Select value={value} defaultValue={defaultValue} onValueChange={onValueChange}>
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn(
            "h-12 w-full min-h-12 rounded-md border-line bg-white px-3.5 font-display text-[0.92rem] font-medium tracking-tight text-ink shadow-none",
            "hover:border-[#9aa6a1] focus-visible:border-forest focus-visible:ring-[3px] focus-visible:ring-forest/15",
            "data-[size=default]:h-12 [&_svg]:text-muted [&_svg]:opacity-80",
            triggerClassName
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="start"
          className="z-50 rounded-md border-line bg-white text-ink shadow-[0_16px_40px_rgb(20_40_36_/_0.12)]"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="font-display text-[0.92rem] focus:bg-sand focus:text-ink data-[highlighted]:bg-sand data-[highlighted]:text-ink [&_svg]:text-forest"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
