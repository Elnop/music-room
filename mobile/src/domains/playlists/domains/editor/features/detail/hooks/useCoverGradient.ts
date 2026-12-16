import { hexToRgba, useImageColors } from '@/shared/features/image-colors/useImageColors';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';
import { blendHex } from '@/shared/features/theme/lib/hexContrast';
import { readableTextOn } from '@/shared/features/theme/lib/textContrast';
import type { CoverGradient } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';

const BAND_ALPHA = 0.9;

export function useCoverGradient(playlist: PlaylistWithTracks | undefined): CoverGradient {
	const { theme } = useTheme();
	const coverUrl = playlist?.coverUrl || playlist?.tracks[0]?.albumArt;
	const { dominantColor } = useImageColors(coverUrl, theme.colors.primary);
	const background = theme.colors.background;
	if (!dominantColor) {
		return {
			colors: [background, background, background, background],
			titleColor: theme.colors.text,
		};
	}
	return {
		colors: [
			hexToRgba(dominantColor, BAND_ALPHA),
			hexToRgba(dominantColor, 0.6),
			hexToRgba(dominantColor, 0.3),
			background,
		],
		titleColor: readableTextOn(blendHex(dominantColor, BAND_ALPHA, background)),
	};
}
