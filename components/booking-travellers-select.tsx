"use client";

import { BrandSelect } from "@/components/brand-select";

const travellerOptions = [
  { value: "1", label: "1 adult" },
  { value: "2", label: "2 adults" },
  { value: "4", label: "2 adults, 2 children" },
];

export function BookingTravellersSelect() {
  return (
    <label className="block">
      Travellers
      <div className="mt-1.5">
        <BrandSelect
          defaultValue="2"
          options={travellerOptions}
          aria-label="Travellers"
          placeholder="Travellers"
        />
      </div>
    </label>
  );
}
