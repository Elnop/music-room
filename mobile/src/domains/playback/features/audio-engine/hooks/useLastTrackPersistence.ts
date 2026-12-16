import { useEffect } from 'react';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { useLastTrackPurge } from '@/domains/playback/features/audio-engine/hooks/useLastTrackPurge';
import { useLastTrackRestore } from '@/domains/playback/features/audio-engine/hooks/useLastTrackRestore';
import { useLastTrackSaves } from '@/domains/playback/features/audio-engine/hooks/useLastTrackSaves';
import { watchLastTrackSaves } from '@/domains/playback/features/audio-engine/lib/watchLastTrackSaves';

export function useLastTrackPersistence(): void {
	const userId = useSession((session) => session?.user?.id ?? null);
	useLastTrackPurge(userId);
	const saveUserId = useLastTrackRestore(userId);

	useEffect(() => {
		if (!saveUserId) return;
		return watchLastTrackSaves(saveUserId);
	}, [saveUserId]);

	useLastTrackSaves(saveUserId);
}
