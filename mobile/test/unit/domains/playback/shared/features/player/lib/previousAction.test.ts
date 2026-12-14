import { RESTART_THRESHOLD_S } from '@/domains/playback/shared/features/player/configs/playerConfig';
import { previousAction } from '@/domains/playback/shared/features/player/lib/previousAction';

describe('previousAction', () => {
	it('defines RESTART_THRESHOLD_S as 3', () => {
		expect(RESTART_THRESHOLD_S).toBe(3);
	});

	it('determines previousAction correctly', () => {
		expect(previousAction(5, true)).toBe('restart');
		expect(previousAction(2, false)).toBe('restart');
		expect(previousAction(2, true)).toBe('previous');
	});

	it('restarts past 3 s or without history, otherwise steps back', () => {
		expect(previousAction(3.5, true)).toBe('restart');
		expect(previousAction(2, true)).toBe('previous');
		expect(previousAction(3, true)).toBe('previous');
		expect(previousAction(1, false)).toBe('restart');
	});
});
