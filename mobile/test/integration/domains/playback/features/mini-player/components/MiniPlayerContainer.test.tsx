import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { State } from 'react-native-gesture-handler';
import type { LegacyPanGesture } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { MiniPlayerContainer } from '@/domains/playback/features/mini-player/components/MiniPlayerContainer';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { hapticTap } from '@test-support/mocks/shared/features/theme/lib/haptics';
import { usePlayer } from '@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayer';
import { usePlayerProgress } from '@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayerProgress';
import { provideTheme } from '@test-support/provideTheme';
import { queueItem } from '@test-support/queueFixtures';
import { signIn } from '@test-support/signIn';

jest.mock('@/shared/features/theme/lib/haptics', () =>
	require('@test-support/mocks/shared/features/theme/lib/haptics'),
);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('react-native-safe-area-context', () => ({
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));

jest.mock('@/domains/playback/shared/features/player/hooks/usePlayer', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayer'),
);

jest.mock('@/domains/playback/shared/features/player/hooks/usePlayerProgress', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayerProgress'),
);

const track: SoundCloudTrack = {
	id: 99,
	title: 'Tapped',
	description: null,
	duration: 1000,
	genre: null,
	artwork_url: null,
	permalink_url: 'https://soundcloud.com/artist/tapped',
	user: { id: 1, username: 'x', avatar_url: null, permalink_url: '' },
	playable: true,
};

const mockNext = jest.fn(async () => 'played' as const);
const mockPrevious = jest.fn(async () => 'played' as const);
const mockSeekTo = jest.fn();

function progressAt(currentTime: number) {
	jest.mocked(usePlayerProgress).mockReturnValue({ progress: 0, currentTime, duration: 200 });
}

function queueOf(currentItemId: string, ids: string[]) {
	queueStore.setState({
		queues: { me: { currentItemId, items: ids.map(queueItem), version: 1 } },
	});
}

function swipe(translationX: number, translationY = 0, velocityX = 0) {
	return act(() =>
		fireGestureHandler<LegacyPanGesture>(getByGestureTestId('mini-player-pan'), [
			{ state: State.BEGAN, translationX: 0, translationY: 0 },
			{ state: State.ACTIVE, translationX: translationX / 2, translationY: translationY / 2 },
			{ state: State.ACTIVE, translationX, translationY },
			{ state: State.END, translationX, translationY, velocityX },
		]),
	);
}

describe('MiniPlayerContainer', () => {
	beforeEach(() => {
		signIn('me');
		jest.mocked(usePlayer).mockReturnValue({
			player: { playing: false },
			seekTo: mockSeekTo,
		} as unknown as ReturnType<typeof usePlayer>);
		progressAt(0);
		queueStore.setState(queueStore.getInitialState());
		queueStore.setState({ queues: {}, next: mockNext, previous: mockPrevious });
		playerStore.setState(playerStore.getInitialState());
		playerStore.setState({ currentTrack: null, playbackState: 'idle', isModalOpen: false });
		connectStore.setState({
			target: { kind: 'local' },
			remoteStatus: null,
			controlPending: false,
		});
	});

	it('shows "Rien en lecture" without a track and opens the modal on tap', () => {
		render(<MiniPlayerContainer />);
		expect(screen.getByText('Rien en lecture')).toBeTruthy();
		expect(screen.getByText('Choisissez un titre pour commencer')).toBeTruthy();
		fireEvent.press(screen.getByText('Rien en lecture'));
		expect(playerStore.getState().isModalOpen).toBe(true);
	});

	it('disables play and next without a track', () => {
		const resume = jest.fn();
		playerStore.setState({ resume });
		render(<MiniPlayerContainer />);
		expect(screen.getByLabelText('Lecture')).toBeDisabled();
		expect(screen.getByLabelText('Piste suivante')).toBeDisabled();
		fireEvent.press(screen.getByLabelText('Lecture'));
		fireEvent.press(screen.getByLabelText('Piste suivante'));
		expect(resume).not.toHaveBeenCalled();
		expect(mockNext).not.toHaveBeenCalled();
		expect(hapticTap).not.toHaveBeenCalled();
	});

	it('opens the modal from the labelled info area', () => {
		playerStore.setState({ currentTrack: track, playbackState: 'paused' });
		render(<MiniPlayerContainer />);
		const info = screen.getByLabelText('Ouvrir le lecteur, Tapped, x');
		expect(info.props['accessibilityRole']).toBe('button');
		fireEvent.press(info);
		expect(playerStore.getState().isModalOpen).toBe(true);
	});

	it('wraps its buttons in a frame that is no button, so the web nests no <button>', () => {
		render(<MiniPlayerContainer />);
		const frame = screen.getByLabelText('Mini-lecteur', { includeHiddenElements: true });
		expect(frame.props['accessibilityRole']).toBe('none');
	});

	it('shows the track, then the empty state again after stop', () => {
		playerStore.setState({ currentTrack: track, playbackState: 'paused' });
		render(<MiniPlayerContainer />);
		expect(screen.getByText(track.title)).toBeTruthy();
		act(() => playerStore.getState().stop());
		expect(screen.getByText('Rien en lecture')).toBeTruthy();
	});

	describe('in remote mode', () => {
		function remoteStatus(ownerId: string) {
			return {
				ownerId,
				device: { deviceId: 'tablet', deviceName: 'Tablette', platform: 'android', model: 'Tab' },
				track: { id: 5, title: 'Sur la tablette', artist: 'Léa', artworkUrl: null },
				isPlaying: true,
				positionMs: 0,
				updatedAt: new Date().toISOString(),
			};
		}

		it("shows the friend's device track and « Sur Tablette de Léa »", () => {
			connectStore.setState({
				target: { kind: 'remote', ownerId: 'friend', deviceId: 'tablet', ownerUsername: 'Léa' },
				remoteStatus: remoteStatus('friend'),
				controlPending: false,
			});
			render(<MiniPlayerContainer />);
			expect(screen.getByText('Sur la tablette')).toBeTruthy();
			expect(screen.getByText('Sur Tablette de Léa')).toBeTruthy();
			expect(screen.getByLabelText('Pause')).not.toBeDisabled();
		});

		it('shows « Sur Tablette » for one of my devices', () => {
			connectStore.setState({
				target: { kind: 'remote', ownerId: 'me', deviceId: 'tablet' },
				remoteStatus: remoteStatus('me'),
				controlPending: false,
			});
			render(<MiniPlayerContainer />);
			expect(screen.getByText('Sur Tablette')).toBeTruthy();
		});

		it('shows no device line in local mode', () => {
			playerStore.setState({ currentTrack: track, playbackState: 'paused' });
			render(<MiniPlayerContainer />);
			expect(screen.queryByText(/^Sur /u)).toBeNull();
		});
	});

	describe('gestures (#311)', () => {
		const pause = jest.fn();
		const resume = jest.fn();

		function startPlaying(currentItemId = 'b', ids = ['a', 'b', 'c']) {
			playerStore.setState({
				currentTrack: track,
				playbackState: 'playing',
				queueItemId: currentItemId,
				pause,
				resume,
			});
			queueOf(currentItemId, ids);
			progressAt(1);
		}

		beforeEach(() => {
			startPlaying();
		});

		it('swipes left to the next track', () => {
			render(<MiniPlayerContainer />);
			swipe(-150);
			expect(mockNext).toHaveBeenCalledTimes(1);
			expect(mockPrevious).not.toHaveBeenCalled();
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('swipes right to the previous track', () => {
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(mockPrevious).toHaveBeenCalledTimes(1);
			expect(mockNext).not.toHaveBeenCalled();
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('springs back under the threshold', () => {
			render(<MiniPlayerContainer />);
			swipe(-40);
			swipe(40);
			expect(mockNext).not.toHaveBeenCalled();
			expect(mockPrevious).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('changes the track on a quick flick under the distance threshold', () => {
			render(<MiniPlayerContainer />);
			swipe(-40, 0, -1200);
			expect(mockNext).toHaveBeenCalledTimes(1);
		});

		it('does nothing without a next track', () => {
			startPlaying('c');
			render(<MiniPlayerContainer />);
			swipe(-150);
			expect(mockNext).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('restarts the track with a right swipe past a few seconds, with no previous item', () => {
			startPlaying('a');
			progressAt(10);
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(mockSeekTo).toHaveBeenCalledWith(0);
			expect(mockPrevious).not.toHaveBeenCalled();
		});

		it('does nothing on a right swipe in remote mode without a previous item', () => {
			queueOf('a', ['a', 'b']);
			connectStore.setState({
				target: { kind: 'remote', ownerId: 'me', deviceId: 'tablet' },
				remoteStatus: {
					ownerId: 'me',
					device: { deviceId: 'tablet', deviceName: 'Tablette', platform: 'android', model: 'Tab' },
					track: { id: 5, title: 'Sur la tablette', artist: 'Léa', artworkUrl: null },
					isPlaying: true,
					positionMs: 10_000,
					updatedAt: new Date().toISOString(),
				},
				controlPending: false,
			});
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(mockPrevious).not.toHaveBeenCalled();
			expect(mockSeekTo).not.toHaveBeenCalled();
		});

		it('swipes up to open the player modal', () => {
			render(<MiniPlayerContainer />);
			swipe(0, -80);
			expect(playerStore.getState().isModalOpen).toBe(true);
			expect(mockNext).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('keeps the tap and the play button working', () => {
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Pause'));
			expect(pause).toHaveBeenCalledTimes(1);
			expect(hapticTap).toHaveBeenCalledTimes(1);
			fireEvent.press(screen.getByText(track.title));
			expect(playerStore.getState().isModalOpen).toBe(true);
		});

		it('taps once on the next button', () => {
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Piste suivante'));
			expect(mockNext).toHaveBeenCalledTimes(1);
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('does not vibrate when the toggle is not allowed', () => {
			playerStore.setState({ playbackState: 'idle' });
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Lecture'));
			expect(pause).not.toHaveBeenCalled();
			expect(resume).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('only activates on a real drag, so taps reach the buttons', () => {
			render(<MiniPlayerContainer />);
			const { config } = getByGestureTestId('mini-player-pan') as LegacyPanGesture;
			expect(config).toMatchObject({
				activeOffsetXStart: -15,
				activeOffsetXEnd: 15,
				activeOffsetYStart: -15,
			});
		});
	});
});
