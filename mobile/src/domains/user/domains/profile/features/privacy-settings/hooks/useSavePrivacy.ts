import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useUpdatePrivacyMutation } from '@/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations';
import type { usePrivacyDraft } from '@/domains/user/domains/profile/features/privacy-settings/hooks/usePrivacyDraft';
import { useUnsavedPrivacyGuard } from '@/domains/user/domains/profile/features/privacy-settings/hooks/useUnsavedPrivacyGuard';
import type { PrivacySave } from '@/domains/user/domains/profile/features/privacy-settings/privacySettingsTypes';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { showError } from '@/shared/features/theme/lib/toast';
import type { ProfilePrivacy } from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';

export function useSavePrivacy(draft: ReturnType<typeof usePrivacyDraft>): PrivacySave {
	const navigation = useNavigation();
	const updateMutation = useUpdatePrivacyMutation();
	const savedRef = useUnsavedPrivacyGuard(draft.hasChanges);

	const onSave = useCallback(async () => {
		if (!draft.privacy) return;

		try {
			await updateMutation.mutateAsync(visibilitySettings(draft.privacy));
			savedRef.current = true;
			draft.reset();
			navigation.goBack();
		} catch (err) {
			showError(apiErrorMessage(err, "Impossible d'enregistrer les paramètres de confidentialité"));
		}
	}, [navigation, draft, updateMutation, savedRef]);

	return { isSaving: updateMutation.isPending, hasChanges: draft.hasChanges, onSave };
}

function visibilitySettings(privacy: ProfilePrivacy) {
	return {
		emailVisibility: privacy.emailVisibility,
		bioVisibility: privacy.bioVisibility,
		avatarVisibility: privacy.avatarVisibility,
		musicPreferencesVisibility: privacy.musicPreferencesVisibility,
	};
}
