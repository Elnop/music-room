import { useEffect } from 'react';
import { useUserMusicPreferences } from '@/features/user/features/profile/shared/features/profile/hooks/useProfileQueries';
import { useGenreSelection } from '@/features/user/features/profile/features/music-preferences/hooks/useGenreSelection';
import { useSaveMusicPreferences } from '@/features/user/features/profile/features/music-preferences/hooks/useSaveMusicPreferences';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { showError } from '@/shared/features/theme/lib/toast';

export function useMusicPreferences() {
	const bottomPadding = useBottomPadding();
	const preferencesQuery = useUserMusicPreferences();
	const selection = useGenreSelection(preferencesQuery.data?.genres);
	const save = useSaveMusicPreferences(selection);

	useEffect(() => {
		if (preferencesQuery.isError && preferencesQuery.error) {
			showError(apiErrorMessage(preferencesQuery.error, 'Impossible de charger vos préférences'));
		}
	}, [preferencesQuery.isError, preferencesQuery.error]);

	return {
		bottomPadding,
		isLoading: preferencesQuery.isLoading,
		selection: { selectedGenres: selection.selectedGenres, onGenreToggle: selection.onGenreToggle },
		save,
	};
}
