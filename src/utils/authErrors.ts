import { FirebaseError } from 'firebase/app';

const authErrorMap: Record<string, string> = {
  'auth/email-already-in-use': 'An account with this email already exists. Please log in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/user-not-found': 'No user found for that email address.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase Auth. Please enable it in the Firebase console.',
  'auth/configuration-not-found': 'Firebase Auth is not configured for this project. Verify your Firebase web app config and enable Email/Password sign-in.',
  'auth/internal-error': 'There was an internal Firebase error. Please try again later.'
};

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return authErrorMap[error.code] ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Unable to complete the request. Please try again.';
}
