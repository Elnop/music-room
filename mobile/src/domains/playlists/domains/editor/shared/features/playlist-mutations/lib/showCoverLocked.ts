import texts from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/locales/fr/coverLocked.json';
import { showAlert } from '@/shared/features/alerts/showAlert';
import type { CoverNavigation } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/types/coverActionsTypes';

export function showCoverLocked(navigation: CoverNavigation) {
	return showAlert('Réservé au Premium', texts.message, [
		{ text: 'Annuler', style: 'cancel' },
		{
			text: 'Paramètres',
			onPress: () =>
				navigation.getParent()?.navigate('ProfileTab', { screen: 'Settings', initial: false }),
		},
	]);
}
