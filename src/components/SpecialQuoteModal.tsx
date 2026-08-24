import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPinOff, Send, CheckCircle2, X, Store, UserCheck, AlertCircle } from 'lucide-react';
import { FreightRatesConfig, FreightQuote } from '../types';
import { formatCurrency } from '../services/pdfGenerator';

interface SpecialQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  desiredLocation: string;
  weightKg: number;
  invoiceValue: number;
  initialStoreName?: string;
  initialSellerName?: string;
  config: FreightRatesConfig;
  onSaveSpecialQuote: (quote: FreightQuote) => void;
}

export const SpecialQuoteModal: React.FC<SpecialQuoteModalProps> = ({
  isOpen,
  onClose,
  desiredLocation,
  weightKg,
  invoiceValue,
  initialStoreName = '',
  initialSellerName = '',
  config,
  onSaveSpecialQuote,
}) => {
  const [storeName, setStoreName] = useState(initialStoreName);
  const [sellerName, setSellerName] = useState(initialSellerName);
  const [customCity, setCustomCity] = useState(desiredLocation);
  const [customState, setCustomState] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketCode, setTicketCode] = useState('');

  useEffect(() => {
    if (initialStoreName) setStoreName(initialStoreName);
    if (initialSellerName) setSellerName(initialSellerName);
    if (desiredLocation) setCustomCity(desiredLocation);
  }, [initialStoreName, initialSellerName, desiredLocation]);

  if (!isOpen) return null;

  const handleSubmitCustomRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !sellerName.trim()) {
      setErrorMessage('Por favor, preencha os campos obrigatórios: Nome da Loja e Vendedor.');
      return;
    }

    const code = `ESP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newQuote: FreightQuote = {
      id: `quote-esp-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      storeName: storeName.trim(),
      sellerName: sellerName.trim(),
      weightKg: weightKg || 1,
      invoiceValue: invoiceValue || 0,
      locationId: 'custom-location',
      locationName: customCity.trim() || desiredLocation || 'Localidade Especial',
      locationState: customState.trim().toUpperCase() || 'BR',
      deliveryDays: 0,
      weightCost: 0,
      invoiceCost: 0,
      baseFreightCost: 0,
      dispatchCost: 0,
      totalCost: 0,
      status: 'cotado',
      notes: `SOLICITAÇÃO DE COTAÇÃO ESPECIAL: ${notes || 'Sem observações adicionais.'}`,
    };

    onSaveSpecialQuote(newQuote);
    setTicketCode(code);
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto cursor-pointer"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden my-6 cursor-default"
        >
          {/* Header with #FF6460 */}
          <div className="bg-[#FF6460] p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-xs">
                <MapPinOff className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Localidade Fora da Rota Padrão</h3>
                <p className="text-white/90 text-xs mt-0.5">
                  Solicitação de cotação sob medida com a equipe de frete
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {!submitted ? (
              <>
                {/* Notice */}
                <div className="bg-[#fff1f0] border border-[#FF6460]/20 rounded-2xl p-4 mb-5 text-xs text-slate-700 leading-relaxed">
                  <p className="font-bold text-slate-900 flex items-center gap-2 mb-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-[#FF6460]"></span>
                    Esta localidade requer cotação especial da equipe
                  </p>
                  <p className="text-slate-600">
                    O destino selecionado não faz parte da lista padrão com cálculo automático.
                    Envie a solicitação com os dados da loja e do vendedor para que nossa equipe operacional processe a viabilidade.
                  </p>
                </div>

                {/* Pre-filled data summary */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl mb-5 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium uppercase">Destino:</span>
                    <span className="font-bold text-slate-800 truncate block">
                      {desiredLocation || customCity || 'A definir'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium uppercase">Peso Informado:</span>
                    <span className="font-bold text-slate-800 block">
                      {weightKg > 0 ? `${weightKg} Kg` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium uppercase">Valor NF:</span>
                    <span className="font-bold text-slate-800 block">
                      {invoiceValue > 0 ? formatCurrency(invoiceValue) : '—'}
                    </span>
                  </div>
                </div>

                {/* Custom Quote Form */}
                <form onSubmit={handleSubmitCustomRequest} className="space-y-4">
                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Store className="w-3.5 h-3.5 text-[#FF6460]" />
                        <span>Nome da Loja *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => {
                          setStoreName(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="Ex: Loja Central"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#FF6460]" />
                        <span>Vendedor *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={sellerName}
                        onChange={(e) => {
                          setSellerName(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="Ex: Carlos Silva"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Cidade de Destino *
                      </label>
                      <input
                        type="text"
                        required
                        value={customCity}
                        onChange={(e) => setCustomCity(e.target.value)}
                        placeholder="Nome da Cidade"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        UF *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={customState}
                        onChange={(e) => setCustomState(e.target.value.toUpperCase())}
                        placeholder="UF"
                        className="w-full px-3.5 py-2.5 text-xs uppercase text-center font-bold bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Observações / Detalhes do Envio
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Tipo de mercadoria, prazo limite para entrega ou detalhes da carga..."
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:outline-hidden resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#FF6460] hover:bg-[#e6534f] text-white font-bold text-xs rounded-xl shadow-md shadow-[#FF6460]/20 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Registrar Solicitação</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Success State */
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-[#fff1f0] text-[#FF6460] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#FF6460]/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Solicitação Registrada!</h4>
                <p className="text-xs text-slate-600 mb-4 max-w-md mx-auto">
                  Registramos o protocolo <strong className="text-slate-900 font-mono">{ticketCode}</strong> para a loja <strong className="text-slate-900">{storeName}</strong> (Vendedor: {sellerName}). A equipe de frete analisará a rota para <strong>{customCity} - {customState}</strong>.
                </p>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm mx-auto mb-6 text-xs text-slate-600 space-y-1.5 text-left">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Protocolo:</span>
                    <span className="font-mono font-bold text-slate-800">{ticketCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Loja:</span>
                    <span className="font-semibold text-slate-800">{storeName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vendedor:</span>
                    <span className="font-semibold text-slate-800">{sellerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Destino:</span>
                    <span className="font-semibold text-slate-800">{customCity} ({customState})</span>
                  </div>
                </div>

                <div className="flex items-center justify-center pt-2">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      onClose();
                    }}
                    className="w-full sm:w-auto px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
