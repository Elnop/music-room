import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { useNowPlaying } from '@/domains/playback/shared/features/player/hooks/useNowPlaying';
import { THIS_DEVICE_LABEL } from '@/shared/features/platform/platformConfig';
import { usePanelArtwork } from '@/domains/playback/features/now-playing-panel/hooks/usePanelArtwork';
import { usePanelNavigation } from '@/domains/playback/features/now-playing-panel/hooks/usePanelNavigation';
import { usePanelTrackActions } from '@/domains/playback/features/now-playing-panel/hooks/usePanelTrackActions';
import { usePanelUpNext } from '@/domains/playback/features/now-playing-panel/hooks/usePanelUpNext';
import type { NowPlayingPanelData } from '@/domains/playback/features/now-playing-panel/nowPlayingPanelTypes';

export function useNowPlayingPanel(): NowPlayingPanelData {
	const navigation = usePanelNavigation();
	const nowPlaying = useNowPlaying();
	const next = usePanelUpNext(nowPlaying.isRemote);
	const artwork = usePanelArtwork(nowPlaying.track);
	const trackActions = usePanelTrackActions(next.source);
	return {
		...navigation,
		...artwork,
		...trackActions,
		track: nowPlaying.track,
		deviceLabel: nowPlaying.deviceLabel ?? THIS_DEVICE_LABEL,
		isRemote: nowPlaying.isRemote,
		upNext: next.items,
		upNextTotal: next.total,
		onPlayItem: (itemId) => {
			void queueStore.getState().playItem(itemId);
		},
	};
}
