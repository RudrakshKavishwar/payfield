"use client";
import { createContext, useState, type ReactNode } from "react";
import type { Values } from "@/lib/calc/in/ui";
export const SalaryDraft = createContext<{
  values?: Values;
  save: (v?: Values) => void;
}>({ save: () => {} });
export function SalaryProvider({ children }: { children: ReactNode }) {
  const [values, save] = useState<Values>();
  return (
    <SalaryDraft.Provider value={{ values, save }}>
      {children}
    </SalaryDraft.Provider>
  );
}
