"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Bank = {
  id: number;
  name: string;
  code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

interface BankSelectorProps {
  banks: Bank[];
  onSelect?: (bank: Bank | null) => void;
  value?: Bank | null;
  placeholder?: string;
  showDetails?: boolean;
}

export default function BankSelector({
  banks,
  onSelect,
  value,
  placeholder = "Select bank...",
}: BankSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedBank, setSelectedBank] = React.useState<Bank | null>(null);

  React.useEffect(() => {
    if (value !== undefined) {
      setSelectedBank(value);
    }
  }, [value]);

  const handleSelect = (bank: Bank) => {
    setSelectedBank(bank);
    setOpen(false);
    if (onSelect) {
      onSelect(bank);
    }
  };

  return (
    <div className="space-y-4">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selectedBank ? selectedBank.name : "Select bank..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder={placeholder} />
            <CommandList>
              <CommandEmpty>No bank found.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-y-auto">
                {banks.map((bank) => (
                  <CommandItem
                    key={bank.id}
                    value={bank.name}
                    onSelect={() => handleSelect(bank)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedBank?.id === bank.id
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    {bank.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
