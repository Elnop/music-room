import { GoogleLinkSlot } from '@/domains/user/domains/auth/features/linked-accounts/components/presenters/GoogleLinkSlot';
import { LinkToggleButton } from '@/domains/user/domains/auth/features/linked-accounts/components/presenters/LinkToggleButton';
import type { OAuthProvider } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import type { LinkActions } from '@/domains/user/domains/auth/features/linked-accounts/linkedAccountsTypes';

type ProviderLinkActionProps = {
	provider: OAuthProvider;
	linked: boolean;
	actions: LinkActions;
};

export function ProviderLinkAction({ provider, linked, actions }: ProviderLinkActionProps) {
	const { pending, googleButton } = actions;
	const disabled = pending !== null;

	if (provider === 'google' && googleButton && !linked && pending !== provider) {
		return <GoogleLinkSlot slot={googleButton} disabled={disabled} />;
	}

	return (
		<LinkToggleButton
			provider={provider}
			linked={linked}
			pending={pending === provider}
			disabled={disabled}
			onPress={() => (linked ? actions.onUnlink(provider) : actions.onLink(provider))}
		/>
	);
}
