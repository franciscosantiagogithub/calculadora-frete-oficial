import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User, Key, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { AdminUser } from '../types';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToCalculator: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoginSuccess,
  onBackToCalculator,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const normalizedUser = username.trim().toLowerCase();
      const isValidUser =
        normalizedUser === 'admim' ||
        normalizedUser === 'admin' ||
        normalizedUser === 'admim@frete.com' ||
        normalizedUser === 'admin@frete.com';

      if (isValidUser && password === 'NormatelCD@2026') {
        onLoginSuccess({
          id: 'admin-1',
          email: normalizedUser.includes('@') ? normalizedUser : `${normalizedUser}@normatel.com.br`,
          name: 'Administrador Normatel',
          role: 'admin',
        });
      } else {
        setError('Usuário ou senha incorretos.');
      }
      setLoading(false);
    }, 300);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <button
          onClick={onBackToCalculator}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-6 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Voltar para Calculadora de Frete</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Header with #FF6460 */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-7 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6460]/20 rounded-full blur-2xl pointer-events-none" />
            <div className="w-14 h-14 bg-[#FF6460]/20 border border-[#FF6460]/40 text-[#FF6460] rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Painel Administrativo</h2>
            <p className="text-xs text-slate-300 mt-1">
              Controle de taxas, gestão de localidades e relatórios de frete
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Usuário de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Digite seu usuário"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460] focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Senha de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Key className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FF6460] focus:border-[#FF6460] focus:outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#FF6460] hover:bg-[#e6534f] text-white font-bold text-sm rounded-xl shadow-md shadow-[#FF6460]/20 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>{loading ? 'Validando Acesso...' : 'Entrar no Painel Admin'}</span>
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
