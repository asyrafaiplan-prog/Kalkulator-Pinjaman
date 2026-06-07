export type CalculatorType = 'housing' | 'car' | 'epf_socso' | 'zakat' | 'unit_converter';

export interface CalculationHistoryItem {
  id: string;
  type: CalculatorType;
  title: string;
  timestamp: string;
  summary: string;
  details: Record<string, any>;
}
