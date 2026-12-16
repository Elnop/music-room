import { useProviderSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/hooks/useProviderSignIn';
import { useProviderButtons } from '@/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons';
import type { SocialSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/socialSignInTypes';

export function useSocialSignIn(onFailure: (message: string) => void): SocialSignIn {
	const provider = useProviderSignIn(onFailure);
	const googleButton = useProviderButtons(() => provider.signIn('google'), 'form');
	return {
		onGoogle: () => provider.signIn('google'),
		onFacebook: () => provider.signIn('facebook'),
		googleButton,
		isPending: provider.isPending,
	};
}
