import { useCallback, useRef } from 'react';
import type { TextInputInstance } from 'react-native';
import type { CodeBoxes } from '@/domains/user/domains/auth/shared/features/code-input/codeInputTypes';

export function useCodeBoxes(): CodeBoxes {
	const boxes = useRef<(TextInputInstance | null)[]>([]);

	const setBoxRef = useCallback(
		(index: number) => (input: TextInputInstance | null) => {
			boxes.current[index] = input;
		},
		[],
	);

	const focusFirst = useCallback(() => boxes.current[0]?.focus(), []);

	return {
		setBoxRef,
		focus: (index) => boxes.current[index]?.focus(),
		focusFirst,
	};
}
