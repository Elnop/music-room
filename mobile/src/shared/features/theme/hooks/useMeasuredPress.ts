import type { RefObject } from 'react';
import type { ViewInstance } from 'react-native';
import { useBreakpoint } from '@/shared/features/theme/hooks/useBreakpoint';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export function useMeasuredPress(
	button: RefObject<ViewInstance | null>,
	onPress: (anchor?: MenuAnchor) => void,
): () => void {
	const { isWide } = useBreakpoint();

	return () => {
		const node = button.current;
		if (!isWide || !node) {
			onPress();
			return;
		}
		node.measureInWindow((x, y, width, height) => onPress({ x, y, width, height }));
	};
}
