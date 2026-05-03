'use client';
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import {
  isSupabaseConfigured, supabase,
  fetchBankrolls, createBankroll, updateBankroll, deleteBankroll as dbDeleteBankroll,
  fetchBets, createBet, updateBet, deleteBet as dbDeleteBet,
  fetchProfile, signOut as dbSignOut,
} from './supabase';

const DEMO_BANKROLLS = [
  { id: '1', name: 'Sports Utama', initial_balance: 5000000, current_balance: 7250000, currency: 'IDR', color: '#6366f1', is_active: true },
  { id: '2', name: 'Esports', initial_balance: 2000000, current_balance: 2800000, currency: 'IDR', color: '#10b981', is_active: true },
  { id: '3', name: 'Casino', initial_balance: 1000000, current_balance: 650000, currency: 'IDR', color: '#f59e0b', is_active: true },
];

const DEMO_BETS = [
  { id: '1', bankroll_id: '1', event_name: 'Arsenal vs Chelsea', sport: 'Sepakbola', bet_type: 'Handicap', odds: 1.85, stake: 500000, result: 'won', profit_loss: 425000, placed_at: '2026-05-01T10:00:00Z', settled_at: '2026-05-01T22:00:00Z' },
  { id: '2', bankroll_id: '1', event_name: 'Lakers vs Warriors', sport: 'Basket', bet_type: 'Over/Under', odds: 1.92, stake: 300000, result: 'lost', profit_loss: -300000, placed_at: '2026-05-01T08:00:00Z', settled_at: '2026-05-01T12:00:00Z' },
  { id: '3', bankroll_id: '2', event_name: 'T1 vs Gen.G', sport: 'Esports', bet_type: 'Moneyline', odds: 2.10, stake: 200000, result: 'won', profit_loss: 220000, placed_at: '2026-04-30T14:00:00Z', settled_at: '2026-04-30T17:00:00Z' },
  { id: '4', bankroll_id: '1', event_name: 'Man United vs Liverpool', sport: 'Sepakbola', bet_type: 'Moneyline', odds: 3.20, stake: 250000, result: 'won', profit_loss: 550000, placed_at: '2026-04-29T18:00:00Z', settled_at: '2026-04-29T20:00:00Z' },
  { id: '5', bankroll_id: '1', event_name: 'Djokovic vs Nadal', sport: 'Tenis', bet_type: 'Moneyline', odds: 1.75, stake: 400000, result: 'lost', profit_loss: -400000, placed_at: '2026-04-28T09:00:00Z', settled_at: '2026-04-28T14:00:00Z' },
  { id: '6', bankroll_id: '2', event_name: 'Fnatic vs Cloud9', sport: 'Esports', bet_type: 'Handicap', odds: 1.65, stake: 150000, result: 'won', profit_loss: 97500, placed_at: '2026-04-27T16:00:00Z', settled_at: '2026-04-27T19:00:00Z' },
  { id: '7', bankroll_id: '3', event_name: 'Blackjack Session', sport: 'Casino', bet_type: 'Blackjack', odds: 2.0, stake: 500000, result: 'lost', profit_loss: -500000, placed_at: '2026-04-26T21:00:00Z', settled_at: '2026-04-26T23:00:00Z' },
  { id: '8', bankroll_id: '1', event_name: 'Barcelona vs Real Madrid', sport: 'Sepakbola', bet_type: 'Over/Under', odds: 1.90, stake: 350000, result: 'won', profit_loss: 315000, placed_at: '2026-04-25T20:00:00Z', settled_at: '2026-04-25T22:00:00Z' },
  { id: '9', bankroll_id: '1', event_name: 'PSG vs Bayern', sport: 'Sepakbola', bet_type: 'Moneyline', odds: 2.40, stake: 200000, result: 'pending', profit_loss: 0, placed_at: '2026-05-03T18:00:00Z', settled_at: null },
  { id: '10', bankroll_id: '2', event_name: 'LOUD vs NAVI', sport: 'Esports', bet_type: 'Moneyline', odds: 1.55, stake: 100000, result: 'pending', profit_loss: 0, placed_at: '2026-05-03T15:00:00Z', settled_at: null },
];

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  bankrolls: [],
  bets: [],
  settings: { currency: 'IDR', theme: 'dark', defaultStakePct: 5, username: '', email: '' },
  isDemo: !isSupabaseConfigured,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'LOGIN': return { ...state, isAuthenticated: true, user: action.payload, loading: false };
    case 'LOGOUT': return { ...initialState, loading: false, isDemo: state.isDemo };
    case 'SET_DATA': return { ...state, ...action.payload, loading: false };
    case 'ADD_BET': return { ...state, bets: [action.payload, ...state.bets] };
    case 'UPDATE_BET': return { ...state, bets: state.bets.map(b => b.id === action.payload.id ? action.payload : b) };
    case 'DELETE_BET': return { ...state, bets: state.bets.filter(b => b.id !== action.payload) };
    case 'ADD_BANKROLL': return { ...state, bankrolls: [...state.bankrolls, action.payload] };
    case 'UPDATE_BANKROLL': return { ...state, bankrolls: state.bankrolls.map(b => b.id === action.payload.id ? action.payload : b) };
    case 'DELETE_BANKROLL': return { ...state, bankrolls: state.bankrolls.filter(b => b.id !== action.payload) };
    case 'UPDATE_SETTINGS': return { ...state, settings: { ...state.settings, ...action.payload } };
    default: return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, rawDispatch] = useReducer(reducer, initialState);

  // Wrapper dispatch yang sinkronkan ke Supabase
  const dispatch = useCallback(async (action) => {
    const userId = state.user?.id;

    if (isSupabaseConfigured && userId) {
      try {
        switch (action.type) {
          case 'ADD_BET': {
            const bet = await createBet(userId, action.payload);
            rawDispatch({ type: 'ADD_BET', payload: bet });
            return;
          }
          case 'UPDATE_BET': {
            const bet = await updateBet(action.payload.id, action.payload);
            rawDispatch({ type: 'UPDATE_BET', payload: bet });
            return;
          }
          case 'DELETE_BET': {
            await dbDeleteBet(action.payload);
            rawDispatch(action);
            return;
          }
          case 'ADD_BANKROLL': {
            const bankroll = await createBankroll(userId, action.payload);
            rawDispatch({ type: 'ADD_BANKROLL', payload: bankroll });
            return;
          }
          case 'UPDATE_BANKROLL': {
            const bankroll = await updateBankroll(action.payload.id, action.payload);
            rawDispatch({ type: 'UPDATE_BANKROLL', payload: bankroll });
            return;
          }
          case 'DELETE_BANKROLL': {
            await dbDeleteBankroll(action.payload);
            rawDispatch(action);
            return;
          }
          case 'LOGOUT': {
            await dbSignOut();
            rawDispatch(action);
            return;
          }
        }
      } catch (err) {
        console.error(`Supabase error [${action.type}]:`, err);
        alert('Error: ' + err.message);
        return;
      }
    }

    // Demo mode atau action lain
    if (action.type === 'ADD_BET' && !isSupabaseConfigured) {
      rawDispatch({ type: 'ADD_BET', payload: { ...action.payload, id: Date.now().toString() } });
      return;
    }
    if (action.type === 'ADD_BANKROLL' && !isSupabaseConfigured) {
      rawDispatch({ type: 'ADD_BANKROLL', payload: { ...action.payload, id: Date.now().toString() } });
      return;
    }
    rawDispatch(action);
  }, [state.user]);

  // Inisialisasi: cek session Supabase atau load demo data
  useEffect(() => {
    async function init() {
      if (isSupabaseConfigured && supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          const bankrolls = await fetchBankrolls(session.user.id);
          const bets = await fetchBets(session.user.id);
          rawDispatch({
            type: 'LOGIN',
            payload: session.user,
          });
          rawDispatch({
            type: 'SET_DATA',
            payload: {
              bankrolls,
              bets,
              settings: {
                currency: profile?.currency || 'IDR',
                theme: profile?.theme || 'dark',
                defaultStakePct: profile?.default_stake_pct || 5,
                username: profile?.username || session.user.user_metadata?.username || 'User',
                email: session.user.email,
              },
            },
          });
        } else {
          rawDispatch({ type: 'SET_LOADING', payload: false });
        }

        // Listen auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            const profile = await fetchProfile(session.user.id);
            const bankrolls = await fetchBankrolls(session.user.id);
            const bets = await fetchBets(session.user.id);
            rawDispatch({ type: 'LOGIN', payload: session.user });
            rawDispatch({
              type: 'SET_DATA',
              payload: {
                bankrolls, bets,
                settings: {
                  currency: profile?.currency || 'IDR',
                  theme: profile?.theme || 'dark',
                  defaultStakePct: profile?.default_stake_pct || 5,
                  username: profile?.username || session.user.user_metadata?.username || 'User',
                  email: session.user.email,
                },
              },
            });
          } else if (event === 'SIGNED_OUT') {
            rawDispatch({ type: 'LOGOUT' });
          }
        });
        return () => subscription.unsubscribe();
      } else {
        // Demo mode
        rawDispatch({ type: 'SET_LOADING', payload: false });
      }
    }
    init();
  }, []);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function formatCurrency(amount, currency = 'IDR') {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency }).format(amount);
}
