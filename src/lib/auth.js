// ShiftIn — Supabase Authentication Service
import AppState from './state.js';
import { getClient } from './supabase.js';
import { SUPABASE_URL } from '../config.js';

const isMock = !SUPABASE_URL || SUPABASE_URL === 'YOUR_SUPABASE_URL';

let initialized = false;
let _authReadyResolve;
const _authReady = new Promise(r => { _authReadyResolve = r; });

function _mapUser(su) {
  if (!su) return null;
  return {
    uid: su.id,
    email: su.email,
    phone: su.phone,
    displayName: su.user_metadata?.full_name || su.user_metadata?.name || '',
    photoURL: su.user_metadata?.avatar_url || ''
  };
}

async function init() {
  if (initialized) return;

  if (isMock) {
    initialized = true;
    const storedUser = localStorage.getItem('mock_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        delete parsed.password;
        AppState.set({ user: parsed });
      } catch {}
    }
    if (_authReadyResolve) { _authReadyResolve(); _authReadyResolve = null; }
    return;
  }

  try {
    const sb = await getClient();
    
    // Listen for changes (this will also fire an INITIAL_SESSION event immediately)
    sb.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        AppState.set({ user: _mapUser(session.user) });
      } else {
        AppState.set({ user: null, profile: null });
      }
      
      // Signal auth ready if it hasn't been yet
      if (_authReadyResolve) { _authReadyResolve(); _authReadyResolve = null; }
    });

    initialized = true;
  } catch (e) {
    console.error('Supabase Auth initialization failed:', e);
    if (_authReadyResolve) { _authReadyResolve(); _authReadyResolve = null; }
    throw e;
  }
}

export function waitForAuthReady() {
  if (isMock) return init();
  return init().then(() => _authReady);
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

export async function signInWithGoogle() {
  await init();
  if (isMock) {
    await delay(500);
    const user = { uid: 'mock_google_uid', email: 'test@student.com', displayName: 'Test User', photoURL: 'https://i.pravatar.cc/150' };
    localStorage.setItem('mock_user', JSON.stringify(user));
    AppState.set({ user });
    return user;
  }
  const sb = await getClient();
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname
    }
  });
  if (error) throw error;
  return null; // Will redirect
}

let _pendingPhone = null;

// Note: recaptchaContainerId is ignored for Supabase but kept in signature for compatibility
export async function sendPhoneOTP(phoneNumber, recaptchaContainerId) {
  await init();
  if (isMock) {
    await delay(500);
    _pendingPhone = phoneNumber;
    return true;
  }
  const sb = await getClient();
  const { error } = await sb.auth.signInWithOtp({ phone: phoneNumber });
  if (error) throw error;
  _pendingPhone = phoneNumber;
  return true;
}

export async function verifyPhoneOTP(code) {
  if (!_pendingPhone) throw new Error('Send OTP first');
  if (isMock) {
    await delay(500);
    if (code !== '123456') throw new Error('Invalid OTP (use 123456 for testing)');
    const user = { uid: 'mock_phone_' + _pendingPhone, phone: _pendingPhone };
    localStorage.setItem('mock_user', JSON.stringify(user));
    AppState.set({ user });
    return user;
  }
  const sb = await getClient();
  const { data, error } = await sb.auth.verifyOtp({
    phone: _pendingPhone,
    token: code,
    type: 'sms'
  });
  if (error) throw error;
  return _mapUser(data.user);
}

export function getCurrentUser() {
  return AppState.get('user');
}

export async function signInWithEmail(email, password) {
  await init();
  if (isMock) {
    await delay(500);
    const users = JSON.parse(localStorage.getItem('mock_users') || '{}');
    const stored = users[email.toLowerCase()];
    if (!stored || stored.password !== password) throw new Error('Invalid email or password. Please check your credentials.');
    const { password: _, ...user } = stored;
    localStorage.setItem('mock_user', JSON.stringify(user));
    AppState.set({ user });
    return user;
  }
  const sb = await getClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return _mapUser(data.user);
}

export async function signUpWithEmail(email, password) {
  await init();
  if (isMock) {
    await delay(500);
    const users = JSON.parse(localStorage.getItem('mock_users') || '{}');
    if (users[email.toLowerCase()]) throw new Error('An account with this email already exists.');
    const userWithPass = { uid: 'mock_uid_' + Date.now(), email, password };
    users[email.toLowerCase()] = userWithPass;
    localStorage.setItem('mock_users', JSON.stringify(users));
    const { password: _, ...user } = userWithPass;
    localStorage.setItem('mock_user', JSON.stringify(user));
    AppState.set({ user });
    return user;
  }
  const sb = await getClient();
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) throw error;
  return _mapUser(data.user);
}

export async function resetPassword(email) {
  await init();
  if (isMock) {
    await delay(500);
    const users = JSON.parse(localStorage.getItem('mock_users') || '{}');
    if (!users[email.toLowerCase()]) throw new Error('No account found with this email address.');
    return true;
  }
  const sb = await getClient();
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname + '#/reset-password'
  });
  if (error) throw error;
  return true;
}

export async function signOut() {
  await init();
  if (isMock) {
    localStorage.removeItem('mock_user');
    AppState.clear();
    return;
  }
  const sb = await getClient();
  await sb.auth.signOut();
  AppState.clear();
}

export { init as initAuth };
