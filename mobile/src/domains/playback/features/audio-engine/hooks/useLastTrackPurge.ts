import { useEffect, useRef } from 'react';
import { onSessionEnd } from '@/shared/features/backend/lib/sessionEnd';
import { logger } from '@/shared/features/logging/logger';
import { lastTrackStorage } from '@/domains/playback/features/audio-engine/lib/lastTrackStorage';

export function useLastTrackPurge(userId: string | null): void {
	const userIdRef = useRef(userId);

	useEffect(() => {
		userIdRef.current = userId;
	}, [userId]);

	useEffect(
		() =>
			onSessionEnd(() => {
				const endingUserId = userIdRef.current;
				if (!endingUserId) return;
				void lastTrackStorage
					.clear(endingUserId)
					.catch((error) => logger.warn('[lastTrackStorage] Clear failed', error));
			}),
		[],
	);
}
