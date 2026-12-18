import { TaxOptimizer } from "./TaxOptimizer";
import { USCalculator } from "./USCalculator";
import { IndiaCalculator } from "./IndiaCalculator";
import type { IndiaTool } from "@/lib/india";
export function CalculatorShell(
  props:
    | React.ComponentProps<typeof USCalculator>
    | { india: IndiaTool; values?: Record<string, string> },
) {
  if (!("india" in props)) return <USCalculator {...props} />;
  if (props.india === "tax-saving-optimizer") return <TaxOptimizer />;
  return <IndiaCalculator india={props.india} values={props.values} />;
}
