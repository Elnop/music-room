import { BREAKPOINTS } from '@/shared/features/theme/configs/layoutConfig';
import type { Breakpoint } from '@/shared/features/theme/types/layoutTypes';

export function breakpointOf(width: number): Breakpoint {
	if (width >= BREAKPOINTS.desktop) return 'desktop';
	if (width >= BREAKPOINTS.tablet) return 'tablet';
	return 'phone';
}
