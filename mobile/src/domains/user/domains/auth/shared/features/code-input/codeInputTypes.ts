import type { TextInputInstance } from 'react-native';

export type CodeInputState = {
	digits: string[];
	isComplete: boolean;
	setBoxRef: (index: number) => (input: TextInputInstance | null) => void;
	changeDigit: (index: number, text: string) => string | null;
	pressKey: (index: number, key: string) => void;
	focusFirst: () => void;
	reset: () => void;
};

export type CodeBoxOptions = {
	compact?: boolean;
	autoFocus?: boolean;
	editable?: boolean;
};

export type CodeBoxes = {
	setBoxRef: (index: number) => (input: TextInputInstance | null) => void;
	focus: (index: number) => void;
	focusFirst: () => void;
};
