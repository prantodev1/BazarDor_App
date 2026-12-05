import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Onboarding persistence.
 *
 * The key is versioned so a future onboarding redesign can show the new
 * slides once without touching the old value.
 */
export const ONBOARDING_COMPLETED_KEY = 'bazardor:onboarding-completed:v1';

/**
 * Returns `true` only when the flag was written successfully.
 * Any storage failure is treated as "not completed" so the user is never
 * locked out of the app; they simply see the onboarding again.
 */
export async function hasCompletedOnboarding() {
  try {
    return (await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)) === 'true';
  } catch (error) {
    console.warn('Bazar Dor: onboarding status could not be read.', error);
    return false;
  }
}

export async function completeOnboarding() {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    return true;
  } catch (error) {
    console.warn('Bazar Dor: onboarding status could not be saved.', error);
    return false;
  }
}

/**
 * Development helper: clears the flag so the onboarding can be replayed.
 */
export async function resetOnboarding() {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
    return true;
  } catch (error) {
    console.warn('Bazar Dor: onboarding status could not be reset.', error);
    return false;
  }
}
