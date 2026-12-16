import { useBreakpoint } from '@/shared/features/theme/hooks/useBreakpoint';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';

export function useSeparatorColor(): string {
	const { theme } = useTheme();
	const { isWide } = useBreakpoint();
	return isWide ? theme.colors.borderSubtle : theme.colors.border;
}
