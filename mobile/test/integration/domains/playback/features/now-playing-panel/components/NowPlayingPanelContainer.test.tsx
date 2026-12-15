import { fireEvent, render, screen } from '@testing-library/react-native';
import { NowPlayingPanelContainer } from '@/domains/playback/features/now-playing-panel/components/NowPlayingPanelContainer';
import { nowPlayingPanelStore } from '@/domains/playback/shared/features/panel/nowPlayingPanelStore';
import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import type { TrackActionsSheetProps } from '@/shared/features/tracks/types/trackActionsSheetTypes';
import { THIS_DEVICE_LABEL } from '@/shared/features/platform/platformConfig';
import type { NowPlaying } from '@/domains/playback/shared/features/player/types/playerTypes';
import type {
	OwnerQueue,
	QueueItem,
} from '@/domains/playback/shared/features/player/types/queueTypes';
import { View } from 'react-native';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { useNowPlaying } from '@test-support/mocks/domains/playback/shared/features/player/hooks/useNowPlaying';
import { useActiveQueue } from '@test-support/mocks/domains/playback/shared/features/player/hooks/useActiveQueue';
import {
	hexToRgba,
	useImageColors,
} from '@test-support/mocks/shared/features/image-colors/useImageColors';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/image-colors/useImageColors', () =>
	require('@test-support/mocks/shared/features/image-colors/useImageColors'),
);

jest.mock('@/domains/playback/shared/features/player/hooks/useNowPlaying', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/useNowPlaying'),
);

function item(id: string, title: string): QueueItem {
	return {
		id,
		rank: id,
		track: {
			trackUri: `https://soundcloud.com/artist/${id}`,
			title,
			artist: 'Matthew',
			album: null,
			albumArt: null,
			durationMs: 1000,
		},
		sourcePlaylistId: null,
		blockId: null,
		blockDetached: false,
	};
}

const mockPlayItem = jest.fn(async () => 'played' as const);

jest.mock('@/domains/playback/shared/features/player/hooks/useActiveQueue', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/useActiveQueue'),
);

function setQueue(queue: OwnerQueue) {
	jest.mocked(useActiveQueue).mockReturnValue(queue);
}

function setNowPlaying(nowPlaying: NowPlaying) {
	jest.mocked(useNowPlaying).mockReturnValue(nowPlaying);
}

const sheets: PlayerSheets = {
	QueueModal: ({ visible }) => (visible ? <View accessibilityLabel="queue-sheet" /> : null),
	DevicePicker: ({ visible }) => (visible ? <View accessibilityLabel="devices-sheet" /> : null),
};

function TrackActionsSheet({ track, start }: TrackActionsSheetProps) {
	return track ? <View accessibilityLabel={`actions-sheet ${start} ${track.title}`} /> : null;
}

function playing(overrides: Partial<NowPlaying> = {}): NowPlaying {
	return {
		isRemote: false,
		track: { id: 1, title: 'Goofy Goober Rock', artist: 'Matthew', artworkUrl: null },
		isPlaying: true,
		isLoading: false,
		canToggle: true,
		positionMs: 0,
		durationMs: 1000,
		deviceLabel: null,
		toggle: jest.fn(),
		next: jest.fn(),
		previous: jest.fn(),
		hasNext: true,
		hasPrevious: false,
		...overrides,
	};
}

describe('NowPlayingPanelContainer', () => {
	beforeEach(() => {
		hexToRgba.mockImplementation((color) => color);
		jest.mocked(useImageColors).mockReturnValue({ dominantColor: null, isLoading: false });
		queueStore.setState({ playItem: mockPlayItem });
		setNowPlaying(playing());
		setQueue({
			currentItemId: 'a',
			items: [
				item('a', 'Goofy Goober Rock'),
				item('b', 'Ripped Pants'),
				item('c', 'Sweet Victory'),
			],
			version: 1,
		});
		nowPlayingPanelStore.setState({ isOpen: true });
	});

	it('shows the track, the device and what comes next, without the transport of the bar', () => {
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		expect(screen.getAllByText('Goofy Goober Rock')).toHaveLength(1);
		expect(screen.getByText(THIS_DEVICE_LABEL)).toBeTruthy();
		expect(screen.getByText('Ripped Pants')).toBeTruthy();
		expect(screen.getByText('Sweet Victory')).toBeTruthy();
		expect(screen.queryByLabelText('Pause')).toBeNull();
		expect(screen.queryByLabelText('Piste suivante')).toBeNull();
	});

	it('names the remote device that plays', () => {
		setNowPlaying(playing({ isRemote: true, deviceLabel: 'Pixel de Patrick' }));
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		expect(screen.getByText('Pixel de Patrick')).toBeTruthy();
	});

	it('plays an item of the queue, and opens the whole queue and the device picker', () => {
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		fireEvent.press(screen.getByLabelText('Lire Sweet Victory, Matthew'));
		expect(mockPlayItem).toHaveBeenCalledWith('c');
		fireEvent.press(screen.getByLabelText("Afficher toute la file d'attente"));
		expect(screen.getByLabelText('queue-sheet')).toBeTruthy();
		fireEvent.press(screen.getByLabelText("Choisir l'appareil"));
		expect(screen.getByLabelText('devices-sheet')).toBeTruthy();
	});

	it('opens the track actions on the playlists or on the whole menu', () => {
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		fireEvent.press(screen.getByLabelText('Ajouter à une playlist'));
		expect(screen.getByLabelText('actions-sheet playlists Goofy Goober Rock')).toBeTruthy();
		fireEvent.press(screen.getByLabelText('Actions'));
		expect(screen.getByLabelText('actions-sheet actions Goofy Goober Rock')).toBeTruthy();
	});

	it('says when the queue has nothing after the track', () => {
		setQueue({ currentItemId: 'a', items: [item('a', 'Goofy Goober Rock')], version: 1 });
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		expect(screen.getByText("Rien d'autre dans la file après ce titre.")).toBeTruthy();
	});

	it('closes with its button', () => {
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		fireEvent.press(screen.getByLabelText('Fermer le panneau'));
		expect(nowPlayingPanelStore.getState().isOpen).toBe(false);
	});

	it('invites to pick a track when nothing plays', () => {
		setNowPlaying(playing({ track: null, isPlaying: false }));
		setQueue({ currentItemId: null, items: [], version: 0 });
		render(<NowPlayingPanelContainer {...sheets} TrackActionsSheet={TrackActionsSheet} />);
		expect(screen.getByText('Rien en lecture : choisissez un titre pour commencer')).toBeTruthy();
		expect(screen.queryByLabelText('Ajouter à une playlist')).toBeNull();
	});
});
