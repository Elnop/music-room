import { profileListening } from '@/app/profileListening';
import type { FriendListeningResult } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';

const track = { id: 7, title: 'Song', artist: 'Artist', artworkUrl: null };

function friendListening(overrides: Partial<FriendListeningResult> = {}): FriendListeningResult {
	return {
		devices: [],
		canControl: true,
		isLoading: false,
		error: null,
		controlError: null,
		remotePlay: jest.fn(),
		remotePause: jest.fn(),
		...overrides,
	};
}

describe('profileListening', () => {
	it('renames the control flag and the remote actions', () => {
		const source = friendListening();

		const result = profileListening(source);

		expect(result.canControlMusic).toBe(true);
		expect(result.onRemotePlay).toBe(source.remotePlay);
		expect(result.onRemotePause).toBe(source.remotePause);
	});

	it('keeps the loading state and the control error', () => {
		const controlError = { code: 'DEVICE_OFFLINE', message: 'offline' } as never;

		const result = profileListening(friendListening({ isLoading: true, controlError }));

		expect(result.isLoading).toBe(true);
		expect(result.controlError).toBe(controlError);
	});

	it('reduces each device to what the profile displays', () => {
		const device = {
			ownerId: 'u1',
			device: { deviceId: 'd1' },
			track,
			isPlaying: true,
			positionMs: 10,
			updatedAt: 'now',
			controllable: false,
		} as never;

		const result = profileListening(friendListening({ devices: [device] }));

		expect(result.devices).toStrictEqual([
			{ deviceId: 'd1', track, isPlaying: true, controllable: false },
		]);
	});
});
