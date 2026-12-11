import { renderHook } from '@testing-library/react-native';
import { testTheme as originalTheme } from '@test-support/testThemeConfig';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';

jest.mock('@/shared/features/theme/hooks/useTheme', () => {
	const { originalTheme: theme } = jest.requireActual(
		'@/features/shell/configs/originalThemeConfig',
	);
	return { useTheme: () => ({ theme }) };
});

describe('useBottomPadding', () => {
	it('is only a margin: the screens already end above the mini-player', () => {
		const { result } = renderHook(() => useBottomPadding());
		expect(result.current).toBe(originalTheme.spacing.xl);
	});
});
