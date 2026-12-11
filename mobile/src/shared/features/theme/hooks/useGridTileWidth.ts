import { useBreakpoint } from '@/shared/features/theme/hooks/useBreakpoint';
import { useContentWidth } from '@/shared/features/theme/hooks/useContentWidth';
import { tileWidth } from '@/shared/features/theme/lib/gridLayout';

export function useGridTileWidth(): number {
	const { breakpoint } = useBreakpoint();
	return tileWidth(useContentWidth(), breakpoint);
}
