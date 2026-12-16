import { fireEvent, render, screen } from '@testing-library/react-native';
import { PixelIcon } from '@test-support/mocks/shared/features/theme/components/PixelIcon';
import { EmptyState } from '@/shared/features/theme/components/EmptyState';
import MusicSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/music-solid.svg';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/components/PixelIcon', () =>
	require('@test-support/mocks/shared/features/theme/components/PixelIcon'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

describe('EmptyState', () => {
	it('shows the message without an icon by default', () => {
		render(<EmptyState message="No playlists yet" />);
		expect(screen.getByText('No playlists yet')).toBeTruthy();
		expect(PixelIcon).not.toHaveBeenCalled();
	});

	it('renders the given icon', () => {
		render(<EmptyState message="Nothing here" icon={MusicSolid} />);
		expect(PixelIcon).toHaveBeenCalledTimes(1);
		expect(jest.mocked(PixelIcon).mock.calls[0][0].icon).toBe(MusicSolid);
	});

	it('has no button without an action', () => {
		render(<EmptyState message="Rien ici" />);
		expect(screen.queryByRole('button')).toBeNull();
	});

	it('renders the action as a button that calls onPress', () => {
		const onPress = jest.fn();
		render(
			<EmptyState message="Aucune playlist" action={{ label: 'Créer une playlist', onPress }} />,
		);
		fireEvent.press(screen.getByRole('button', { name: 'Créer une playlist' }));
		expect(onPress).toHaveBeenCalledTimes(1);
	});
});
