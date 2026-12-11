import { useRef } from 'react';
import type { View } from 'react-native';
import { useAnchoredPress } from '@/domains/playlists/domains/editor/features/detail/hooks/useAnchoredPress';
import type { OwnerActions } from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';
import type { HeaderSheetButton } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';

export function useHeaderSheetButton(owner: OwnerActions): HeaderSheetButton {
	const buttonRef = useRef<View>(null);
	const onPress = useAnchoredPress(buttonRef, owner.openSheet);
	return { visible: owner.isOwner, buttonRef, onPress };
}
