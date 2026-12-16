import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { authStore } from '@/domains/user/domains/auth/shared/features/auth-client/authStore';
import { useAuthState } from '@/domains/user/domains/auth/shared/features/auth-client/hooks/useAuthState';
import * as providersApi from '@/domains/user/domains/auth/features/linked-accounts/providersApi';
import { signInWithGoogle } from '@/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn';
import { signInWithFacebook } from '@/domains/user/domains/auth/shared/features/auth-client/lib/facebookSignIn';
import type {
	LinkedProvidersResponse,
	OAuthProvider,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

function accessToken(): string {
	const token = authStore.getState().accessToken;
	if (!token) throw new Error('No access token available');
	return token;
}

function useSignedInUserId(): string {
	return useAuthState((state) => state.user?.id ?? '');
}

export function useLinkedProviders() {
	const userId = useSignedInUserId();
	const signedIn = useAuthState((state) => state.accessToken !== null);
	return useQuery({
		queryKey: queryKeys.auth.providers(userId),
		queryFn: () => providersApi.getLinkedProviders(accessToken()),
		select: (response: LinkedProvidersResponse) => response.providers,
		enabled: signedIn,
		staleTime: STALE.none,
		refetchOnMount: 'always',
		retry: false,
	});
}

export function useLinkProvider() {
	const userId = useSignedInUserId();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (provider: OAuthProvider) => {
			const token = provider === 'google' ? await signInWithGoogle() : await signInWithFacebook();
			return providersApi.linkProvider(accessToken(), provider, token);
		},
		onSuccess: (response) => queryClient.setQueryData(queryKeys.auth.providers(userId), response),
	});
}

export function useUnlinkProvider() {
	const userId = useSignedInUserId();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (provider: OAuthProvider) => {
			await providersApi.unlinkProvider(accessToken(), provider);
			await queryClient.refetchQueries(
				{ queryKey: queryKeys.auth.providers(userId), type: 'active' },
				{ throwOnError: true },
			);
		},
	});
}
