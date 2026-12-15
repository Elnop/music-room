export function afterIndexForDrop(
	length: number,
	from: number,
	to: number,
): number | null | undefined {
	if (from === to) return undefined;
	if (from < 0 || from >= length || to < 0 || to >= length) return undefined;
	if (to === 0) return null;
	return to < from ? to - 1 : to;
}
