import type { ComponentProps } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { SwipeableTrackItem } from '@/domains/playlists/domains/editor/features/detail/components/presenters/SwipeableTrackItem';
import type { Track } from '@/shared/features/tracks/types/trackTypes';
import type {
	TrackItemHandlers,
	TrackItemState,
} from '@/domains/playlists/domains/editor/features/detail/types/trackRowTypes';
import { provideTheme } from '@test-support/provideTheme';
import { swipeableMethods } from '@test-support/swipeableMethods';
import { OpenSwipeable as mockOpenSwipeable } from '@test-support/fixtures/OpenSwipeable';

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => ({
	__esModule: true,
	default: (props: ComponentProps<typeof mockOpenSwipeable>) => mockOpenSwipeable(props),
}));

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
	__esModule: true,
	default: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

function mockWidth(width: number) {
	return jest
		.mocked(useWindowDimensions)
		.mockReturnValue({ width, height: 900, scale: 1, fontScale: 1 });
}

beforeEach(provideTheme);

beforeEach(() => {
	jest
		.mocked(useWindowDimensions)
		.mockReturnValue({ width: 750, height: 1334, scale: 2, fontScale: 2 });
});

type TrackItemProps = TrackItemHandlers &
	TrackItemState & {
		track: Track;
		position?: number;
	};

function TrackItem({
	track,
	position,
	onDelete,
	onAddToQueue,
	onDragStart,
	onShowActions,
	onPress,
	...state
}: TrackItemProps) {
	return (
		<SwipeableTrackItem
			track={track}
			position={position}
			state={state}
			handlers={{ onDelete, onAddToQueue, onDragStart, onShowActions, onPress }}
		/>
	);
}

const track = { id: 't1', title: 'Song', artist: 'Artist' } as Track;
const onDelete = jest.fn().mockResolvedValue(undefined);

describe('SwipeableTrackItem', () => {
	it('shows no drag handle without onDragStart', async () => {
		render(<TrackItem track={track} onDelete={onDelete} />);
		expect(screen.queryByLabelText('Réordonner')).toBeNull();
	});

	it('hides the drag handle when disabled', async () => {
		render(<TrackItem track={track} onDelete={onDelete} onDragStart={jest.fn()} disabled />);
		expect(screen.queryByLabelText('Réordonner')).toBeNull();
	});

	it('opens the quick actions on a long press or the ⋯ button, even for a viewer', async () => {
		const onShowActions = jest.fn();
		render(<TrackItem track={track} onDelete={onDelete} onShowActions={onShowActions} disabled />);
		await act(async () => {});
		fireEvent(screen.getByText('Song'), 'longPress');
		fireEvent.press(screen.getByLabelText('Actions'));
		expect(onShowActions).toHaveBeenCalledTimes(2);
	});

	it('names the row after the track for a screen reader', async () => {
		render(<TrackItem track={track} onDelete={onDelete} onShowActions={jest.fn()} />);
		await act(async () => {});
		expect(screen.getByLabelText('Song, Artist').props['accessibilityHint']).toBe(
			'Appui long pour les actions du titre',
		);
	});

	it('keeps the ⋯ button and the drag handle out of the row button', async () => {
		render(
			<TrackItem
				track={track}
				onDelete={onDelete}
				onShowActions={jest.fn()}
				onDragStart={jest.fn()}
			/>,
		);
		await act(async () => {});
		const row = within(screen.getByLabelText('Song, Artist'));
		expect(row.queryByLabelText('Actions')).toBeNull();
		expect(row.queryByLabelText('Réordonner')).toBeNull();
		expect(screen.getByLabelText('Actions')).toBeTruthy();
	});

	it('shows no ⋯ button without onShowActions', async () => {
		render(<TrackItem track={track} onDelete={onDelete} />);
		await act(async () => {});
		expect(screen.queryByLabelText('Actions')).toBeNull();
	});

	it('starts the drag when the handle is pressed', async () => {
		const onDragStart = jest.fn();
		render(<TrackItem track={track} onDelete={onDelete} onDragStart={onDragStart} />);
		fireEvent(screen.getByLabelText('Réordonner'), 'pressIn');
		expect(onDragStart).toHaveBeenCalledTimes(1);
	});

	it('offers the queue swipe but no delete to a viewer who cannot edit', async () => {
		render(<TrackItem track={track} onDelete={onDelete} onAddToQueue={jest.fn()} disabled />);
		await act(async () => {});
		const swipeable = screen.UNSAFE_getByType(ReanimatedSwipeable);
		expect(swipeable.props['enabled']).toBe(true);
		expect(swipeable.props['renderRightActions']).toBeUndefined();
		expect(screen.getByLabelText("Ajouter à la file d'attente")).toBeTruthy();
		expect(screen.queryByText('Supprimer')).toBeNull();
	});

	it('keeps the delete action for an editor', async () => {
		render(<TrackItem track={track} onDelete={onDelete} onAddToQueue={jest.fn()} />);
		await act(async () => {});
		expect(screen.getByLabelText("Ajouter à la file d'attente")).toBeTruthy();
		fireEvent.press(screen.getByText('Supprimer'));
		expect(onDelete).toHaveBeenCalledWith('t1');
	});

	it('adds to the queue once the right swipe opens, then closes the row', async () => {
		const onAddToQueue = jest.fn();
		render(<TrackItem track={track} onDelete={onDelete} onAddToQueue={onAddToQueue} />);
		await act(async () => {});
		const swipeable = screen.UNSAFE_getByType(ReanimatedSwipeable);

		act(() => swipeable.props['onSwipeableOpen']('left'));
		expect(onAddToQueue).not.toHaveBeenCalled();
		expect(swipeableMethods.close).not.toHaveBeenCalled();

		act(() => swipeable.props['onSwipeableOpen']('right'));
		expect(onAddToQueue).toHaveBeenCalledTimes(1);
		expect(swipeableMethods.close).toHaveBeenCalledTimes(1);
	});

	it('disables every swipe for a viewer without a queue action', async () => {
		render(<TrackItem track={track} onDelete={onDelete} disabled />);
		await act(async () => {});
		expect(screen.UNSAFE_getByType(ReanimatedSwipeable).props['enabled']).toBe(false);
	});

	it('highlights the track playing now with a speaker icon (#307)', async () => {
		render(<TrackItem track={track} onDelete={onDelete} isCurrent />);
		await act(async () => {});
		expect(screen.getByLabelText('Song, Artist').props['accessibilityState']).toMatchObject({
			selected: true,
		});
		expect(screen.getByLabelText('En cours de lecture')).toBeTruthy();
	});

	it('shows no speaker icon on another track', async () => {
		render(<TrackItem track={track} onDelete={onDelete} />);
		await act(async () => {});
		expect(screen.queryByLabelText('En cours de lecture')).toBeNull();
	});

	it('calls onPress on a tap and still opens the actions on a long press', async () => {
		const onPress = jest.fn();
		const onShowActions = jest.fn();
		render(
			<TrackItem
				track={track}
				onDelete={onDelete}
				onPress={onPress}
				onShowActions={onShowActions}
				onDragStart={jest.fn()}
			/>,
		);
		await act(async () => {});
		fireEvent.press(screen.getByText('Song'));
		fireEvent(screen.getByText('Song'), 'longPress');
		expect(onPress).toHaveBeenCalledTimes(1);
		expect(onShowActions).toHaveBeenCalledTimes(1);
		expect(screen.getByLabelText('Réordonner')).toBeTruthy();
	});

	it('shows a spinner while the tap starts playing', async () => {
		render(<TrackItem track={track} onDelete={onDelete} onPress={jest.fn()} isPending />);
		await act(async () => {});
		expect(screen.getByLabelText('Lancement')).toBeTruthy();
	});

	it('greys out an unavailable track: no queue swipe nor quick actions, delete kept', async () => {
		const onShowActions = jest.fn();
		const onPress = jest.fn();
		render(
			<TrackItem
				track={track}
				onDelete={onDelete}
				onAddToQueue={jest.fn()}
				onShowActions={onShowActions}
				onPress={onPress}
				unavailable
			/>,
		);
		await act(async () => {});
		expect(screen.getByText('Indisponible · Artist')).toBeTruthy();
		expect(screen.queryByLabelText("Ajouter à la file d'attente")).toBeNull();
		expect(screen.queryByLabelText('Actions')).toBeNull();
		fireEvent(screen.getByText('Song'), 'longPress');
		expect(onShowActions).not.toHaveBeenCalled();
		fireEvent.press(screen.getByLabelText('Song, Artist, indisponible'));
		expect(onPress).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Supprimer')).toBeTruthy();
	});
});

