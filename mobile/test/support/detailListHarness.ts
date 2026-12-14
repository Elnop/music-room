import { createElement } from 'react';
import { View } from 'react-native';
import type * as Real from '@/shared/features/theme/components/ReorderableList';
import { ReorderableList } from '@test-support/mocks/shared/features/theme/components/ReorderableList';
import { SwipeableTrackItem } from '@test-support/mocks/domains/playlists/domains/editor/features/detail/components/presenters/SwipeableTrackItem';

type StubItem = { id: string };
type StubList = Parameters<typeof Real.ReorderableList<StubItem>>[0];

export function lastList() {
	return jest.mocked(ReorderableList).mock.lastCall![0] as unknown as StubList;
}

export function renderReorderableStub(props: unknown) {
	const list = props as StubList;
	const rows = list.data.map((item) =>
		createElement(
			View,
			{ key: item.id },
			list.renderItem({ item, index: 0, drag: () => undefined, isActive: false } as never),
		),
	);
	return createElement(
		View,
		null,
		list.ListHeaderComponent as never,
		list.data.length === 0 ? (list.ListEmptyComponent as never) : rows,
	);
}

export function rowProps(title: string) {
	const calls = jest
		.mocked(SwipeableTrackItem)
		.mock.calls.filter(([props]) => props.track.title === title);
	return calls.at(-1)![0];
}
