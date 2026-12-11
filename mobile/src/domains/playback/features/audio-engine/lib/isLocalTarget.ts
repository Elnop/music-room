import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';

export function isLocalTarget(): boolean {
	return connectStore.getState().target.kind === 'local';
}
