export interface Location {
  id: string;
  name: string;
  state: string;
  baseFreight: number;
  deliveryDays: number;
  active: boolean;
  notes?: string;
}

export interface FreightRatesConfig {
  ratePerKg: number;           // R$ por Kg (padrão R$ 0,60)
  invoiceRatePercent: number;  // % sobre o valor da NF (padrão 0.5%)
  dispatchFee: number;         // Taxa fixa de despacho/coleta (R$)
  minFreightValue: number;     // Valor mínimo de frete
  companyName: string;         // "Calculadora de Frete"
  quoteValidityDays: number;
}

export interface FreightCalculationResult {
  weightKg: number;
  invoiceValue: number;
  location: Location | null;
  weightCost: number;
  invoiceCost: number;
  baseFreightCost: number;
  dispatchCost: number;
  subtotal: number;
  totalCost: number;
  deliveryDays: number;
  isCustomQuoteRequired: boolean;
}

export interface FreightQuote {
  id: string;
  code: string;
  createdAt: string;
  storeName: string;           // Nome da Loja (Obrigatório)
  sellerName: string;          // Vendedor (Obrigatório)
  weightKg: number;
  invoiceValue: number;
  locationId: string;
  locationName: string;
  locationState: string;
  deliveryDays: number;
  weightCost: number;
  invoiceCost: number;
  baseFreightCost: number;
  dispatchCost: number;
  totalCost: number;
  status: 'cotado' | 'aprovado' | 'em_transito' | 'entregue' | 'cancelado';
  notes?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager';
}
