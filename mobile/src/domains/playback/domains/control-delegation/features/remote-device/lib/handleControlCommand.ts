import { getSession } from '@/shared/features/backend/lib/authSession';
import {
	queueTrackToSoundCloud,
	trackToSoundCloud,
} from '@/domains/playback/shared/features/player/lib/trackToSoundCloud';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import type { DeviceCommand } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { ControlCommand } from '@/domains/playback/domains/control-delegation/features/remote-device/remoteDeviceTypes';

type PlayItemCommand = Extract<DeviceCommand, { action: 'play-item' }>;

function playItem({ item, positionMs, version }: PlayItemCommand): void {
	playerStore.getState().playTrack(trackToSoundCloud(item), item.id, positionMs);
	const me = getSession().user?.id;
	if (me) queueStore.getState().setCurrentItem(me, item.id, version);
	connectStore.getState().setLocal();
}

export function handleControlCommand(data: ControlCommand): void {
	const playback = playerStore.getState();
	switch (data.action) {
		case 'play':
			playback.resume();
			break;
		case 'pause':
			playback.pause();
			break;
		case 'play-item':
			playItem(data);
			break;
		case 'play-track':
			playback.playTrack(queueTrackToSoundCloud(data.track), undefined, data.positionMs);
			connectStore.getState().setLocal();
			break;
	}
}
