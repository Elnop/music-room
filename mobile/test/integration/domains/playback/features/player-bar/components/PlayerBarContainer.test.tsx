import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PlayerBarContainer } from '@/domains/playback/features/player-bar/components/PlayerBarContainer';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { nowPlayingPanelStore } from '@/domains/playback/shared/features/panel/nowPlayingPanelStore';
import { volumeStore } from '@/domains/playback/shared/features/volume/volumeStore';
import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import type { NowPlaying } from '@/domains/playback/shared/features/player/types/playerTypes';
import { View } from 'react-native';
import { usePlayer } from '@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayer';
import { useNowPlaying } from '@test-support/mocks/domains/playback/shared/features/player/hooks/useNowPlaying';
import { provideTheme } from '@test-support/provideTheme';

const mockSeekTo = jest.fn();
const mockPrevious = jest.fn();
const mockNext = jest.fn();
const mockToggle = jest.fn();

jest.mock('@/shared/features/theme/lib/haptics', () =>
	require('@test-support/mocks/shared/features/theme/lib/haptics'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/domains/playback/shared/features/player/hooks/usePlayer', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/usePlayer'),
);

jest.mock('@/domains/playback/shared/features/player/hooks/useNowPlaying', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/useNowPlaying'),
);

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
	QueueModal: ({ visible }) => (visible ? <View accessibilityLabel="queue-sheet" /> : null),
	DevicePicker: ({ visible }) => (visible ? <View accessibilityLabel="devices-sheet" /> : null),
};

function seekSlider() {
	return screen.getAllByTestId('slider', { includeHiddenElements: true })[0];
}
function volumeSlider() {
	return screen.getByLabelText('Volume');
}

describe('PlayerBarContainer', () => {
	beforeEach(() => {
		jest.mocked(usePlayer).mockReturnValue({
			player: { volume: 1 },
			seekTo: mockSeekTo,
			loading: false,
			error: null,
		} as unknown as ReturnType<typeof usePlayer>);
		jest.mocked(useNowPlaying).mockReturnValue(playing());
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
		act(() => seekSlider().props['onSlidingComplete'](120));
		expect(mockSeekTo).toHaveBeenCalledWith(120);
	});

	it('never seeks nor sets the volume of a remote device', () => {
		jest.mocked(useNowPlaying).mockReturnValue(playing({ isRemote: true, deviceLabel: 'Pixel' }));
		render(<PlayerBarContainer {...sheets} />);
		expect(seekSlider().props['disabled']).toBe(true);
		expect(volumeSlider().props['disabled']).toBe(true);
		expect(screen.getByText('Sur Pixel')).toBeTruthy();
		act(() => seekSlider().props['onSlidingComplete'](120));
		expect(mockSeekTo).not.toHaveBeenCalled();
	});

	it('sets, mutes and restores the volume', () => {
		render(<PlayerBarContainer {...sheets} />);
		act(() => volumeSlider().props['onValueChange'](0.4));
		expect(volumeStore.getState().volume).toBe(0.4);

		fireEvent.press(screen.getByLabelText('Couper le son'));
		expect(volumeSlider().props['value']).toBe(0);
		fireEvent.press(screen.getByLabelText('Activer le son'));
		expect(volumeSlider().props['value']).toBe(0.4);
	});

	it('opens the queue and the device picker', () => {
		render(<PlayerBarContainer {...sheets} />);
		fireEvent.press(screen.getByLabelText("File d'attente"));
		expect(screen.getByLabelText('queue-sheet')).toBeTruthy();
		fireEvent.press(screen.getByLabelText("Choisir l'appareil"));
		expect(screen.getByLabelText('devices-sheet')).toBeTruthy();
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
		jest
			.mocked(useNowPlaying)
			.mockReturnValue(
				playing({ track: null, isPlaying: false, durationMs: null, hasNext: false }),
			);
		render(<PlayerBarContainer {...sheets} />);
		expect(screen.getByText('Rien en lecture')).toBeTruthy();
		expect(screen.getByLabelText('Lecture')).toBeDisabled();
		expect(screen.getByLabelText('Piste suivante')).toBeDisabled();
	});
});
