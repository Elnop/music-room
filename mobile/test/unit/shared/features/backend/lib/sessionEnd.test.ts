import { notifySessionEnd, onSessionEnd } from '@/shared/features/backend/lib/sessionEnd';

describe('sessionEnd', () => {
	it('tells each listener when the session ends, until it unsubscribes', () => {
		const listener = jest.fn();
		const unsubscribe = onSessionEnd(listener);

		notifySessionEnd();
		unsubscribe();
		notifySessionEnd();

		expect(listener).toHaveBeenCalledTimes(1);
	});
});
