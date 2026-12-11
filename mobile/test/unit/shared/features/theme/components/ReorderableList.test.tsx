import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { ReorderableList } from '@/shared/features/theme/components/ReorderableList';
import { hapticSelection } from '@/shared/features/theme/lib/haptics';
import { Text } from '@/shared/features/theme/components/Text';

jest.mock('@/shared/features/theme/lib/haptics', () => ({ hapticSelection: jest.fn() }));
jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));

type LibProps = {
	data: string[];
	renderItem: (info: { item: string; index: number }) => React.ReactElement;
	onReorder: (event: { from: number; to: number }) => void;
	onDragStart?: (event: { index: number }) => void;
	onDragEnd?: (event: { from: number; to: number }) => void;
};

let libProps: LibProps;
jest.mock('react-native-reorderable-list', () => {
	const { Fragment } = jest.requireActual('react');
	const { View } = jest.requireActual('react-native');
	return {
		__esModule: true,
		default: (props: LibProps) => {
			libProps = props;
			return (
				<View>
					{props.data.map((item, index) => (
						<Fragment key={item}>{props.renderItem({ item, index })}</Fragment>
					))}
				</View>
			);
		},
		reorderItems: <T,>(data: T[], from: number, to: number) => {
			const next = [...data];
			const [moved] = next.splice(from, 1);
			next.splice(to, 0, moved);
			return next;
		},
		useReorderableDrag: () => jest.fn(),
		useIsActive: () => false,
	};
});

const data = ['a', 'b', 'c'];
function rows() {
	return screen.getAllByTestId('row').map((row) => row.props.children);
}

function renderList(onReorder: (from: number, to: number) => Promise<unknown>) {
	return render(
		<ReorderableList
			data={data}
			keyExtractor={(item) => item}
			onReorder={onReorder}
			renderItem={({ item }) => (
				<Text key={item} testID="row">
					{item}
				</Text>
			)}
		/>,
	);
}

describe('ReorderableList', () => {
	beforeEach(() => jest.clearAllMocks());

	it('ticks once at pick-up and once at drop, never while moving', () => {
		renderList(() => Promise.resolve());
		expect(hapticSelection).not.toHaveBeenCalled();
		act(() => libProps.onDragStart?.({ index: 0 }));
		expect(hapticSelection).toHaveBeenCalledTimes(1);
		act(() => libProps.onDragEnd?.({ from: 0, to: 2 }));
		expect(hapticSelection).toHaveBeenCalledTimes(2);
	});

	it('shows the dropped order while the move is in flight', () => {
		renderList(() => new Promise(() => {}));
		act(() => libProps.onReorder({ from: 0, to: 2 }));
		expect(rows()).toStrictEqual(['b', 'c', 'a']);
	});

	it('does not call onReorder when the row is dropped in place', () => {
		const onReorder = jest.fn().mockResolvedValue(undefined);
		renderList(onReorder);
		act(() => libProps.onReorder({ from: 1, to: 1 }));
		expect(onReorder).not.toHaveBeenCalled();
	});

	it('shows data again when the move resolves without new data', async () => {
		renderList(() => Promise.resolve());
		await act(async () => libProps.onReorder({ from: 0, to: 2 }));
		expect(rows()).toStrictEqual(['a', 'b', 'c']);
	});

	it('shows data again when the move fails', async () => {
		renderList(() => Promise.reject(new Error('network')));
		await act(async () => libProps.onReorder({ from: 0, to: 2 }));
		expect(rows()).toStrictEqual(['a', 'b', 'c']);
	});

	it('shows new data from the store over the dropped order', () => {
		const { rerender } = renderList(() => new Promise(() => {}));
		act(() => libProps.onReorder({ from: 0, to: 2 }));
		rerender(
			<ReorderableList
				data={['c', 'a', 'b']}
				keyExtractor={(item) => item}
				onReorder={() => new Promise(() => {})}
				renderItem={({ item }) => (
					<Text key={item} testID="row">
						{item}
					</Text>
				)}
			/>,
		);
		expect(rows()).toStrictEqual(['c', 'a', 'b']);
	});
});
