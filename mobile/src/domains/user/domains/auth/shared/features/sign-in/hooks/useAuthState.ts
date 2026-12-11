import { useStore } from 'zustand';
import { authStore } from '@/domains/user/domains/auth/shared/features/sign-in/authStore';
import type { AuthState } from '@/domains/user/domains/auth/shared/features/sign-in/types/authStateTypes';

export function useAuthState<T>(selector: (state: AuthState) => T): T {
	return useStore(authStore, selector);
}
