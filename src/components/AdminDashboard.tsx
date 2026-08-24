import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import {
  Settings,
  MapPin,
  FileSpreadsheet,
  TrendingUp,
  Save,
  Plus,
  Trash2,
  Edit2,
  Download,
  Search,
  Filter,
  CheckCircle,
  LogOut,
  Calculator,
  RotateCcw,
  Percent,
  Truck,
  Store,
  UserCheck,
  Building,
  X,
  AlertCircle,
} from 'lucide-react';
import { Location, FreightRatesConfig, FreightQuote, AdminUser } from '../types';
import { formatCurrency, formatDate, generateQuotePDF } from '../services/pdfGenerator';
import { DEFAULT_LOCATIONS } from '../data/initialData';

interface AdminDashboardProps {
  user: AdminUser;
  config: FreightRatesConfig;
  locations: Location[];
  quotes: FreightQuote[];
  onUpdateConfig: (newConfig: FreightRatesConfig) => void;
  onUpdateLocations: (newLocations: Location[]) => void;
  onUpdateQuoteStatus: (quoteId: string, newStatus: FreightQuote['status']) => void;
  onLogout: () => void;
  onBackToCalculator: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  config,
  locations,
  quotes,
  onUpdateConfig,
  onUpdateLocations,
  onUpdateQuoteStatus,
  onLogout,
  onBackToCalculator,
}) => {
  const [activeTab, setActiveTab] = useState<'rates' | 'locations' | 'reports' | 'analytics'>('rates');

  // Rates Form state
  const [ratePerKg, setRatePerKg] = useState<string>(config.ratePerKg.toString());
  const [invoiceRatePercent, setInvoiceRatePercent] = useState<string>(config.invoiceRatePercent.toString());
  const [dispatchFee, setDispatchFee] = useState<string>(config.dispatchFee.toString());
  const [minFreightValue, setMinFreightValue] = useState<string>(config.minFreightValue.toString());
  const [companyName, setCompanyName] = useState<string>(config.companyName || 'Calculadora de Frete');
  const [quoteValidityDays, setQuoteValidityDays] = useState<string>(config.quoteValidityDays.toString());
  const [ratesSaveSuccess, setRatesSaveSuccess] = useState<boolean>(false);

  // Locations state
  const [locationSearch, setLocationSearch] = useState<string>('');
  const [selectedUfFilter, setSelectedUfFilter] = useState<string>('TODOS');
  const [isNewLocationModalOpen, setIsNewLocationModalOpen] = useState<boolean>(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [locationToDelete, setLocationToDelete] = useState<Location | null>(null);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState<boolean>(false);

  // New location form fields (only city and state required)
  const [newLocName, setNewLocName] = useState<string>('');
  const [newLocState, setNewLocState] = useState<string>('SP');
  const [newLocError, setNewLocError] = useState<string>('');

  // Reports state
  const [reportSearch, setReportSearch] = useState<string>('');

  // Available UFs from current locations
  const availableUfs = useMemo(() => {
    const set = new Set(locations.map((l) => l.state));
    return Array.from(set).sort();
  }, [locations]);

  // Filtered Locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const matchSearch =
        !locationSearch ||
        loc.name.toLowerCase().includes(locationSearch.toLowerCase()) ||
        loc.state.toLowerCase().includes(locationSearch.toLowerCase());
      const matchUf = selectedUfFilter === 'TODOS' || loc.state === selectedUfFilter;
      return matchSearch && matchUf;
    });
  }, [locations, locationSearch, selectedUfFilter]);

  // Filtered Quotes for Reports
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const matchSearch =
        !reportSearch ||
        q.code.toLowerCase().includes(reportSearch.toLowerCase()) ||
        q.storeName.toLowerCase().includes(reportSearch.toLowerCase()) ||
        q.sellerName.toLowerCase().includes(reportSearch.toLowerCase()) ||
        q.locationName.toLowerCase().includes(reportSearch.toLowerCase()) ||
        q.locationState.toLowerCase().includes(reportSearch.toLowerCase());
      return matchSearch;
    });
  }, [quotes, reportSearch]);

  // Report Metrics
  const metrics = useMemo(() => {
    const totalQuotesCount = quotes.length;
    const totalFreightValue = quotes.reduce((acc, q) => acc + q.totalCost, 0);
    const totalWeightKg = quotes.reduce((acc, q) => acc + q.weightKg, 0);
    const averageTicket = totalQuotesCount > 0 ? totalFreightValue / totalQuotesCount : 0;

    return {
      totalQuotesCount,
      totalFreightValue,
      totalWeightKg,
      averageTicket,
    };
  }, [quotes]);

  // Handle Save Rates
  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: FreightRatesConfig = {
      ratePerKg: parseFloat(ratePerKg.replace(',', '.')) || 0.60,
      invoiceRatePercent: parseFloat(invoiceRatePercent.replace(',', '.')) || 0.50,
      dispatchFee: parseFloat(dispatchFee.replace(',', '.')) || 0,
      minFreightValue: parseFloat(minFreightValue.replace(',', '.')) || 0,
      companyName: companyName.trim() || 'Calculadora de Frete',
      quoteValidityDays: parseInt(quoteValidityDays, 10) || 7,
    };

    onUpdateConfig(updated);
    setRatesSaveSuccess(true);
    setTimeout(() => setRatesSaveSuccess(false), 3500);
  };

  // Handle Add New Location (only city name and state)
  const handleSaveNewLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName.trim()) {
      setNewLocError('Informe o nome da cidade.');
      return;
    }
    if (!newLocState.trim()) {
      setNewLocError('Informe o estado (UF).');
      return;
    }

    const newLocation: Location = {
      id: `loc-${Date.now()}`,
      name: newLocName.trim(),
      state: newLocState.trim().toUpperCase(),
      baseFreight: 0,
      deliveryDays: 0,
      active: true,
    };

    onUpdateLocations([newLocation, ...locations]);
    setNewLocName('');
    setNewLocState('SP');
    setNewLocError('');
    setIsNewLocationModalOpen(false);
  };

  // Toggle Location Active
  const handleToggleLocation = (locId: string) => {
    const updated = locations.map((loc) =>
      loc.id === locId ? { ...loc, active: !loc.active } : loc
    );
    onUpdateLocations(updated);
  };

  // Confirm Delete Location
  const handleConfirmDeleteLocation = () => {
    if (locationToDelete) {
      const updated = locations.filter((loc) => loc.id !== locationToDelete.id);
      onUpdateLocations(updated);
      setLocationToDelete(null);
    }
  };

  // Confirm Restore Default Locations
  const handleConfirmRestoreDefaultLocations = () => {
    onUpdateLocations(DEFAULT_LOCATIONS);
    setIsRestoreModalOpen(false);
  };

  // Export Excel (.xlsx) Report
  const handleExportXLSX = () => {
    const data = filteredQuotes.map((q) => {
      const paramCalculo = q.weightKg > 0 ? q.totalCost / q.weightKg : 0;
      return {
        'Código': q.code,
        'Data de Emissão': formatDate(q.createdAt),
        'Nome da Loja': q.storeName,
        'Vendedor': q.sellerName,
        'Cidade de Destino': q.locationName,
        'Estado (UF)': q.locationState,
        'Peso (Kg)': q.weightKg,
        'Valor da NF (R$)': q.invoiceValue,
        'Valor Total do Frete (R$)': q.totalCost,
        'Parametrização (Frete / Kg)': Number(paramCalculo.toFixed(4)),
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet['!cols'] = [
      { wch: 18 }, // Código
      { wch: 18 }, // Data de Emissão
      { wch: 22 }, // Nome da Loja
      { wch: 20 }, // Vendedor
      { wch: 26 }, // Cidade de Destino
      { wch: 12 }, // UF
      { wch: 14 }, // Peso
      { wch: 18 }, // Valor NF
      { wch: 22 }, // Valor Total do Frete
      { wch: 24 }, // Parametrização
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cotações');
    XLSX.writeFile(workbook, `Relatorio_Fretes_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6">
      {/* Top Admin Navigation Header */}
      <header className="bg-slate-900 text-white rounded-3xl p-6 mb-8 border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6460] text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-[#FF6460]/20">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight">Painel de Gestão de Fretes</h1>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-[#fff1f0] text-[#FF6460] border border-[#FF6460]/30">
                Admin
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Usuário: <strong className="text-slate-200">{user.email}</strong> • Controle de taxas e relatórios
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onBackToCalculator}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-[#FF6460]" />
            <span>Abrir Simulador</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('rates')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'rates'
              ? 'bg-[#FF6460] text-white shadow-md shadow-[#FF6460]/20'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>Gestão de Taxas em Tempo Real</span>
        </button>

        <button
          onClick={() => setActiveTab('locations')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'locations'
              ? 'bg-[#FF6460] text-white shadow-md shadow-[#FF6460]/20'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Localidades Atendidas ({locations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'reports'
              ? 'bg-[#FF6460] text-white shadow-md shadow-[#FF6460]/20'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Relatórios de Envios & Cotações ({quotes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-[#FF6460] text-white shadow-md shadow-[#FF6460]/20'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Métricas & Dashboard</span>
        </button>
      </div>

      {/* TAB 1: GESTÃO DE TAXAS */}
      {activeTab === 'rates' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Configuração de Parâmetros de Frete</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Alterações aqui refletem instantaneamente no cálculo do simulador e na emissão dos PDFs.
                </p>
              </div>

              {ratesSaveSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Taxas salvas e aplicadas com sucesso!</span>
                </motion.div>
              )}
            </div>

            <form onSubmit={handleSaveRates} className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#FF6460]" />
                  Variáveis de Cálculo
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Taxa por Kg */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Taxa por Kg (R$)</span>
                      <span className="text-[10px] text-[#FF6460] font-bold">R$ 0,60/Kg</span>
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
                        R$
                      </div>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={ratePerKg}
                        onChange={(e) => setRatePerKg(e.target.value)}
                        className="w-full pl-9 pr-12 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs">
                        / Kg
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Multiplicado diretamente pelo peso informado da carga.
                    </p>
                  </div>

                  {/* Taxa da NF (%) */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Taxa Nota Fiscal (%)</span>
                      <span className="text-[10px] text-[#FF6460] font-bold">0,5% s/ NF</span>
                    </label>
                    <div className="relative mt-1">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={invoiceRatePercent}
                        onChange={(e) => setInvoiceRatePercent(e.target.value)}
                        className="w-full pl-3 pr-8 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
                        %
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Percentual de seguro e taxa sobre a NF.
                    </p>
                  </div>
                </div>
              </div>

              {/* General Settings */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#FF6460]" />
                  Informações da Plataforma
                </h3>

                <div className="max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome do Sistema / Empresa
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Calculadora de Frete"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-[#FF6460] hover:bg-[#e6534f] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-[#FF6460]/20 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Parâmetros</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* TAB 2: LOCALIDADES & PRAZOS */}
      {activeTab === 'locations' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Cidades & Rotas Atendidas
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Apenas cidades ativas realizam o cálculo automático. Cidades não listadas direcionam para contato.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRestoreModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Padrões</span>
                </button>

                <button
                  onClick={() => setIsNewLocationModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#FF6460] hover:bg-[#e6534f] rounded-xl shadow-sm shadow-[#FF6460]/20 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Localidade</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Filtrar por nome de cidade ou estado..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={selectedUfFilter}
                  onChange={(e) => setSelectedUfFilter(e.target.value)}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden"
                >
                  <option value="TODOS">Todos os Estados (UF)</option>
                  {availableUfs.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Locations Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">Cidade Atendida</th>
                    <th className="px-4 py-3.5">Estado (UF)</th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-4 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLocations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900">{loc.name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200 text-xs">
                          {loc.state}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleLocation(loc.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                            loc.active
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {loc.active ? 'Ativo' : 'Inativo'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditingLocation(loc)}
                            className="p-1.5 text-slate-500 hover:text-[#FF6460] hover:bg-[#fff1f0] rounded-lg transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setLocationToDelete(loc)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLocations.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-slate-400">
                        Nenhuma localidade encontrada no filtro selecionado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: RELATÓRIOS DETALHADOS DE ENVIOS */}
      {activeTab === 'reports' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs">
              <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                Total de Cotações
              </span>
              <span className="text-2xl font-black text-slate-900">{metrics.totalQuotesCount}</span>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs">
              <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                Frete Total Cotado
              </span>
              <span className="text-2xl font-black text-[#FF6460]">{formatCurrency(metrics.totalFreightValue)}</span>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs">
              <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                Volume Total
              </span>
              <span className="text-2xl font-black text-slate-900">
                {metrics.totalWeightKg.toLocaleString('pt-BR')} Kg
              </span>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs">
              <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                Ticket Médio
              </span>
              <span className="text-2xl font-black text-slate-800">{formatCurrency(metrics.averageTicket)}</span>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Histórico de Cotações</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualização das cotações com identificação de loja e vendedor.
                </p>
              </div>

              <button
                onClick={handleExportXLSX}
                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all shadow-xs cursor-pointer"
                title="Exportar dados para planilha Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Exportar Excel (.xlsx)</span>
              </button>
            </div>

            {/* Filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Pesquisar por loja, vendedor, código ou cidade..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Quotes Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">Código</th>
                    <th className="px-4 py-3.5">Data</th>
                    <th className="px-4 py-3.5">Nome da Loja</th>
                    <th className="px-4 py-3.5">Vendedor</th>
                    <th className="px-4 py-3.5">Destino</th>
                    <th className="px-4 py-3.5">Peso / NF</th>
                    <th className="px-4 py-3.5">Total Frete</th>
                    <th className="px-4 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredQuotes.map((quote) => (
                    <tr key={quote.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">{quote.code}</td>
                      <td className="px-4 py-3 text-slate-500 text-[11px]">{formatDate(quote.createdAt)}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-[#FF6460]" />
                          <span>{quote.storeName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>{quote.sellerName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-900">{quote.locationName}</span>
                        <span className="text-[10px] text-slate-500 block">
                          {quote.locationState}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span>{quote.weightKg} Kg</span>
                        <span className="block text-[10px] text-slate-400">
                          NF: {formatCurrency(quote.invoiceValue)}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-black text-slate-900">
                        {formatCurrency(quote.totalCost)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => generateQuotePDF(quote, config, true)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#fff1f0] hover:bg-[#ffe4e3] text-[#FF6460] font-semibold rounded-lg transition-colors cursor-pointer text-xs shadow-xs"
                            title="Baixar PDF Oficial"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Baixar PDF</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredQuotes.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-400">
                        Nenhuma cotação encontrada no momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 4: ANALYTICS */}
      {activeTab === 'analytics' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Destinations */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FF6460]" />
                Destinos Mais Cotados
              </h3>

              <div className="space-y-3">
                {locations.slice(0, 6).map((loc, idx) => {
                  const count = quotes.filter((q) => q.locationId === loc.id).length;
                  const percent = quotes.length > 0 ? Math.round((count / quotes.length) * 100) : 10;
                  return (
                    <div key={loc.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800">
                          {idx + 1}. {loc.name} ({loc.state})
                        </span>
                        <span className="text-slate-500">{count} cotações</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#FF6460] rounded-full"
                          style={{ width: `${Math.max(percent, 8)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Stores / Sellers Activity */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Store className="w-4 h-4 text-[#FF6460]" />
                Atividade por Loja
              </h3>

              <div className="space-y-3">
                {quotes.slice(0, 5).map((q) => (
                  <div key={q.id} className="p-3 bg-slate-50 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900 block">{q.storeName}</span>
                      <span className="text-slate-500 text-[11px]">Vendedor: {q.sellerName}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-[#FF6460] block">{formatCurrency(q.totalCost)}</span>
                      <span className="text-slate-400 text-[10px]">{q.locationName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Modal: Nova Localidade */}
      <AnimatePresence>
        {isNewLocationModalOpen && (
          <div
            onClick={() => setIsNewLocationModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl cursor-default"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#FF6460]" />
                  Cadastrar Nova Localidade
                </h3>
                <button
                  type="button"
                  onClick={() => setIsNewLocationModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNewLocation} className="space-y-4">
                {newLocError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{newLocError}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Cidade / Região *</label>
                  <input
                    type="text"
                    required
                    value={newLocName}
                    onChange={(e) => {
                      setNewLocName(e.target.value);
                      if (newLocError) setNewLocError('');
                    }}
                    placeholder="Ex: Santos"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Estado (UF) *</label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={newLocState}
                    onChange={(e) => {
                      setNewLocState(e.target.value.toUpperCase());
                      if (newLocError) setNewLocError('');
                    }}
                    placeholder="SP"
                    className="w-full px-3 py-2 text-xs uppercase font-bold bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewLocationModalOpen(false);
                      setNewLocName('');
                      setNewLocState('SP');
                      setNewLocError('');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF6460] hover:bg-[#e6534f] rounded-xl shadow-sm cursor-pointer"
                  >
                    Salvar Localidade
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Editar Localidade */}
      <AnimatePresence>
        {editingLocation && (
          <div
            onClick={() => setEditingLocation(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl cursor-default"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-[#FF6460]" />
                  Editar Localidade
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingLocation(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!editingLocation) return;
                  const updated = locations.map((loc) =>
                    loc.id === editingLocation.id ? editingLocation : loc
                  );
                  onUpdateLocations(updated);
                  setEditingLocation(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Cidade / Região *</label>
                  <input
                    type="text"
                    required
                    value={editingLocation.name}
                    onChange={(e) => setEditingLocation({ ...editingLocation, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Estado (UF) *</label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={editingLocation.state}
                    onChange={(e) =>
                      setEditingLocation({ ...editingLocation, state: e.target.value.toUpperCase() })
                    }
                    className="w-full px-3 py-2 text-xs uppercase font-bold bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingLocation(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF6460] hover:bg-[#e6534f] rounded-xl shadow-sm cursor-pointer"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Confirmar Exclusão de Localidade */}
      <AnimatePresence>
        {locationToDelete && (
          <div
            onClick={() => setLocationToDelete(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl cursor-default"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Excluir Localidade</h3>
                  <p className="text-xs text-slate-500">Confirmação de remoção</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-6">
                Tem certeza que deseja remover <strong className="text-slate-900">{locationToDelete.name} ({locationToDelete.state})</strong> da lista de localidades atendidas?
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setLocationToDelete(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteLocation}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Sim, Excluir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Confirmar Restaurar Padrões */}
      <AnimatePresence>
        {isRestoreModalOpen && (
          <div
            onClick={() => setIsRestoreModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl cursor-default"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Restaurar Localidades Padrão</h3>
                  <p className="text-xs text-slate-500">Redefinição de lista</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-6">
                Deseja restaurar a lista com as <strong>principais cidades e rotas padrão</strong> do sistema?
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRestoreModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRestoreDefaultLocations}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#FF6460] hover:bg-[#e6534f] rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Restaurar Lista
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
