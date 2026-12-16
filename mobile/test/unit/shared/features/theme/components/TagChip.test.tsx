import { View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { TagChip } from '@/shared/features/theme/components/TagChip';
import { testTheme } from '@test-support/testThemeConfig';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

jest.mock('@/shared/features/theme/lib/haptics', () =>
	require('@test-support/mocks/shared/features/theme/lib/haptics'),
);

beforeEach(provideTheme);

const color = testTheme.colors.primary;

function Icon() {
	return <View />;
}

describe('TagChip', () => {
	it('shows its label', () => {
		render(<TagChip label="Pop" color={color} icon={Icon} />);
		expect(screen.getByText('Pop')).toBeTruthy();
	});

	it('is a labelled button calling onPress', () => {
		const onPress = jest.fn();
		render(<TagChip label="Pop" color={color} icon={Icon} onPress={onPress} />);

		fireEvent.press(screen.getByRole('button', { name: 'Pop' }));

		expect(onPress).toHaveBeenCalledTimes(1);
	});

	it('is not pressable without onPress or when disabled', () => {
		const { rerender } = render(<TagChip label="Pop" color={color} icon={Icon} />);
		expect(screen.queryByRole('button')).toBeNull();

		rerender(<TagChip label="Pop" color={color} icon={Icon} onPress={jest.fn()} disabled />);
		expect(screen.queryByRole('button')).toBeNull();
	});
});
