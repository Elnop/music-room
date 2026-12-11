import type { RefObject } from 'react';
import type { View } from 'react-native';
import { useMeasuredPress } from '@/shared/features/theme/hooks/useMeasuredPress';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';

export function useAnchoredPress(button: RefObject<View | null>, onPress: () => void): () => void {
	return useMeasuredPress(button, (anchor) => {
		menuAnchorActions.record(anchor);
		onPress();
	});
}
