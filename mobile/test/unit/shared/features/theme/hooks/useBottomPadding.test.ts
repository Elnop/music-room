import { renderHook } from '@testing-library/react-native';
import { testTheme as originalTheme } from '@test-support/testThemeConfig';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

describe('useBottomPadding', () => {
	it('is only a margin: the screens already end above the mini-player', () => {
		const { result } = renderHook(() => useBottomPadding());
		expect(result.current).toBe(originalTheme.spacing.xl);
	});
});
