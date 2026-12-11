import { useState } from 'react';
import { useKeyboardShortcuts } from '@/features/shell/hooks/useKeyboardShortcuts';
import type { KeyboardShortcut } from '@/shared/features/keyboard-shortcuts/keyboardShortcutTypes';
import { ShortcutsHelpDialog } from '@/features/shell/components/presenters/ShortcutsHelpDialog';

type ShortcutsContainerProps = {
	shortcuts: KeyboardShortcut[];
};

export function ShortcutsContainer({ shortcuts }: ShortcutsContainerProps) {
	const [helpVisible, setHelpVisible] = useState(false);
	const all: KeyboardShortcut[] = [
		...shortcuts,
		{
			key: '?',
			keys: '?',
			description: 'Afficher les raccourcis',
			run: () => setHelpVisible(true),
		},
	];
	useKeyboardShortcuts(all);

	return (
		<ShortcutsHelpDialog
			visible={helpVisible}
			shortcuts={all}
			onClose={() => setHelpVisible(false)}
		/>
	);
}
