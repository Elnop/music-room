import React from 'react';
import { PlayerContext } from '@/domains/playback/shared/features/player/configs/playerContextConfig';
import { usePlayerAudio } from '@/domains/playback/features/audio-engine/hooks/usePlayerAudio';
import { useLastTrackPersistence } from '@/domains/playback/features/audio-engine/hooks/useLastTrackPersistence';
import { useQueueAutoAdvance } from '@/domains/playback/features/audio-engine/hooks/useQueueAutoAdvance';
import { useStreamWatchdog } from '@/domains/playback/features/audio-engine/hooks/useStreamWatchdog';
import { useNextTrackPrefetch } from '@/domains/playback/features/audio-engine/hooks/useNextTrackPrefetch';
import { useAudioInterruption } from '@/domains/playback/features/audio-engine/hooks/useAudioInterruption';
import { useBackgroundKeepAlive } from '@/domains/playback/features/audio-engine/hooks/useBackgroundKeepAlive';
import { useAutoplayPrompt } from '@/domains/playback/features/audio-engine/hooks/useAutoplayPrompt';
import { usePlayerVolume } from '@/domains/playback/features/audio-engine/hooks/usePlayerVolume';
import { configureAudioMode } from '@/domains/playback/features/audio-engine/lib/configureAudioMode';
import { registerJsKeepAliveTask } from '@/domains/playback/features/audio-engine/lib/jsKeepAlive';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { MediaSessionBridgeContainer } from '@/domains/playback/features/audio-engine/features/media-session/MediaSessionBridgeContainer';

configureAudioMode();
registerJsKeepAliveTask();

type PlayerProviderProps = {
	children: React.ReactNode;
};

export function PlayerProvider({ children }: PlayerProviderProps) {
	const { player, seekTo } = usePlayerAudio();
	const loading = usePlayerState((state) => state.loading);
	const error = usePlayerState((state) => state.error);

	useLastTrackPersistence();
	useQueueAutoAdvance(player);
	useStreamWatchdog(player);
	useNextTrackPrefetch(player);
	useAudioInterruption(player);
	useBackgroundKeepAlive();
	useAutoplayPrompt(player);
	usePlayerVolume(player);

	const value = React.useMemo(
		() => ({ player, seekTo, loading, error }),
		[player, seekTo, loading, error],
	);

	return (
		<PlayerContext.Provider value={value}>
			<MediaSessionBridgeContainer />
			{children}
		</PlayerContext.Provider>
	);
}
