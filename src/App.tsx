import React, { useState, useEffect } from 'react';
import { Location, FreightRatesConfig, FreightQuote, AdminUser } from './types';
import { DEFAULT_RATES_CONFIG, DEFAULT_LOCATIONS, INITIAL_QUOTES } from './data/initialData';
import { FreightCalculator } from './components/FreightCalculator';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';

const STORAGE_KEYS = {
  RATES: 'freight_app_rates_v3',
  LOCATIONS: 'freight_app_locations_v3',
  QUOTES: 'freight_app_quotes_v3',
  ADMIN_SESSION: 'freight_app_admin_session_v2',
};

export default function App() {
  // Rates configuration state
  const [ratesConfig, setRatesConfig] = useState<FreightRatesConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RATES);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure companyName is not the old "BrasFrete"
        if (!parsed.companyName || parsed.companyName.includes('BrasFrete')) {
          parsed.companyName = 'Calculadora de Frete';
        }
        return parsed;
      }
      return DEFAULT_RATES_CONFIG;
    } catch {
      return DEFAULT_RATES_CONFIG;
    }
  });

  // Locations state
  const [locations, setLocations] = useState<Location[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOCATIONS);
      return saved ? JSON.parse(saved) : DEFAULT_LOCATIONS;
    } catch {
      return DEFAULT_LOCATIONS;
    }
  });

  // Quotes history state
  const [quotes, setQuotes] = useState<FreightQuote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.QUOTES);
      if (saved) {
        const parsed: FreightQuote[] = JSON.parse(saved);
        // Ensure quotes have storeName and sellerName
        return parsed.map((q: any) => ({
          ...q,
          storeName: q.storeName || q.clientName || 'Loja Parceira',
          sellerName: q.sellerName || 'Vendedor Autorizado',
        }));
      }
      return INITIAL_QUOTES;
    } catch {
      return INITIAL_QUOTES;
    }
  });

  // Current view: 'calculator' | 'admin-login' | 'admin-dashboard'
  const [view, setView] = useState<'calculator' | 'admin-login' | 'admin-dashboard'>('calculator');
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RATES, JSON.stringify(ratesConfig));
    } catch (e) {
      console.warn('Failed to save rates to localStorage', e);
    }
  }, [ratesConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
    } catch (e) {
      console.warn('Failed to save locations to localStorage', e);
    }
  }, [locations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotes));
    } catch (e) {
      console.warn('Failed to save quotes to localStorage', e);
    }
  }, [quotes]);

  useEffect(() => {
    try {
      if (currentAdmin) {
        localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(currentAdmin));
      } else {
        localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
      }
    } catch (e) {
      console.warn('Failed to sync admin session', e);
    }
  }, [currentAdmin]);

  // Handler to add a new quote
  const handleSaveQuote = (quote: FreightQuote) => {
    setQuotes((prev) => [quote, ...prev]);
  };

  // Handler to update quote status in admin
  const handleUpdateQuoteStatus = (quoteId: string, newStatus: FreightQuote['status']) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, status: newStatus } : q))
    );
  };

  // Handler for Admin Login
  const handleAdminLogin = (user: AdminUser) => {
    setCurrentAdmin(user);
    setView('admin-dashboard');
  };

  // Handler for Admin Logout
  const handleAdminLogout = () => {
    setCurrentAdmin(null);
    setView('calculator');
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 font-sans flex flex-col justify-start selection:bg-[#FF6460] selection:text-white pb-12">
      <main className="w-full grow flex flex-col justify-start">
        {view === 'calculator' && (
          <FreightCalculator
            locations={locations}
            config={ratesConfig}
            onSaveQuote={handleSaveQuote}
            onOpenAdmin={() => {
              if (currentAdmin) {
                setView('admin-dashboard');
              } else {
                setView('admin-login');
              }
            }}
          />
        )}

        {view === 'admin-login' && (
          <AdminLogin
            onLoginSuccess={handleAdminLogin}
            onBackToCalculator={() => setView('calculator')}
          />
        )}

        {view === 'admin-dashboard' && currentAdmin && (
          <AdminDashboard
            user={currentAdmin}
            config={ratesConfig}
            locations={locations}
            quotes={quotes}
            onUpdateConfig={setRatesConfig}
            onUpdateLocations={setLocations}
            onUpdateQuoteStatus={handleUpdateQuoteStatus}
            onLogout={handleAdminLogout}
            onBackToCalculator={() => setView('calculator')}
          />
        )}
      </main>
    </div>
  );
}
