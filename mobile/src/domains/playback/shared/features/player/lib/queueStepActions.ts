import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { queueApi } from '@/domains/playback/shared/features/player/lib/queueApi';
import { playPlaylistError } from '@/domains/playback/shared/features/player/lib/playPlaylistError';
import { asStep, runStep } from '@/domains/playback/shared/features/player/lib/queueStepRunner';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import type {
	QueueGet,
	QueueStepOutcome,
	QueueStoreState,
} from '@/domains/playback/shared/features/player/types/queueTypes';

type QueueStepActions = Pick<QueueStoreState, 'next' | 'previous' | 'playItem' | 'playPlaylist'>;

async function stepNext(get: QueueGet): Promise<QueueStepOutcome> {
	const outcome = await runStep((call) => queueApi.next(call), 'Next', get().applyState);
	if (outcome === 'boundary' && connectStore.getState().target.kind === 'local') {
		playerStore.getState().stop();
	}
	return outcome;
}

export function queueStepActions(get: QueueGet): QueueStepActions {
	return {
		next: () => stepNext(get),
		previous: () => runStep((call) => queueApi.previous(call), 'Previous', get().applyState),
		playItem: (itemId) =>
			runStep(
				asStep((call) => queueApi.playItem(itemId, call)),
				'Play item',
				get().applyState,
				{
					errorMessage: (error) => apiErrorMessage(error, 'Impossible de lire ce titre'),
				},
			),
		playPlaylist: (playlistId, startTrackId) =>
			runStep(
				asStep((call) => queueApi.playPlaylist(playlistId, call, startTrackId)),
				'Play playlist',
				get().applyState,
				{ errorMessage: playPlaylistError },
			),
	};
}
