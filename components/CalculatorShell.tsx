import { USCalculator } from "./USCalculator";
import { IndiaCalculator } from "./IndiaCalculator";
import type { Tool } from "@/lib/india";
export function CalculatorShell(
  props:
    | React.ComponentProps<typeof USCalculator>
    | { india: Tool; values?: Record<string, string> },
) {
  return "india" in props ? (
    <IndiaCalculator {...props} />
  ) : (
    <USCalculator {...props} />
  );
}
