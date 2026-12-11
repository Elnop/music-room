import { useStore } from 'zustand';
import { pendingMovesStore } from '@/domains/playlists/domains/editor/shared/features/track-edits/pendingMovesStore';

export function usePendingMovesState<T>(selector: (state: { count: number }) => T): T {
	return useStore(pendingMovesStore, selector);
}
