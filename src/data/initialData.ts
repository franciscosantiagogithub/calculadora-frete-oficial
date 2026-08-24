import { FreightRatesConfig, Location, FreightQuote } from '../types';

export const DEFAULT_RATES_CONFIG: FreightRatesConfig = {
  ratePerKg: 0.60,              // R$ 0,60 por Kg (especificado pelo usuário)
  invoiceRatePercent: 0.50,     // 0,5% do valor da nota (especificado pelo usuário)
  dispatchFee: 0,               // Sem taxa fixa de coleta
  minFreightValue: 30.00,       // Frete mínimo aplicável
  companyName: "Calculadora de Frete",
  quoteValidityDays: 7,
};

export const DEFAULT_LOCATIONS: Location[] = [
  // 1. Sobral e Região (CE)
  { id: 'loc-sobral', name: 'Sobral', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-aprazivel', name: 'Aprazível (Sobral)', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-massape', name: 'Massapê', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-santa-acarau', name: 'Santa do Acaraú', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-meruoca', name: 'Meruoca', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-alcantara', name: 'Alcântara', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-forquilha', name: 'Forquilha', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-iraucuba', name: 'Irauçuba', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-carire', name: 'Cariré', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-mucambo', name: 'Mucambo', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-graca', name: 'Graça', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-miraima', name: 'Miraíma', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-groairas', name: 'Groaíras', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-senador-sa', name: 'Senador Sá', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-pacuja', name: 'Pacujá', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 2. Micro Região Camocim / Acaraú (CE)
  { id: 'loc-camocim', name: 'Camocim', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-acarau', name: 'Acaraú', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-granja', name: 'Granja', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-itarema', name: 'Itarema', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-bela-cruz', name: 'Bela Cruz', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-marco', name: 'Marco', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-cruz', name: 'Cruz', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-morrinhos', name: 'Morrinhos', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-jijoca', name: 'Jijoca de Jericoacoara', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-barroquinha', name: 'Barroquinha', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-chaval', name: 'Chaval', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-martinopole', name: 'Martinópole', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 3. Serra da Ibiapaba (CE)
  { id: 'loc-tiangua', name: 'Tianguá', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-vicosa-do-ceara', name: 'Viçosa do Ceará', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-sao-benedito', name: 'São Benedito', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-guaraciaba-do-norte', name: 'Guaraciaba do Norte', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-ubajara', name: 'Ubajara', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-ibiapina', name: 'Ibiapina', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-carnaubal', name: 'Carnaubal', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-croata-da-serra', name: 'Croatá da Serra', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 4. Ipu (CE)
  { id: 'loc-ipu', name: 'Ipu', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-ipueiras', name: 'Ipueiras', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-reriutaba', name: 'Reriutaba', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-varjota', name: 'Varjota', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-pires-ferreira', name: 'Pires Ferreira', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 5. Santa Quitéria (CE)
  { id: 'loc-santa-quiteria', name: 'Santa Quitéria', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-hidrolandia', name: 'Hidrolândia', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-catunda', name: 'Catunda', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-nova-russas', name: 'Nova Russas', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-tamboril', name: 'Tamboril', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 6. Coreaú (CE)
  { id: 'loc-coreau', name: 'Coreaú', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-frecheirinha', name: 'Frecheirinha', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-uruoca', name: 'Uruoca', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-moraujo', name: 'Moraújo', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-campanario', name: 'Campanário (Uruoca)', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 7. Itapajé (CE)
  { id: 'loc-itapaje', name: 'Itapajé', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-uruburetama', name: 'Uruburetama', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-umirim', name: 'Umirim', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-tururu', name: 'Tururu', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-sao-luiz-do-curu', name: 'São Luiz do Curu', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 8. Itapipoca (CE)
  { id: 'loc-itapipoca', name: 'Itapipoca', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-paracuru', name: 'Paracuru', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-amontada', name: 'Amontada', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-trairi', name: 'Trairi', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-paraipaba', name: 'Paraipaba', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-sao-goncalo', name: 'São Gonçalo do Amarante', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 9. Canindé (CE)
  { id: 'loc-caninde', name: 'Canindé', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-caridade', name: 'Caridade', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-paramoti', name: 'Paramoti', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-tejucuoca', name: 'Tejuçuoca', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-apuiares', name: 'Apuiarés', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-general-sampaio', name: 'General Sampaio', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-pentecoste', name: 'Pentecoste', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 10. Maciço de Baturité (CE - Nova Rota)
  { id: 'loc-baturite', name: 'Baturité', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-capistrano', name: 'Capistrano', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-aracoiaba', name: 'Aracoiaba', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-itapiuna', name: 'Itapiúna', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 11. Sertão Central (CE - Nova Rota)
  { id: 'loc-quixeramobim', name: 'Quixeramobim', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-quixada', name: 'Quixadá', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-banabuiu', name: 'Banabuiú', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-ibaretama', name: 'Ibaretama', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
  { id: 'loc-choro', name: 'Choró', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },

  // 12. Parnaíba (PI)
  { id: 'loc-parnaiba', name: 'Parnaíba', state: 'PI', baseFreight: 0, deliveryDays: 0, active: true },

  // Polo Fortaleza (CE)
  { id: 'loc-fortaleza', name: 'Fortaleza (Matriz)', state: 'CE', baseFreight: 0, deliveryDays: 0, active: true },
];

export const INITIAL_QUOTES: FreightQuote[] = [
  {
    id: 'quote-001',
    code: 'COT-2026-8941',
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
    storeName: 'Loja Central Materiais',
    sellerName: 'Carlos Silva',
    weightKg: 120,
    invoiceValue: 8500.00,
    locationId: 'loc-sobral',
    locationName: 'Sobral',
    locationState: 'CE',
    deliveryDays: 0,
    weightCost: 72.00,     // 120 * 0.60
    invoiceCost: 42.50,    // 8500 * 0.005
    baseFreightCost: 0,
    dispatchCost: 0,
    totalCost: 114.50,
    status: 'aprovado',
    notes: 'Entrega confirmada pelo vendedor.'
  },
  {
    id: 'quote-002',
    code: 'COT-2026-8942',
    createdAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
    storeName: 'Boutique Cosméticos',
    sellerName: 'Mariana Souza',
    weightKg: 45,
    invoiceValue: 3200.00,
    locationId: 'loc-tiangua',
    locationName: 'Tianguá',
    locationState: 'CE',
    deliveryDays: 0,
    weightCost: 27.00,     // 45 * 0.60
    invoiceCost: 16.00,    // 3200 * 0.005
    baseFreightCost: 0,
    dispatchCost: 0,
    totalCost: 43.00,
    status: 'em_transito',
    notes: 'Envio prioritário.'
  },
  {
    id: 'quote-003',
    code: 'COT-2026-8943',
    createdAt: new Date(Date.now() - 3600 * 1000 * 36).toISOString(),
    storeName: 'EletroTech Store',
    sellerName: 'Roberto Mendes',
    weightKg: 80,
    invoiceValue: 14500.00,
    locationId: 'loc-quixada',
    locationName: 'Quixadá',
    locationState: 'CE',
    deliveryDays: 0,
    weightCost: 48.00,     // 80 * 0.60
    invoiceCost: 72.50,    // 14500 * 0.005
    baseFreightCost: 0,
    dispatchCost: 0,
    totalCost: 120.50,
    status: 'entregue',
    notes: 'Entrega finalizada.'
  },
  {
    id: 'quote-004',
    code: 'COT-2026-8944',
    createdAt: new Date(Date.now() - 3600 * 1000 * 72).toISOString(),
    storeName: 'Têxtil & Moda Nordeste',
    sellerName: 'Fernanda Oliveira',
    weightKg: 210,
    invoiceValue: 6800.00,
    locationId: 'loc-camocim',
    locationName: 'Camocim',
    locationState: 'CE',
    deliveryDays: 0,
    weightCost: 126.00,    // 210 * 0.60
    invoiceCost: 34.00,    // 6800 * 0.005
    baseFreightCost: 0,
    dispatchCost: 0,
    totalCost: 160.00,
    status: 'cotado',
    notes: 'Aguardando aprovação de pedido.'
  }
];
