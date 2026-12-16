import type { RefObject } from 'react';
import type { ViewInstance } from 'react-native';
import { useMeasuredPress } from '@/shared/features/theme/hooks/useMeasuredPress';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';

export function useAnchoredPress(
	button: RefObject<ViewInstance | null>,
	onPress: () => void,
): () => void {
	return useMeasuredPress(button, (anchor) => {
		menuAnchorActions.record(anchor);
		onPress();
	});
}
