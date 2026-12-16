import { showAlert } from '@/shared/features/alerts/showAlert';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';

export function showAutoplayPrompt(play: () => void): void {
	const { setBlocked } = autoplayStore.getState();
	const title = playerStore.getState().currentTrack?.title;
	showAlert(
		'Cliquer pour activer le son',
		title ? `Le navigateur attend un clic pour lire « ${title} ».` : '',
		[
			{ text: 'Plus tard', style: 'cancel', onPress: () => setBlocked(false) },
			{
				text: 'Activer le son',
				onPress: () => {
					play();
					setBlocked(false);
					playerStore.getState().resume();
				},
			},
		],
	);
}
