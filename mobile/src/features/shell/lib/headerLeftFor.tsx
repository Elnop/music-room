import React from 'react';
import { HeaderBackButton } from '@react-navigation/elements';
import type { HeaderOptions } from '@react-navigation/elements';
import type {
	NativeStackHeaderProps,
	NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

type HeaderLeft = HeaderOptions['headerLeft'];

type HeaderLeftProps = Parameters<NonNullable<HeaderLeft>>[0];

export function headerLeftFor(
	options: NativeStackNavigationOptions,
	back: NativeStackHeaderProps['back'],
	goBack: () => void,
): HeaderLeft {
	const { headerLeft, headerBackTitle } = options;
	if (typeof headerLeft === 'function') {
		return (props: HeaderLeftProps) => headerLeft(titled(props, headerBackTitle));
	}
	if (headerLeft !== undefined || !back) return headerLeft;
	return (props: HeaderLeftProps) => (
		<HeaderBackButton {...titled(props, headerBackTitle)} onPress={goBack} />
	);
}

function titled(props: HeaderLeftProps, title: string | undefined): HeaderLeftProps {
	return title === undefined ? props : { ...props, label: title };
}
