import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PlayerBarContainer } from '@/features/playback/features/player-bar/components/PlayerBarContainer';
import { playerStore } from '@/features/playback/shared/features/player/stores/playerStore';
import { nowPlayingPanelStore } from '@/features/playback/shared/features/panel/nowPlayingPanelStore';
import { volumeStore } from '@/features/playback/shared/features/volume/volumeStore';
import type { PlayerSheets } from '@/features/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import type { NowPlaying } from '@/features/playback/shared/features/player/types/playerTypes';
import { Text } from '@/shared/features/theme/components/Text';

const mockSeekTo = jest.fn();
const mockPrevious = jest.fn();
const mockNext = jest.fn();
const mockToggle = jest.fn();

let mockNowPlaying: NowPlaying;

jest.mock('@/shared/features/theme/lib/haptics', () => ({
	hapticTap: jest.fn(),
	hapticSelection: jest.fn(),
	hapticSuccess: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () => {
	const { originalTheme } = jest.requireActual('@/features/shell/configs/originalThemeConfig');
	return { useTheme: () => ({ theme: originalTheme }) };
});

jest.mock('@/features/playback/shared/features/player/hooks/usePlayer', () => ({
	usePlayer: () => ({ player: { volume: 1 }, seekTo: mockSeekTo, loading: false, error: null }),
}));

jest.mock('@/features/playback/shared/features/player/hooks/useNowPlaying', () => ({
	useNowPlaying: () => mockNowPlaying,
}));

jest.mock('@react-native-community/slider', () => {
	const { View } = jest.requireActual('react-native');
	return {
		__esModule: true,
		default: (props: Record<string, unknown>) => <View testID="slider" {...props} />,
	};
});

function playing(overrides: Partial<NowPlaying> = {}): NowPlaying {
	return {
		isRemote: false,
		track: { id: 1, title: 'Goofy Goober Rock', artist: 'Matthew', artworkUrl: null },
		isPlaying: true,
		isLoading: false,
		canToggle: true,
		positionMs: 30_000,
		durationMs: 200_000,
		deviceLabel: null,
		toggle: mockToggle,
		next: mockNext,
		previous: mockPrevious,
		hasNext: true,
		hasPrevious: true,
		...overrides,
	};
}

const sheets: PlayerSheets = {
	QueueModal: ({ visible }) => (visible ? <Text>queue-sheet</Text> : null),
	DevicePicker: ({ visible }) => (visible ? <Text>devices-sheet</Text> : null),
};

function seekSlider() {
	return screen.getAllByTestId('slider', { includeHiddenElements: true })[0];
}
function volumeSlider() {
	return screen.getByLabelText('Volume');
}

describe('PlayerBarContainer', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockNowPlaying = playing();
		playerStore.setState({ isModalOpen: false });
		nowPlayingPanelStore.setState({ isOpen: false });
		volumeStore.setState({ volume: 1, muted: false });
	});

	it('shows the track with the elapsed time and the length', () => {
		render(<PlayerBarContainer {...sheets} />);
		expect(screen.getByText('Goofy Goober Rock')).toBeTruthy();
		expect(screen.getByText('0:30')).toBeTruthy();
		expect(screen.getByText('3:20')).toBeTruthy();
	});

	it('goes back, toggles and skips', () => {
		render(<PlayerBarContainer {...sheets} />);
		fireEvent.press(screen.getByLabelText('Piste précédente'));
		fireEvent.press(screen.getByLabelText('Pause'));
		fireEvent.press(screen.getByLabelText('Piste suivante'));
		expect(mockPrevious).toHaveBeenCalledWith();
		expect(mockToggle).toHaveBeenCalledWith();
		expect(mockNext).toHaveBeenCalledWith();
	});

	it('seeks where the progress bar is clicked', () => {
		render(<PlayerBarContainer {...sheets} />);
		act(() => seekSlider().props.onSlidingComplete(120));
		expect(mockSeekTo).toHaveBeenCalledWith(120);
	});

	it('never seeks nor sets the volume of a remote device', () => {
		mockNowPlaying = playing({ isRemote: true, deviceLabel: 'Pixel' });
		render(<PlayerBarContainer {...sheets} />);
		expect(seekSlider().props.disabled).toBe(true);
		expect(volumeSlider().props.disabled).toBe(true);
		expect(screen.getByText('Sur Pixel')).toBeTruthy();
		act(() => seekSlider().props.onSlidingComplete(120));
		expect(mockSeekTo).not.toHaveBeenCalled();
	});

	it('sets, mutes and restores the volume', () => {
		render(<PlayerBarContainer {...sheets} />);
		act(() => volumeSlider().props.onValueChange(0.4));
		expect(volumeStore.getState().volume).toBe(0.4);

		fireEvent.press(screen.getByLabelText('Couper le son'));
		expect(volumeSlider().props.value).toBe(0);
		fireEvent.press(screen.getByLabelText('Activer le son'));
		expect(volumeSlider().props.value).toBe(0.4);
	});

	it('opens the queue and the device picker', () => {
		render(<PlayerBarContainer {...sheets} />);
		fireEvent.press(screen.getByLabelText("File d'attente"));
		expect(screen.getByText('queue-sheet')).toBeTruthy();
		fireEvent.press(screen.getByLabelText("Choisir l'appareil"));
		expect(screen.getByText('devices-sheet')).toBeTruthy();
	});

	it('shows and hides the now playing panel from the track and from its button', () => {
		render(<PlayerBarContainer {...sheets} />);
		fireEvent.press(screen.getByLabelText(/^Afficher « En cours de lecture », Goofy Goober Rock/u));
		expect(nowPlayingPanelStore.getState().isOpen).toBe(true);
		expect(playerStore.getState().isModalOpen).toBe(false);
		expect(screen.getByLabelText('Masquer « En cours de lecture »')).toBeSelected();
		fireEvent.press(screen.getByLabelText('Masquer « En cours de lecture »'));
		expect(nowPlayingPanelStore.getState().isOpen).toBe(false);
	});

	it('offers nothing to play without a track', () => {
		mockNowPlaying = playing({ track: null, isPlaying: false, durationMs: null, hasNext: false });
		render(<PlayerBarContainer {...sheets} />);
		expect(screen.getByText('Rien en lecture')).toBeTruthy();
		expect(screen.getByLabelText('Lecture')).toBeDisabled();
		expect(screen.getByLabelText('Piste suivante')).toBeDisabled();
	});
});
