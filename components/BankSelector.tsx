"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, Search, Building2, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Bank = {
  id: number;
  name: string;
  code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

interface BankSelectorProps {
  banks: Bank[];
  onSelectAction: (bank: Bank | null) => void;
  value: Bank | null;
}

export default function BankSelector({
  banks,
  onSelectAction,
  value,
}: BankSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBanks = banks.filter((bank) =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSelect = (bank: Bank) => {
    onSelectAction(bank);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between bg-gray-800/50 border-gray-700 text-white hover:bg-gray-700 hover:border-red-500 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-red-500" />
          <span>{value ? value.name : "Select your bank"}</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </Button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 z-50 mt-2"
          >
            <Card className="bg-gray-800 border-gray-700 shadow-xl">
              <CardContent className="p-0">
                {/* Search Input */}
                <div className="p-3 border-b border-gray-700">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search banks..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-gray-900/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                    />
                  </div>
                </div>

                {/* Bank List */}
                <div className="max-h-60 overflow-y-auto">
                  {filteredBanks.length > 0 ? (
                    filteredBanks.map((bank) => (
                      <motion.button
                        key={bank.id}
                        type="button"
                        onClick={() => handleSelect(bank)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors flex items-center justify-between group"
                        whileHover={{
                          backgroundColor: "rgba(55, 65, 81, 0.5)",
                        }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-red-500" />
                          </div>
                          <div>
                            <p className="text-white font-medium">
                              {bank.name}
                            </p>
                            <p className="text-gray-400 text-sm">{bank.code}</p>
                          </div>
                        </div>
                        {value?.id === bank.id && (
                          <Check className="h-4 w-4 text-green-500" />
                        )}
                      </motion.button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-gray-400">
                      <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No banks found matching &quot;{searchTerm}&quot;</p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-gray-700 bg-gray-900/50">
                  <p className="text-xs text-gray-400 text-center">
                    Can&apos;t find your bank? Contact support for assistance
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
