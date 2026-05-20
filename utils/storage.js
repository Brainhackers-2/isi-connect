import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = '@isi_connect:onboarding_done';

export async function isOnboardingDone() {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function markOnboardingDone() {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  } catch {}
}

export async function clearAllStorage() {
  try {
    await AsyncStorage.clear();
  } catch {}
}
