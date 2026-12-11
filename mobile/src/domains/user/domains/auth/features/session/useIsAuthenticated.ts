import { useAuthState } from '@/domains/user/domains/auth/shared/features/sign-in/hooks/useAuthState';

export function useIsAuthenticated(): boolean {
	return useAuthState((state) => state.isAuthenticated);
}
