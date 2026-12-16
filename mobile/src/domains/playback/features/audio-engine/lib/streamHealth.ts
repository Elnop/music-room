import { RENEWAL_HEALTHY_MS } from '@/domains/playback/shared/features/player/configs/playerConfig';
import { isLocalTarget } from '@/domains/playback/features/audio-engine/lib/isLocalTarget';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import type { StreamWatch } from '@/domains/playback/features/audio-engine/types/playbackEngineTypes';

type HealthySample = {
	statusId: number | string;
	positionMs: number;
	isPlaying: boolean;
};

export function noteHealthyPosition(watch: StreamWatch, sample: HealthySample): void {
	watch.loadedId = sample.statusId;
	watch.lastPositionMs = sample.positionMs;
	const { streamRenewed, startPositionMs } = playerStore.getState();
	const healthy = sample.positionMs >= (startPositionMs ?? 0) + RENEWAL_HEALTHY_MS;
	if (sample.isPlaying && streamRenewed && healthy) {
		playerStore.setState({ streamRenewed: false });
	}
}

export function recoverFailedStream(
	watch: StreamWatch,
	statusId: number | string,
	isPlaying: boolean,
): void {
	if (!isPlaying || watch.loadedId !== statusId) return;
	if (watch.handledId === statusId || !isLocalTarget()) return;
	watch.handledId = statusId;
	const { streamRenewed, renewStream, setTrackUnavailableError } = playerStore.getState();
	if (streamRenewed) {
		setTrackUnavailableError('Impossible de charger ce titre');
	} else {
		renewStream(watch.lastPositionMs, true, true);
	}
}
