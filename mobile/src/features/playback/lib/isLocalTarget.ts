import { connectStore } from '@/features/playback/shared/features/player/stores/connectStore';

export function isLocalTarget(): boolean {
	return connectStore.getState().target.kind === 'local';
}
