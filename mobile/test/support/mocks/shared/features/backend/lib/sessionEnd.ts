import type * as Real from '@/shared/features/backend/lib/sessionEnd';

const sessionEndListeners = new Set<() => void>();

export function onSessionEnd(listener: () => void): () => void {
	sessionEndListeners.add(listener);
	return () => sessionEndListeners.delete(listener);
}

export function notifySessionEnd(): void {
	for (const listener of sessionEndListeners) listener();
}

onSessionEnd satisfies typeof Real.onSessionEnd;
notifySessionEnd satisfies typeof Real.notifySessionEnd;
