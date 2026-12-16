import { createContext } from 'react';
import type { PlayerContextValue } from '@/domains/playback/shared/features/player/types/playerTypes';

export const PlayerContext = createContext<PlayerContextValue | null>(null);
