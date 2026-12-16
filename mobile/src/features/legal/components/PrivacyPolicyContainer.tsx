import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { openExternalUrl } from '@/shared/features/external-links/openExternalUrl';
import { showError } from '@/shared/features/theme/lib/toast';
import { PrivacyPolicyView } from '@/features/legal/components/presenters/PrivacyPolicyView';

export function PrivacyPolicyContainer() {
	const bottomPadding = useBottomPadding();

	return (
		<PrivacyPolicyView
			bottomPadding={bottomPadding}
			onOpenLink={(url) => openExternalUrl(url, showError)}
		/>
	);
}
