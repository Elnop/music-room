import { useConnectState } from '@/domains/playback/shared/features/player/hooks/useConnectState';

export function useIsLocalTarget(): boolean {
	return useConnectState((state) => state.target.kind === 'local');
}
