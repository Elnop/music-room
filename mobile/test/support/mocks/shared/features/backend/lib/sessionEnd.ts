import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/sessionEnd';

const sessionEndListeners = new Set<() => void>();

export const onSessionEnd = jest.fn<typeof Real.onSessionEnd>((listener) => {
	sessionEndListeners.add(listener);
	return () => sessionEndListeners.delete(listener);
});

export const notifySessionEnd = jest.fn<typeof Real.notifySessionEnd>(() => {
	for (const listener of sessionEndListeners) listener();
});
