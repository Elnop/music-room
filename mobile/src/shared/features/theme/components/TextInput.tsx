import React from 'react';
import { TextInput as NativeTextInput } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';
import { FONT_FAMILIES } from '@/shared/features/theme/configs/fontsConfig';
import { useFieldFocus } from '@/shared/features/theme/hooks/useFieldFocus';

const BASE_FONT = {
	fontFamily: FONT_FAMILIES.regular,
	fontVariant: ['no-common-ligatures' as const],
};

type TextInputProps = React.ComponentPropsWithRef<typeof NativeTextInput> & {
	focusedStyle?: StyleProp<TextStyle> | undefined;
};

export function TextInput({ style, focusedStyle, onFocus, onBlur, ...rest }: TextInputProps) {
	const { focused, focusProps } = useFieldFocus({ onFocus, onBlur });
	return (
		<NativeTextInput
			style={[BASE_FONT, style, focused && focusedStyle]}
			{...rest}
			{...focusProps}
		/>
	);
}
