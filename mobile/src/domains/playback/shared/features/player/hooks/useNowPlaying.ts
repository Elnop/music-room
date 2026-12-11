import { useLocalNowPlaying } from '@/domains/playback/shared/features/player/hooks/useLocalNowPlaying';
import { useRemoteNowPlaying } from '@/domains/playback/shared/features/player/hooks/useRemoteNowPlaying';
import type { NowPlaying } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useNowPlaying(): NowPlaying {
	const remote = useRemoteNowPlaying();
	const local = useLocalNowPlaying();
	return remote ?? local;
}