const wideTrack = { id: 't1', title: 'Song', artist: 'Artist', durationMs: 125000 } as Track;

function renderRow(props: Partial<TrackItemProps> = {}) {
	return render(
		<TrackItem
			track={wideTrack}
			onDelete={jest.fn()}
			position={3}
			onPress={jest.fn()}
			onShowActions={jest.fn()}
			onDragStart={jest.fn()}
			{...props}
		/>,
	);
}

function handleOpacity() {
	return StyleSheet.flatten(screen.getByLabelText('Réordonner').props['style']).opacity;
}

describe('SwipeableTrackItem as a table row', () => {
	it('keeps the phone row on the phone, even with a position', async () => {
		mockWidth(390);
		renderRow();
		await act(async () => {});
		expect(screen.getByLabelText('Song, Artist')).toBeTruthy();
		expect(screen.queryByText('3')).toBeNull();
	});

	it('lays the number, title, artist and duration out in columns on desktop', async () => {
		mockWidth(1440);
		renderRow();
		await act(async () => {});
		expect(screen.getByLabelText('3. Song, Artist')).toBeTruthy();
		expect(screen.getByText('3')).toBeTruthy();
		expect(screen.getByText('Artist')).toBeTruthy();
		expect(screen.getByText('2:05')).toBeTruthy();
	});

	it('shows play and the drag handle while the pointer is over the row', async () => {
		mockWidth(1440);
		renderRow();
		await act(async () => {});
		expect(handleOpacity()).toBe(0.3);

		const row = screen.getByLabelText('3. Song, Artist').parent!.parent!;
		fireEvent(row, 'pointerEnter');
		expect(screen.queryByText('3')).toBeNull();
		expect(handleOpacity()).toBeUndefined();

		fireEvent(row, 'pointerLeave');
		expect(screen.getByText('3')).toBeTruthy();
	});

	it('plays on a tap and still starts a drag from the handle', async () => {
		mockWidth(1440);
		const onPress = jest.fn();
		const onDragStart = jest.fn();
		renderRow({ onPress, onDragStart });
		await act(async () => {});
		fireEvent.press(screen.getByText('Song'));
		fireEvent(screen.getByLabelText('Réordonner'), 'pressIn');
		expect(onPress).toHaveBeenCalledTimes(1);
		expect(onDragStart).toHaveBeenCalledTimes(1);
	});

	it('has no drag handle for a viewer', async () => {
		mockWidth(1440);
		renderRow({ disabled: true });
		await act(async () => {});
		expect(screen.queryByLabelText('Réordonner')).toBeNull();
	});
});
