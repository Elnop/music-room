import {
	readPositionMs,
	setPositionReader,
} from '@/domains/playback/shared/features/player/lib/positionReader';

afterEach(() => setPositionReader(null));

describe('positionReader', () => {
	it('reads null without a reader and the reader value otherwise', () => {
		expect(readPositionMs()).toBeNull();
		setPositionReader(() => 4200);
		expect(readPositionMs()).toBe(4200);
		setPositionReader(null);
		expect(readPositionMs()).toBeNull();
	});
});
