import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Calculator,
  Weight,
  FileText,
  MapPin,
  Download,
  AlertCircle,
  CheckCircle,
  Truck,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building,
  Store,
  UserCheck,
  Search,
  ChevronDown,
  Info,
  RotateCcw,
} from 'lucide-react';
import { Location, FreightRatesConfig, FreightQuote } from '../types';
import { formatCurrency, generateQuotePDF } from '../services/pdfGenerator';
import { SpecialQuoteModal } from './SpecialQuoteModal';

interface FreightCalculatorProps {
  locations: Location[];
  config: FreightRatesConfig;
  onSaveQuote: (quote: FreightQuote) => void;
  onOpenAdmin: () => void;
}

export const FreightCalculator: React.FC<FreightCalculatorProps> = ({
  locations,
  config,
  onSaveQuote,
  onOpenAdmin,
}) => {
  // Input states - all blank initially with no example defaults
  const [weightInput, setWeightInput] = useState<string>('');
  const [invoiceValueInput, setInvoiceValueInput] = useState<string>('');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [locationSearch, setLocationSearch] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const locationDropdownRef = useRef<HTMLDivElement>(null);

  // Mandatory Client & Store fields - blank initially
  const [storeName, setStoreName] = useState<string>('');
  const [sellerName, setSellerName] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ storeName?: string; sellerName?: string; weight?: string; location?: string }>({});

  // Modals & UI states
  const [isSpecialQuoteModalOpen, setIsSpecialQuoteModalOpen] = useState<boolean>(false);
  const [unlistedSearchQuery, setUnlistedSearchQuery] = useState<string>('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Click outside listener for location dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationDropdownRef.current && !locationDropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Helper for accent-insensitive and symbol-clean text matching
  const normalizeText = (text: string) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  const cleanAlphanumeric = (text: string) =>
    normalizeText(text).replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();

  // Active locations list
  const activeLocations = useMemo(() => {
    return locations.filter((loc) => loc.active);
  }, [locations]);

  // Filtered locations for dropdown search
  const filteredLocations = useMemo(() => {
    if (!locationSearch.trim()) return activeLocations;
    const cleanQ = cleanAlphanumeric(locationSearch);
    if (!cleanQ) return activeLocations;
    const searchTerms = cleanQ.split(' ').filter(Boolean);

    return activeLocations.filter((loc) => {
      const nameClean = cleanAlphanumeric(loc.name);
      const stateClean = cleanAlphanumeric(loc.state);
      const combinedClean = `${nameClean} ${stateClean}`;
      return searchTerms.every(
        (term) =>
          nameClean.includes(term) ||
          stateClean.includes(term) ||
          combinedClean.includes(term)
      );
    });
  }, [activeLocations, locationSearch]);

  // Currently selected location object
  const selectedLocation = useMemo(() => {
    return activeLocations.find((loc) => loc.id === selectedLocationId) || null;
  }, [activeLocations, selectedLocationId]);

  // Numerical parsed values
  const numericWeight = useMemo(() => {
    if (!weightInput.trim()) return 0;
    const parsed = parseFloat(weightInput.replace(',', '.'));
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [weightInput]);

  const numericInvoiceValue = useMemo(() => {
    if (!invoiceValueInput.trim()) return 0;
    const parsed = parseFloat(invoiceValueInput.replace(/\./g, '').replace(',', '.'));
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [invoiceValueInput]);

  // Real-time calculation formula based on user rates
  const calculation = useMemo(() => {
    const hasAnyInput = numericWeight > 0 || numericInvoiceValue > 0 || !!selectedLocation;
    if (!hasAnyInput) {
      return {
        hasAnyInput: false,
        weightCost: 0,
        invoiceCost: 0,
        baseFreightCost: 0,
        dispatchCost: 0,
        subtotal: 0,
        totalCost: 0,
      };
    }

    const weightCost = numericWeight * config.ratePerKg;
    const invoiceCost = (numericInvoiceValue * config.invoiceRatePercent) / 100;
    const baseFreightCost = selectedLocation ? selectedLocation.baseFreight : 0;
    const dispatchCost = 0;

    const subtotal = weightCost + invoiceCost + baseFreightCost;
    const totalCost = Math.max(subtotal, config.minFreightValue || 0);

    return {
      hasAnyInput: true,
      weightCost,
      invoiceCost,
      baseFreightCost,
      dispatchCost,
      subtotal,
      totalCost,
    };
  }, [numericWeight, numericInvoiceValue, selectedLocation, config]);

  // Handle location search selection
  const handleSelectLocation = (loc: Location) => {
    setSelectedLocationId(loc.id);
    setLocationSearch(`${loc.name} (${loc.state})`);
    setIsDropdownOpen(false);
    if (formErrors.location) {
      setFormErrors((prev) => ({ ...prev, location: undefined }));
    }
  };

  // Sync selected location name to search input only when selection changes
  useEffect(() => {
    if (selectedLocation && !locationSearch) {
      setLocationSearch(`${selectedLocation.name} (${selectedLocation.state})`);
    }
  }, [selectedLocation, locationSearch]);

  // Check if search query found no results and no location is selected
  const isSearchUnlisted = useMemo(() => {
    if (selectedLocation) return false;
    const cleanQ = cleanAlphanumeric(locationSearch);
    if (cleanQ.length < 2) return false;
    return filteredLocations.length === 0;
  }, [selectedLocation, locationSearch, filteredLocations]);

  // Validate form fields
  const validateForm = (): boolean => {
    const errors: { storeName?: string; sellerName?: string; weight?: string; location?: string } = {};

    if (!storeName.trim()) {
      errors.storeName = 'O campo Nome da Loja é obrigatório.';
    }

    if (!sellerName.trim()) {
      errors.sellerName = 'O campo Vendedor é obrigatório.';
    }

    if (numericWeight <= 0) {
      errors.weight = 'Informe um peso válido maior que zero.';
    }

    if (!selectedLocation) {
      errors.location = 'Selecione uma localidade válida da lista atendida.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Helper to build a quote object from the active form state
  const buildCurrentQuote = (): FreightQuote | null => {
    if (!selectedLocation) return null;
    if (!validateForm()) return null;

    const code = `COT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      id: `quote-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      storeName: storeName.trim(),
      sellerName: sellerName.trim(),
      weightKg: numericWeight,
      invoiceValue: numericInvoiceValue,
      locationId: selectedLocation.id,
      locationName: selectedLocation.name,
      locationState: selectedLocation.state,
      deliveryDays: selectedLocation.deliveryDays || 0,
      weightCost: calculation.weightCost,
      invoiceCost: calculation.invoiceCost,
      baseFreightCost: calculation.baseFreightCost,
      dispatchCost: calculation.dispatchCost,
      totalCost: calculation.totalCost,
      status: 'cotado',
      notes: `Cotação gerada via Calculadora de Frete. Taxa peso: ${formatCurrency(config.ratePerKg)}/Kg, Taxa NF: ${config.invoiceRatePercent}%.`,
    };
  };

  // Handle PDF Generation & Quote Creation
  const handleGenerateAndDownloadQuote = () => {
    if (!selectedLocation) {
      setIsSpecialQuoteModalOpen(true);
      return;
    }

    const quote = buildCurrentQuote();
    if (!quote) return;

    setIsGeneratingPdf(true);

    try {
      // Save into quotes history
      onSaveQuote(quote);

      // Trigger automatic PDF compilation & download
      generateQuotePDF(quote, config, true);

      // Celebration effect using #FF6460
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#FF6460', '#e6534f', '#1e293b', '#f59e0b'],
      });
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Check if any form input has data
  const hasAnyFilled = useMemo(() => {
    return (
      storeName.trim().length > 0 ||
      sellerName.trim().length > 0 ||
      weightInput.trim().length > 0 ||
      invoiceValueInput.trim().length > 0 ||
      selectedLocationId !== '' ||
      locationSearch.trim().length > 0
    );
  }, [storeName, sellerName, weightInput, invoiceValueInput, selectedLocationId, locationSearch]);

  // Clear all fields and reset form state
  const handleClearAll = () => {
    setStoreName('');
    setSellerName('');
    setWeightInput('');
    setInvoiceValueInput('');
    setSelectedLocationId('');
    setLocationSearch('');
    setFormErrors({});
    setIsDropdownOpen(false);
  };

  const isReadyToGenerate =
    storeName.trim().length > 0 &&
    sellerName.trim().length > 0 &&
    numericWeight > 0 &&
    !!selectedLocation;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Top Bar with Brand & Admin Link */}
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6460] flex items-center justify-center text-white shadow-lg shadow-[#FF6460]/25">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight text-slate-900">{config.companyName || 'Calculadora de Frete'}</h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#fff1f0] text-[#FF6460] border border-[#FF6460]/30">
                Oficial
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Cálculo Automático de Fretes com Emissão Instantânea de Cotação em PDF
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300/80 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Building className="w-4 h-4 text-slate-500" />
            <span>Área Administrativa</span>
          </button>
        </div>
      </header>

      {/* Main Grid: Left inputs + Right dynamic breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Input Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 mb-6 border-b border-slate-100 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#fff1f0] text-[#FF6460] rounded-xl">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Simulador de Frete</h2>
                  <p className="text-xs text-slate-500">Preencha os campos obrigatórios para calcular</p>
                </div>
              </div>

              {/* Rates Badge & Reset Button */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={!hasAnyFilled}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    hasAnyFilled
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300 shadow-xs hover:border-slate-400 active:scale-95'
                      : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                  }`}
                  title="Zerar todos os campos preenchidos"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${hasAnyFilled ? 'text-slate-600' : 'text-slate-400'}`} />
                  <span>Limpar</span>
                </button>

                <div className="hidden sm:flex flex-col items-end text-xs text-slate-500 pl-2 border-l border-slate-200">
                  <span className="font-semibold text-slate-700">
                    Taxa Peso: <strong className="text-[#FF6460]">{formatCurrency(config.ratePerKg)}/Kg</strong>
                  </span>
                  <span>
                    Taxa NF: <strong className="text-slate-800">{config.invoiceRatePercent}%</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-5">
              {/* SECTION: OBRIGATÓRIO - Nome da Loja & Vendedor */}
              <div className="p-4 sm:p-5 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-[#FF6460]" />
                    Dados da Loja & Atendimento (Obrigatórios)
                  </span>
                  <span className="text-[11px] font-bold text-[#FF6460] bg-[#fff1f0] px-2 py-0.5 rounded-md border border-[#FF6460]/20">
                    Obrigatório
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nome da Loja */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <span>Nome da Loja *</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Store className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => {
                          setStoreName(e.target.value);
                          if (formErrors.storeName) {
                            setFormErrors((prev) => ({ ...prev, storeName: undefined }));
                          }
                        }}
                        placeholder="Informe o nome da loja"
                        className={`w-full pl-10 pr-3.5 py-3 bg-white border rounded-xl text-slate-900 font-medium text-sm transition-all focus:outline-hidden ${
                          formErrors.storeName
                            ? 'border-red-400 ring-2 ring-red-200'
                            : 'border-slate-300 focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460]'
                        }`}
                      />
                    </div>
                    {formErrors.storeName && (
                      <p className="text-[11px] text-red-600 font-medium mt-1">{formErrors.storeName}</p>
                    )}
                  </div>

                  {/* Vendedor */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <span>Vendedor *</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={sellerName}
                        onChange={(e) => {
                          setSellerName(e.target.value);
                          if (formErrors.sellerName) {
                            setFormErrors((prev) => ({ ...prev, sellerName: undefined }));
                          }
                        }}
                        placeholder="Informe o nome do vendedor"
                        className={`w-full pl-10 pr-3.5 py-3 bg-white border rounded-xl text-slate-900 font-medium text-sm transition-all focus:outline-hidden ${
                          formErrors.sellerName
                            ? 'border-red-400 ring-2 ring-red-200'
                            : 'border-slate-300 focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460]'
                        }`}
                      />
                    </div>
                    {formErrors.sellerName && (
                      <p className="text-[11px] text-red-600 font-medium mt-1">{formErrors.sellerName}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Input 1: Peso em Kg */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Weight className="w-4 h-4 text-[#FF6460]" />
                    Peso da Carga (Kg) *
                  </span>
                  <span className="text-[11px] font-normal text-slate-500 lowercase">
                    {formatCurrency(config.ratePerKg)} por quilograma
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weightInput}
                    onChange={(e) => {
                      setWeightInput(e.target.value);
                      if (formErrors.weight) {
                        setFormErrors((prev) => ({ ...prev, weight: undefined }));
                      }
                    }}
                    placeholder="Digite o peso em Kg (ex: 25.5)"
                    className={`w-full pl-4 pr-14 py-3.5 bg-slate-50 border rounded-2xl text-slate-900 font-semibold text-base transition-all focus:bg-white focus:outline-hidden ${
                      formErrors.weight
                        ? 'border-red-400 ring-2 ring-red-200'
                        : 'border-slate-200 focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460]'
                    }`}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                    <span className="text-xs font-bold text-slate-600 bg-slate-200/80 px-2.5 py-1 rounded-md">
                      Kg
                    </span>
                  </div>
                </div>
                {formErrors.weight && (
                  <p className="text-[11px] text-red-600 font-medium mt-1">{formErrors.weight}</p>
                )}
              </div>

              {/* Input 2: Valor da Nota Fiscal */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#FF6460]" />
                    Valor da Nota Fiscal (R$) *
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">
                    Alíquota NF: {config.invoiceRatePercent}%
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <span className="text-sm font-bold text-slate-400">R$</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={invoiceValueInput}
                    onChange={(e) => setInvoiceValueInput(e.target.value)}
                    placeholder="Digite o valor da nota (ex: 1500,00)"
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-semibold text-base transition-all focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Input 3: Localidade / Destino */}
              <div className="relative" ref={locationDropdownRef}>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#FF6460]" />
                    Localidade de Destino *
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUnlistedSearchQuery(locationSearch);
                      setIsSpecialQuoteModalOpen(true);
                    }}
                    className="text-[11px] font-semibold text-[#FF6460] hover:text-[#e6534f] underline cursor-pointer"
                  >
                    Cidade não listada?
                  </button>
                </label>

                <div className="relative">
                  <div className="relative">
                    <input
                      type="text"
                      value={locationSearch}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocationSearch(val);
                        setIsDropdownOpen(true);

                        // Check if current text corresponds to an exact registered location
                        const cleanVal = cleanAlphanumeric(val);
                        const matched = activeLocations.find((l) => {
                          const nameClean = cleanAlphanumeric(l.name);
                          const stateClean = cleanAlphanumeric(l.state);
                          const combinedClean = `${nameClean} ${stateClean}`;
                          return cleanVal === combinedClean || cleanVal === nameClean;
                        });
                        if (matched) {
                          setSelectedLocationId(matched.id);
                          if (formErrors.location) {
                            setFormErrors((prev) => ({ ...prev, location: undefined }));
                          }
                        } else {
                          setSelectedLocationId('');
                        }
                      }}
                      onFocus={() => setIsDropdownOpen(true)}
                      placeholder="Digite o nome da cidade ou estado..."
                      className={`w-full pl-11 pr-10 py-3.5 bg-slate-50 border rounded-2xl text-slate-900 font-semibold text-sm transition-all focus:bg-white focus:outline-hidden ${
                        formErrors.location
                          ? 'border-red-400 ring-2 ring-red-200'
                          : 'border-slate-200 focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460]'
                      }`}
                    />
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400">
                      <Search className="w-4 h-4" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-[#FF6460]' : ''}`} />
                    </button>
                  </div>

                  {formErrors.location && (
                    <p className="text-[11px] text-red-600 font-medium mt-1">{formErrors.location}</p>
                  )}

                  {/* Dropdown menu */}
                  {isDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 max-h-72 overflow-y-auto divide-y divide-slate-100 ring-1 ring-black/5">
                      <div className="sticky top-0 bg-slate-50 px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between border-b border-slate-200/80 z-10">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6460]" />
                          Cidades Encontradas ({filteredLocations.length})
                        </span>
                        <span className="text-[10px] text-slate-400 font-normal">Selecione uma opção</span>
                      </div>

                      {filteredLocations.map((loc) => {
                        const isSelected = selectedLocationId === loc.id;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onMouseDown={(e) => {
                              // Use onMouseDown to trigger before blur/click-outside
                              e.preventDefault();
                              handleSelectLocation(loc);
                            }}
                            className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-[#fff1f0] transition-colors cursor-pointer group ${
                              isSelected ? 'bg-[#fff1f0] font-bold' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex items-center justify-center w-7 h-5 text-[11px] font-black bg-slate-100 text-slate-700 rounded-md border border-slate-200 group-hover:bg-[#FF6460] group-hover:text-white transition-colors">
                                {loc.state}
                              </span>
                              <span className={`text-sm ${isSelected ? 'text-[#FF6460] font-bold' : 'text-slate-800'}`}>
                                {loc.name}
                              </span>
                            </div>
                            <div className="text-right text-xs">
                              {isSelected ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF6460] bg-white px-2 py-0.5 rounded-md border border-[#FF6460]/20 shadow-xs">
                                  <CheckCircle className="w-3 h-3" /> Selecionado
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                  Praça Atendida
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}

                      {filteredLocations.length === 0 && (
                        <div className="p-4 text-center text-xs text-slate-500">
                          Nenhuma cidade atendida encontrada com &quot;{locationSearch}&quot;.
                        </div>
                      )}

                      {/* Not in list option */}
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setIsDropdownOpen(false);
                          setUnlistedSearchQuery(locationSearch);
                          setIsSpecialQuoteModalOpen(true);
                        }}
                        className="w-full text-left px-4 py-3 bg-amber-50/90 hover:bg-amber-100 text-amber-900 transition-colors flex items-center justify-between cursor-pointer border-t border-amber-200/60"
                      >
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span className="text-xs font-semibold">
                            Não encontrou sua cidade? Solicitar atendimento
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Warning Banner if city not in predefined list */}
                {isSearchUnlisted && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2.5 p-3.5 bg-amber-50 border border-amber-200/80 rounded-xl flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2 text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Localidade fora da rota padrão</p>
                        <p className="text-amber-800 text-[11px] mt-0.5">
                          Para a localidade &quot;{locationSearch}&quot;, é necessário entrar em contato com nossa equipe de frete para calcular rota dedicada.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUnlistedSearchQuery(locationSearch);
                        setIsSpecialQuoteModalOpen(true);
                      }}
                      className="shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-xs"
                    >
                      Falar com Equipe
                    </button>
                  </motion.div>
                )}

                {/* Selected Location Pill details */}
                {selectedLocation && !isSearchUnlisted && (
                  <div className="mt-2.5 flex items-center justify-between px-3.5 py-2 bg-emerald-50/70 border border-emerald-200/60 rounded-xl text-xs text-emerald-900">
                    <span className="flex items-center gap-1.5 font-medium">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      Praça de Atendimento: <strong>{selectedLocation.name} ({selectedLocation.state})</strong>
                    </span>
                    {selectedLocation.baseFreight > 0 ? (
                      <span className="text-emerald-800 font-semibold">
                        Frete Base: {formatCurrency(selectedLocation.baseFreight)}
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-bold text-[11px] bg-emerald-100/80 px-2 py-0.5 rounded">
                        Rota Ativa
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Form Actions / Reset Button */}
              {hasAnyFilled && (
                <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">Deseja reiniciar a cotação?</span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 hover:border-red-200 border border-slate-200 rounded-xl transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500 hover:text-red-500" />
                    <span>Limpar todos os campos</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Calculation Summary & Instant Download */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
            {/* Ambient subtle glow using #FF6460 */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF6460]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6460]" />
                  Cálculo em Tempo Real
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {selectedLocation ? `${selectedLocation.name} (${selectedLocation.state})` : 'Aguardando preenchimento'}
                </span>
              </div>

              {/* Total Prominent Display */}
              <div className="mb-6">
                <span className="text-xs font-semibold text-slate-400 block mb-1">
                  Valor Total do Frete
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                    {calculation.hasAnyInput ? formatCurrency(calculation.totalCost) : 'R$ 0,00'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  {calculation.hasAnyInput
                    ? 'Total calculado com base nas variáveis informadas'
                    : 'Preencha os campos ao lado para simular o frete'}
                </p>
              </div>

              {/* Detailed Breakdown List */}
              <div className="space-y-3 p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-700/40">
                  <div>
                    <span className="text-slate-300 font-medium block">Frete Peso ({formatCurrency(config.ratePerKg)}/Kg)</span>
                    <span className="text-[10px] text-slate-400">
                      {numericWeight > 0
                        ? `${numericWeight.toLocaleString('pt-BR')} kg × ${formatCurrency(config.ratePerKg)}/kg`
                        : '0,00 kg'}
                    </span>
                  </div>
                  <span className="font-bold text-slate-100 text-sm">
                    {formatCurrency(calculation.weightCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-700/40">
                  <div>
                    <span className="text-slate-300 font-medium block">Taxa da Nota ({config.invoiceRatePercent}%)</span>
                    <span className="text-[10px] text-slate-400">
                      {numericInvoiceValue > 0
                        ? `${config.invoiceRatePercent}% s/ NF (${formatCurrency(numericInvoiceValue)})`
                        : '0,00% s/ NF'}
                    </span>
                  </div>
                  <span className="font-bold text-slate-100 text-sm">
                    {formatCurrency(calculation.invoiceCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-slate-300 font-medium block">Frete Base Regional</span>
                    <span className="text-[10px] text-slate-400">
                      {selectedLocation ? `${selectedLocation.name} (${selectedLocation.state})` : 'Aguardando seleção'}
                    </span>
                  </div>
                  <span className="font-bold text-slate-100 text-sm">
                    {formatCurrency(calculation.baseFreightCost)}
                  </span>
                </div>
              </div>

              {/* Guarantees Badge */}
              <div className="my-5 flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Cálculo oficial conforme parâmetros • Emissão em PDF</span>
              </div>

              {/* Action Button */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={isGeneratingPdf || !isReadyToGenerate}
                  onClick={handleGenerateAndDownloadQuote}
                  className="w-full py-4 px-6 bg-[#FF6460] hover:bg-[#e6534f] disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-lg shadow-[#FF6460]/30 flex items-center justify-center gap-2.5 transition-all transform active:scale-[0.99] cursor-pointer"
                >
                  <Download className="w-5 h-5 text-white" />
                  <span>
                    {isGeneratingPdf ? 'Gerando Documento...' : 'Gerar Proposta & Baixar PDF'}
                  </span>
                </button>

                <p className="text-center text-[11px] text-slate-400 pt-1">
                  {isReadyToGenerate
                    ? 'O download do arquivo PDF oficial inicia instantaneamente no seu navegador'
                    : 'Preencha todos os campos obrigatórios (*) para gerar e baixar a proposta'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick FAQ / Helper Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 text-xs text-slate-600 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-[#FF6460]" />
              Como é calculado seu frete?
            </h3>
            <ul className="space-y-1.5 text-slate-600">
              <li className="flex items-start gap-1.5">
                <span className="text-[#FF6460] font-bold">•</span>
                <span><strong>Taxa de Peso:</strong> {formatCurrency(config.ratePerKg)} por quilograma bruto informado.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#FF6460] font-bold">•</span>
                <span><strong>Taxa de Nota Fiscal:</strong> {config.invoiceRatePercent}% sobre o valor da nota fiscal.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#FF6460] font-bold">•</span>
                <span><strong>Localidade:</strong> Conforme tabela pré-configurada de cidades atendidas.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Special Quote Modal (For unlisted locations) */}
      <SpecialQuoteModal
        isOpen={isSpecialQuoteModalOpen}
        onClose={() => setIsSpecialQuoteModalOpen(false)}
        desiredLocation={unlistedSearchQuery || locationSearch}
        weightKg={numericWeight}
        invoiceValue={numericInvoiceValue}
        initialStoreName={storeName}
        initialSellerName={sellerName}
        config={config}
        onSaveSpecialQuote={(quote) => {
          onSaveQuote(quote);
        }}
      />
    </div>
  );
};
