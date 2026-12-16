import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import {
	NOW_PLAYING_PANEL_WIDTH,
	SIDEBAR_WIDTH,
} from '@/shared/features/theme/configs/layoutConfig';
import { ContentFrame } from '@/features/shell/components/presenters/ContentFrame';
import { ColumnProbe, WidthProbe } from '@test-support/contentProbes';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
	__esModule: true,
	default: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

function mockWidth(width: number) {
	return jest
		.mocked(useWindowDimensions)
		.mockReturnValue({ width, height: 900, scale: 1, fontScale: 1 });
}

describe('ContentFrame', () => {
	it('adds no view on the phone, and the content keeps the window width', () => {
		mockWidth(375);
		render(
			<ContentFrame width="content" besideSidebar>
				<WidthProbe />
			</ContentFrame>,
		);
		expect(screen.getByTestId('width-375')).toBeTruthy();
		expect(screen.UNSAFE_queryAllByType(View)).toHaveLength(1);
	});

	it('caps the content at its maximum width on desktop', () => {
		mockWidth(1440);
		render(
			<ContentFrame width="content" besideSidebar>
				<WidthProbe />
			</ContentFrame>,
		);
		expect(screen.getByTestId('width-960')).toBeTruthy();
		const inner = screen.UNSAFE_getAllByType(View)[1];
		expect(StyleSheet.flatten(inner.props['style'])).toMatchObject({
			maxWidth: 960,
			width: '100%',
		});
	});

	it('leaves the sidebar its share of a tablet window', () => {
		mockWidth(800);
		render(
			<ContentFrame width="wide" besideSidebar>
				<WidthProbe />
			</ContentFrame>,
		);
		expect(screen.getByTestId(`width-${800 - SIDEBAR_WIDTH.tablet}`)).toBeTruthy();
	});

	it('uses the whole window beside no sidebar', () => {
		mockWidth(800);
		render(
			<ContentFrame width="wide">
				<WidthProbe />
			</ContentFrame>,
		);
		expect(screen.getByTestId('width-800')).toBeTruthy();
	});

	it('leaves the open now playing panel its share of a desktop window', () => {
		mockWidth(1440);
		render(
			<ContentFrame width="wide" besideSidebar panelOpen>
				<WidthProbe />
			</ContentFrame>,
		);
		expect(
			screen.getByTestId(`width-${1440 - SIDEBAR_WIDTH.desktop - NOW_PLAYING_PANEL_WIDTH}`),
		).toBeTruthy();
	});

	it('lets a screen scroll across the whole area and hands it the column to centre in', () => {
		mockWidth(1440);
		render(
			<ContentFrame width="content" besideSidebar scrollsAtEdge>
				<ColumnProbe />
			</ContentFrame>,
		);
		const inner = screen.UNSAFE_getAllByType(View)[1];
		expect(StyleSheet.flatten(inner.props['style']).maxWidth).toBeUndefined();
		expect(screen.getByTestId('column-960')).toBeTruthy();
	});

	it('gives no column to a screen it caps itself', () => {
		mockWidth(1440);
		render(
			<ContentFrame width="content" besideSidebar>
				<ColumnProbe />
			</ContentFrame>,
		);
		expect(screen.getByTestId('column-null')).toBeTruthy();
	});
});
