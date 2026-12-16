import type { Ref } from 'react';
import type { TextInputInstance } from 'react-native';

export type SearchBarInput = {
	inputRef?: Ref<TextInputInstance>;
	autoFocus?: boolean;
};
