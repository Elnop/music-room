import { useMutation } from '@tanstack/react-query';
import { signInWithProvider } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/lib/signIn';
import { oauthErrorMessage } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/lib/oauthErrorMessage';
import { isSignInCancelled } from '@/domains/user/domains/auth/shared/features/auth-client/lib/isSignInCancelled';
import type { OAuthProvider } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

type ProviderSignIn = {
	signIn: (provider: OAuthProvider) => void;
	isPending: boolean;
};

export function useProviderSignIn(onFailure: (message: string) => void): ProviderSignIn {
	const mutation = useMutation({ mutationFn: signInWithProvider });
	return {
		signIn: (provider) =>
			mutation.mutate(provider, {
				onError: (error) => {
					if (!isSignInCancelled(error)) onFailure(oauthErrorMessage(provider, error));
				},
			}),
		isPending: mutation.isPending,
	};
}
