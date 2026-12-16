import { useLinkedAccountsScreen } from '@/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedAccountsScreen';
import { LinkedAccountsView } from '@/domains/user/domains/auth/features/linked-accounts/components/presenters/LinkedAccountsView';

export function LinkedAccountsContainer() {
	const screen = useLinkedAccountsScreen();

	return <LinkedAccountsView screen={screen} />;
}
