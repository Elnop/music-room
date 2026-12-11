import { useTheme } from '@test-support/mocks/shared/features/theme/hooks/useTheme';
import { testTheme } from '@test-support/testThemeConfig';

export function provideTheme() {
	jest.mocked(useTheme).mockReturnValue({ theme: testTheme });
}
