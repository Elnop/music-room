import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

export type MusicGenre =
	| 'pop'
	| 'rock'
	| 'hiphop'
	| 'rnb'
	| 'jazz'
	| 'classical'
	| 'electronic'
	| 'country'
	| 'latin'
	| 'metal';

export type GenreInfo = {
	label: string;
	color: string;
	icon: ComponentType<SvgProps>;
};
