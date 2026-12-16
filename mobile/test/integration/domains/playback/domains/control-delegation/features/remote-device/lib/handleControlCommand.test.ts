import { handleControlCommand } from '@/domains/playback/domains/control-delegation/features/remote-device/lib/handleControlCommand';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const initialState = playerStore.getState();

const track = {
	id: 5,
	title: 'Track',
	description: null,
	duration: 180000,
	genre: null,
	artwork_url: null,
	permalink_url: 'https://soundcloud.com/artist/track',
	user: {
		id: 1,
		username: 'artist',
		avatar_url: null,
		permalink_url: 'https://soundcloud.com/artist',
	},
	playable: true,
} satisfies SoundCloudTrack;

beforeEach(() => {
	playerStore.setState(initialState, true);
	playerStore.getState().playTrack(track);
});

describe('remote commands received while the track is buffering (#803)', () => {
	it('keeps a remote pause, so the loaded track comes up paused', () => {
		handleControlCommand({ action: 'pause', fromUserId: 'remote' });
		playerStore.getState().setPlaybackReady();

		expect(playerStore.getState().playbackState).toBe('paused');
		expect(playerStore.getState().isPlaying).toBe(false);
	});

	it('lets a remote play that follows the pause start the loaded track', () => {
		handleControlCommand({ action: 'pause', fromUserId: 'remote' });
		handleControlCommand({ action: 'play', fromUserId: 'remote' });

		expect(playerStore.getState().resumeAfterLoad).toBe(true);
	});
});
