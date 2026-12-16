import { renderHook } from '@testing-library/react-native';
import { provideTheme } from '@test-support/provideTheme';
import { testTheme } from '@test-support/testThemeConfig';
import {
	hexToRgba,
	useImageColors,
} from '@test-support/mocks/shared/features/image-colors/useImageColors';
import { useCoverGradient } from '@/domains/playlists/domains/editor/features/detail/hooks/useCoverGradient';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);
jest.mock('@/shared/features/image-colors/useImageColors', () =>
	require('@test-support/mocks/shared/features/image-colors/useImageColors'),
);

const playlist = { coverUrl: 'https://cover', tracks: [] } as unknown as PlaylistWithTracks;

function pickDominant(dominantColor: string | null) {
	jest.mocked(useImageColors).mockReturnValue({ dominantColor, isLoading: false });
}

beforeEach(() => {
	provideTheme();
	jest.mocked(hexToRgba).mockImplementation((hex, alpha) => `${hex}@${alpha}`);
});

describe('useCoverGradient title colour (#820)', () => {
	it('uses the dark ink on a light extracted colour', () => {
		pickDominant(FIXED_COLORS.inkLight);
		const { titleColor } = renderHook(() => useCoverGradient(playlist)).result.current;
		expect(titleColor).toBe(FIXED_COLORS.inkDark);
	});

	it('uses the light ink on a dark extracted colour', () => {
		pickDominant(FIXED_COLORS.inkDark);
		const { titleColor } = renderHook(() => useCoverGradient(playlist)).result.current;
		expect(titleColor).toBe(FIXED_COLORS.inkLight);
	});

	it('recomputes when the extracted colour arrives after the first render', () => {
		pickDominant(null);
		const view = renderHook(() => useCoverGradient(playlist));
		expect(view.result.current.titleColor).toBe(testTheme.colors.text);
		pickDominant(FIXED_COLORS.inkLight);
		view.rerender({});
		expect(view.result.current.titleColor).toBe(FIXED_COLORS.inkDark);
	});
});
