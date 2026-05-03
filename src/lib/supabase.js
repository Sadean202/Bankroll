import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-project'));

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ---- AUTH HELPERS ----

export async function signUp(email, password, username) {
  if (!supabase) return { user: { email, user_metadata: { username } }, error: null, demo: true };
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { username } }
  });
  return { user: data?.user, error };
}

export async function signIn(email, password) {
  if (!supabase) return { user: { email }, error: null, demo: true };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { user: data?.user, error };
}

export async function signInWithGoogle() {
  if (!supabase) return { error: { message: 'Supabase belum dikonfigurasi' } };
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/` }
  });
  return { data, error };
}

export async function signOut() {
  if (!supabase) return {};
  return await supabase.auth.signOut();
}

export async function getSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session;
}

// ---- BANKROLL CRUD ----

export async function fetchBankrolls(userId) {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('bankrolls')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) { console.error('fetchBankrolls:', error); return []; }
  return data;
}

export async function createBankroll(userId, bankroll) {
  if (!supabase) return bankroll;
  const { data, error } = await supabase
    .from('bankrolls')
    .insert({ ...bankroll, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBankroll(id, updates) {
  if (!supabase) return updates;
  const { data, error } = await supabase
    .from('bankrolls')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBankroll(id) {
  if (!supabase) return;
  const { error } = await supabase.from('bankrolls').delete().eq('id', id);
  if (error) throw error;
}

// ---- BETS CRUD ----

export async function fetchBets(userId) {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('bets')
    .select('*')
    .eq('user_id', userId)
    .order('placed_at', { ascending: false });
  if (error) { console.error('fetchBets:', error); return []; }
  return data;
}

export async function createBet(userId, bet) {
  if (!supabase) return bet;
  const { data, error } = await supabase
    .from('bets')
    .insert({ ...bet, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBet(id, updates) {
  if (!supabase) return updates;
  const { data, error } = await supabase
    .from('bets')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBet(id) {
  if (!supabase) return;
  const { error } = await supabase.from('bets').delete().eq('id', id);
  if (error) throw error;
}

// ---- PROFILE ----

export async function fetchProfile(userId) {
  if (!supabase) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
  return data;
}

export async function updateProfile(userId, updates) {
  if (!supabase) return updates;
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
