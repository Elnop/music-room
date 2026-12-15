import { Pressable } from '@/shared/features/theme/components/Pressable';
import { TagChipBody } from '@/shared/features/theme/components/TagChipBody';
import type { TagChipProps } from '@/shared/features/theme/types/tagChipTypes';

const DEFAULTS = { selected: false, disabled: false, size: 'md' } as const;

export function TagChip({ onPress, ...tag }: TagChipProps) {
	const body = <TagChipBody {...DEFAULTS} {...tag} />;

	if (onPress && !tag.disabled) {
		return (
			<Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={tag.label}>
				{body}
			</Pressable>
		);
	}

	return body;
}
