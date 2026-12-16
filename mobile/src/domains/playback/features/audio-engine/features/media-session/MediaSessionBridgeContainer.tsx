import { useMediaSession } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useMediaSession';

export function MediaSessionBridgeContainer(): null {
	useMediaSession();
	return null;
}
