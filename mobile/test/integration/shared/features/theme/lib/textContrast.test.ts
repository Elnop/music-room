import { contrast } from '@/shared/features/theme/lib/hexContrast';
import { readableTextOn } from '@/shared/features/theme/lib/textContrast';

describe('readableTextOn (#820)', () => {
	it('reaches 4.5:1 on every grey', () => {
		for (let level = 0; level <= 255; level += 5) {
			const hex = level.toString(16).padStart(2, '0');
			const background = `#${hex}${hex}${hex}`;
			expect(contrast(background, readableTextOn(background))).toBeGreaterThanOrEqual(4.5);
		}
	});
});
