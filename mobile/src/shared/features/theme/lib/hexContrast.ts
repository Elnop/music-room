function channel(hex: string, start: number): number {
	return Number.parseInt(hex.slice(start, start + 2), 16);
}

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = channel(hex, i) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

export function blendHex(top: string, alpha: number, base: string): string {
	const mixed = [1, 3, 5].map((i) => {
		const value = Math.round(channel(top, i) * alpha + channel(base, i) * (1 - alpha));
		return value.toString(16).padStart(2, '0');
	});
	return `#${mixed.join('')}`.toUpperCase();
}
