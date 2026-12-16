import { useContext } from 'react';
import { PlayerContext } from '@/domains/playback/shared/features/player/configs/playerContextConfig';
import type { PlayerContextValue } from '@/domains/playback/shared/features/player/types/playerTypes';

export function usePlayer(): PlayerContextValue {
	const context = useContext(PlayerContext);
	if (!context) {
		throw new Error('usePlayer must be used within PlayerProvider');
	}
	return context;
}
