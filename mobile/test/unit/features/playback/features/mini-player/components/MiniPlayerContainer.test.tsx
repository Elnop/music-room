import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { State } from 'react-native-gesture-handler';
import type { PanGesture } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { createStore } from 'zustand';
import { MiniPlayerContainer } from '@/features/playback/features/mini-player/components/MiniPlayerContainer';
import { playerStore } from '@/features/playback/shared/features/player/stores/playerStore';
import { queueStore } from '@/features/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/features/playback/shared/features/player/stores/connectStore';
import { registerAuthSession } from '@/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';
import type { NowPlaying } from '@/features/playback/shared/features/player/types/playerTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { hapticTap } from '@/shared/features/theme/lib/haptics';

jest.mock('@/shared/features/theme/lib/haptics', () => ({
	hapticTap: jest.fn(),
	hapticSelection: jest.fn(),
	hapticSuccess: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () => {
	const { originalTheme } = jest.requireActual('@/features/shell/configs/originalThemeConfig');
	return { useTheme: () => ({ theme: originalTheme }) };
});

jest.mock('react-native-safe-area-context', () => ({
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/backend/deviceService', () => ({
	getAppVersion: () => '1.2.3',
}));

jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));

let mockNowPlaying: NowPlaying | undefined;
jest.mock('@/features/playback/shared/features/player/hooks/useNowPlaying', () => ({
	useNowPlaying: () =>
		mockNowPlaying ??
		jest
			.requireActual('@/features/playback/shared/features/player/hooks/useNowPlaying')
			.useNowPlaying(),
}));

jest.mock('@/features/playback/shared/features/player/hooks/usePlayer', () => ({
	usePlayer: () => ({ player: { playing: false } }),
}));

jest.mock('@/features/playback/shared/features/player/hooks/usePlayerProgress', () => ({
	usePlayerProgress: () => ({ progress: 0, currentTime: 0, duration: 0 }),
}));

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

const testSessionStore = createStore<SessionView>(() => ({
	user: { id: 'me' } as UserProfile,
	accessToken: 'test-token',
	isAuthenticated: true,
}));

registerAuthSession({
	store: testSessionStore,
	isTokenExpiringSoon: () => false,
	refreshAccessToken: async () => true,
});

const mockNext = jest.fn(async () => 'played' as const);

function nowPlaying(overrides: Partial<NowPlaying> = {}): NowPlaying {
	return {
		isRemote: false,
		track: { id: 1, title: 'Song', artist: 'Artist', artworkUrl: null },
		isPlaying: true,
		isLoading: false,
		canToggle: true,
		positionMs: 1000,
		durationMs: 200_000,
		deviceLabel: null,
		toggle: jest.fn(),
		next: jest.fn(),
		previous: jest.fn(),
		hasNext: true,
		hasPrevious: true,
		...overrides,
	};
}

function swipe(translationX: number, translationY = 0, velocityX = 0) {
	return act(() =>
		fireGestureHandler<PanGesture>(getByGestureTestId('mini-player-pan'), [
			{ state: State.BEGAN, translationX: 0, translationY: 0 },
			{ state: State.ACTIVE, translationX: translationX / 2, translationY: translationY / 2 },
			{ state: State.ACTIVE, translationX, translationY },
			{ state: State.END, translationX, translationY, velocityX },
		]),
	);
}

describe('MiniPlayerContainer', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockNowPlaying = undefined;
		queueStore.setState({ queues: {}, next: mockNext });
		playerStore.setState({ currentTrack: null, playbackState: 'idle', isModalOpen: false });
		testSessionStore.setState({
			user: { id: 'me' } as UserProfile,
			accessToken: 'test-token',
			isAuthenticated: true,
		});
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
		expect(info.props.accessibilityRole).toBe('button');
		fireEvent.press(info);
		expect(playerStore.getState().isModalOpen).toBe(true);
	});

	it('wraps its buttons in a frame that is no button, so the web nests no <button>', () => {
		render(<MiniPlayerContainer />);
		const frame = screen.getByLabelText('Mini-lecteur', { includeHiddenElements: true });
		expect(frame.props.accessibilityRole).toBe('none');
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
		let playing: NowPlaying;

		beforeEach(() => {
			playing = nowPlaying();
			mockNowPlaying = playing;
		});

		it('swipes left to the next track', () => {
			render(<MiniPlayerContainer />);
			swipe(-150);
			expect(playing.next).toHaveBeenCalledTimes(1);
			expect(playing.previous).not.toHaveBeenCalled();
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('swipes right to the previous track', () => {
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(playing.previous).toHaveBeenCalledTimes(1);
			expect(playing.next).not.toHaveBeenCalled();
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('springs back under the threshold', () => {
			render(<MiniPlayerContainer />);
			swipe(-40);
			swipe(40);
			expect(playing.next).not.toHaveBeenCalled();
			expect(playing.previous).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('changes the track on a quick flick under the distance threshold', () => {
			render(<MiniPlayerContainer />);
			swipe(-40, 0, -1200);
			expect(playing.next).toHaveBeenCalledTimes(1);
		});

		it('does nothing without a next track', () => {
			playing = nowPlaying({ hasNext: false });
			mockNowPlaying = playing;
			render(<MiniPlayerContainer />);
			swipe(-150);
			expect(playing.next).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('restarts the track with a right swipe past a few seconds, with no previous item', () => {
			playing = nowPlaying({ hasPrevious: false, positionMs: 10_000 });
			mockNowPlaying = playing;
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(playing.previous).toHaveBeenCalledTimes(1);
		});

		it('does nothing on a right swipe in remote mode without a previous item', () => {
			playing = nowPlaying({
				isRemote: true,
				hasPrevious: false,
				positionMs: 10_000,
			});
			mockNowPlaying = playing;
			render(<MiniPlayerContainer />);
			swipe(150);
			expect(playing.previous).not.toHaveBeenCalled();
		});

		it('swipes up to open the player modal', () => {
			render(<MiniPlayerContainer />);
			swipe(0, -80);
			expect(playerStore.getState().isModalOpen).toBe(true);
			expect(playing.next).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('keeps the tap and the play button working', () => {
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Pause'));
			expect(playing.toggle).toHaveBeenCalledTimes(1);
			expect(hapticTap).toHaveBeenCalledTimes(1);
			fireEvent.press(screen.getByText('Song'));
			expect(playerStore.getState().isModalOpen).toBe(true);
		});

		it('taps once on the next button', () => {
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Piste suivante'));
			expect(playing.next).toHaveBeenCalledTimes(1);
			expect(hapticTap).toHaveBeenCalledTimes(1);
		});

		it('does not vibrate when the toggle is not allowed', () => {
			playing = nowPlaying({ canToggle: false });
			mockNowPlaying = playing;
			render(<MiniPlayerContainer />);
			fireEvent.press(screen.getByLabelText('Pause'));
			expect(playing.toggle).not.toHaveBeenCalled();
			expect(hapticTap).not.toHaveBeenCalled();
		});

		it('only activates on a real drag, so taps reach the buttons', () => {
			render(<MiniPlayerContainer />);
			const { config } = getByGestureTestId('mini-player-pan') as PanGesture;
			expect(config).toMatchObject({
				activeOffsetXStart: -15,
				activeOffsetXEnd: 15,
				activeOffsetYStart: -15,
			});
		});
	});
});
