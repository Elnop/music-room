import type { ReactTestRendererJSON } from 'react-test-renderer';
import { StyleSheet, View } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { SwipeActionSlot } from '@/shared/features/theme/components/SwipeActionSlot';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

function slotTranslateX(side: 'left' | 'right', translation: number) {
	render(
		<SwipeActionSlot side={side} translation={{ value: translation } as never}>
			<View accessibilityLabel="action" />
		</SwipeActionSlot>,
	);
	const style = StyleSheet.flatten((screen.toJSON() as ReactTestRendererJSON).props['style']);
	return style.transform[0].translateX;
}

describe('SwipeActionSlot', () => {
	it('parks the left action off-screen to the left while the row is at rest', () => {
		expect(slotTranslateX('left', 0)).toBe(-100);
	});

	it('parks the right action off-screen to the right while the row is at rest', () => {
		expect(slotTranslateX('right', 0)).toBe(100);
	});

	it('brings the left action in as the row slides right', () => {
		expect(slotTranslateX('left', 100)).toBe(0);
	});

	it('brings the right action in as the row slides left', () => {
		expect(slotTranslateX('right', -100)).toBe(0);
	});
});
