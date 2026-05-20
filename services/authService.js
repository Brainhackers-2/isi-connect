import { supabase, signUp, signIn, signOut, resetPassword, getProfile } from './supabase';

export async function register({ email, password, fullName, filiere, niveau }) {
  const data = await signUp({ email, password, fullName, filiere, niveau });
  return data;
}

export async function login({ email, password }) {
  const data = await signIn({ email, password });
  const profile = await getProfile(data.user.id);
  return { ...data, profile };
}

export async function logout() {
  await signOut();
}

export async function sendPasswordReset(email) {
  await resetPassword(email);
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback);
}
