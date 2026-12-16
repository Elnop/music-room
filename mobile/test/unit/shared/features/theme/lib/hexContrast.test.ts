import { blendHex, contrast } from '@/shared/features/theme/lib/hexContrast';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';

const { pureBlack, pureWhite } = FIXED_COLORS;

describe('blendHex', () => {
	it('returns the base at alpha 0 and the top colour at alpha 1', () => {
		expect(blendHex(pureWhite, 0, pureBlack)).toBe(pureBlack);
		expect(blendHex(pureWhite, 1, pureBlack)).toBe(pureWhite);
	});

	it('mixes the channels', () => {
		expect(blendHex(pureWhite, 0.5, pureBlack)).toBe(`#${'80'.repeat(3)}`);
	});
});

describe('contrast', () => {
	it('is 21 between black and white, in both orders', () => {
		expect(contrast(pureBlack, pureWhite)).toBeCloseTo(21, 5);
		expect(contrast(pureWhite, pureBlack)).toBeCloseTo(21, 5);
	});
});
