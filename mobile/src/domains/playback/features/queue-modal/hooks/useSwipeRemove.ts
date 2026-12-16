import { useRef } from 'react';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

export function useSwipeRemove(remove: () => Promise<boolean>) {
	const swipeableRef = useRef<SwipeableMethods>(null);

	async function handleRemove() {
		const removed = await remove();
		if (!removed) swipeableRef.current?.close();
	}

	return { swipeableRef, handleRemove };
}
