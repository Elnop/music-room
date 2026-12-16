import { act, renderHook } from '@testing-library/react-native';
import { testPlayback } from '@test-support/testPlaybackConfig';
import { showInfo } from '@test-support/mocks/shared/features/theme/lib/toast';
import { usePlayPlaylist } from '@/domains/playlists/domains/editor/features/detail/hooks/usePlayPlaylist';

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const { playPlaylist, pause, resume } = testPlayback;

function setState(state: 'playing' | 'paused' | 'loading' | null) {
	testPlayback.state = state;
}

function setup(playlistId = 'p1') {
	return renderHook(() => usePlayPlaylist(playlistId, { ...testPlayback })).result;
}

beforeEach(() => {
	jest.clearAllMocks();
	setState(null);
	playPlaylist.mockResolvedValue('played');
});

describe('usePlayPlaylist (#277)', () => {
	it('plays the playlist through the queue when nothing of it plays', async () => {
		const result = setup();
		await act(async () => result.current.press());
		expect(playPlaylist).toHaveBeenCalledWith('p1', undefined);
	});

	it('is playing while an item of this playlist plays, and pauses', async () => {
		setState('playing');
		const result = setup();
		expect(result.current.playing).toBe(true);
		await act(async () => result.current.press());
		expect(pause).toHaveBeenCalledTimes(1);
		expect(playPlaylist).not.toHaveBeenCalled();
	});

	it('resumes without a request when paused on this playlist', async () => {
		setState('paused');
		const result = setup();
		expect(result.current.playing).toBe(false);
		await act(async () => result.current.press());
		expect(resume).toHaveBeenCalledTimes(1);
		expect(playPlaylist).not.toHaveBeenCalled();
	});

	it('is loading while its track loads', () => {
		setState('loading');
		const result = setup();
		expect(result.current.loading).toBe(true);
	});

	it('ignores a second tap while the request runs, then says another action runs', async () => {
		let resolve!: (value: string) => void;
		playPlaylist.mockReturnValue(new Promise((r) => (resolve = r)));
		const result = setup();
		act(() => {
			result.current.press();
		});
		act(() => {
			result.current.press();
		});
		expect(playPlaylist).toHaveBeenCalledTimes(1);
		expect(result.current.loading).toBe(true);
		await act(async () => resolve('ignored'));
		expect(showInfo).toHaveBeenCalledWith('Une action est déjà en cours');
	});
});
