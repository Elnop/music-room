import { useState } from 'react';
import { useLinkedProviders } from '@/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedProviders';
import {
	useLinkAccount,
	useUnlinkAccount,
} from '@/domains/user/domains/auth/features/linked-accounts/hooks/useAccountLinking';
import { useLoadErrorToast } from '@/domains/user/domains/auth/features/linked-accounts/hooks/useLoadErrorToast';
import { useProviderButtons } from '@/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons';
import type { OAuthProvider } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import type { LinkedAccountsScreen } from '@/domains/user/domains/auth/features/linked-accounts/linkedAccountsTypes';

export function useLinkedAccountsScreen(): LinkedAccountsScreen {
	const providersQuery = useLinkedProviders();
	const [pending, setPending] = useState<OAuthProvider | null>(null);
	const onLink = useLinkAccount(setPending);
	const onUnlink = useUnlinkAccount(setPending);
	useLoadErrorToast(providersQuery);

	return {
		bottomPadding: useBottomPadding(),
		isLoading: providersQuery.isLoading,
		linkedProviders: providersQuery.data,
		actions: {
			pending,
			onLink,
			onUnlink,
			googleButton: useProviderButtons(() => onLink('google'), 'row'),
		},
	};
}
