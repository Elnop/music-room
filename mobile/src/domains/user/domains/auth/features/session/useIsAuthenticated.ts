import { useAuthState } from '@/domains/user/domains/auth/shared/features/auth-client/hooks/useAuthState';

export function useIsAuthenticated(): boolean {
	return useAuthState((state) => state.isAuthenticated);
}
