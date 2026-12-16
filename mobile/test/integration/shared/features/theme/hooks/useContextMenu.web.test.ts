import { renderHook } from '@testing-library/react-native';
import { menuAnchorStore } from '@/shared/features/theme/menuAnchorStore';
import {
	useContextMenu,
	useContextMenuDismiss,
} from '@/shared/features/theme/hooks/useContextMenu.web';

type Handler = (event: object) => void;

const row = { getBoundingClientRect: () => ({ left: 40, top: 200, width: 900, height: 56 }) };

function browserEvent(fields: object) {
	return {
		currentTarget: row,
		preventDefault: jest.fn(),
		stopPropagation: jest.fn(),
		...fields,
	};
}

function keyEvent(key: string, shiftKey: boolean) {
	return browserEvent({ nativeEvent: { key, shiftKey } });
}

function handlers(onOpen: (() => void) | undefined) {
	return renderHook(() => useContextMenu(onOpen)).result.current as {
		onContextMenu?: Handler;
		onKeyDown?: Handler;
	};
}

afterEach(() => menuAnchorStore.setState({ anchor: null }));

describe('useContextMenu (web)', () => {
	it('opens the menu at the pointer instead of the browser menu', () => {
		const onOpen = jest.fn(() =>
			expect(menuAnchorStore.getState().anchor).toStrictEqual({
				x: 320,
				y: 410,
				width: 0,
				height: 0,
				align: 'start',
			}),
		);
		const event = browserEvent({ clientX: 320, clientY: 410 });
		handlers(onOpen).onContextMenu?.(event);
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(event.preventDefault).toHaveBeenCalledWith();
		expect(event.stopPropagation).toHaveBeenCalledWith();
	});

	it.each([
		['the Menu key', 'ContextMenu', false],
		['Shift+F10', 'F10', true],
	])('opens the menu under the focused row with %s', (_name, key, shiftKey) => {
		const onOpen = jest.fn();
		const event = keyEvent(key, shiftKey);
		handlers(onOpen).onKeyDown?.(event);
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(event.preventDefault).toHaveBeenCalledWith();
		expect(menuAnchorStore.getState().anchor).toStrictEqual({
			x: 40,
			y: 200,
			width: 900,
			height: 56,
			align: 'start',
		});
	});

	it('leaves the other keys alone', () => {
		const onOpen = jest.fn();
		const event = keyEvent('F10', false);
		handlers(onOpen).onKeyDown?.(event);
		expect(onOpen).not.toHaveBeenCalled();
		expect(event.preventDefault).not.toHaveBeenCalled();
	});

	it('keeps the browser menu on an item without a menu', () => {
		expect(handlers(undefined)).toStrictEqual({});
	});
});

describe('useContextMenuDismiss (web)', () => {
	it('closes the open menu on a right click, without the browser menu', () => {
		const onClose = jest.fn();
		const { onContextMenu } = renderHook(() => useContextMenuDismiss(onClose)).result.current as {
			onContextMenu: Handler;
		};
		const event = browserEvent({});
		onContextMenu(event);
		expect(onClose).toHaveBeenCalledTimes(1);
		expect(event.preventDefault).toHaveBeenCalledWith();
	});
});
