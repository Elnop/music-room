import type { AnimatedStyle, SharedValue } from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';
import type { Gesture, LegacyPanGesture } from 'react-native-gesture-handler';
import type { SeekPosition } from '@/domains/playback/shared/features/seek-bar/seekBarTypes';
import type {
	NowPlayingTrack,
	PlaybackControls,
} from '@/domains/playback/shared/features/player/types/playerTypes';

export type SliderNativeGesture = ReturnType<typeof Gesture.Native>;

export type CarouselSlot = {
	key: string;
	index: number;
	uri: string | null;
	title: string;
	artist: string;
};

export type CarouselMotion = {
	center: SharedValue<number>;
	drag: SharedValue<number>;
	step: number;
};

export type ArtworkCarousel = {
	slots: CarouselSlot[];
	center: SharedValue<number>;
	drag: SharedValue<number>;
	hasPrevious: boolean;
	hasNext: boolean;
	panGesture: LegacyPanGesture;
	artworkSize: number;
	artworkStep: number;
};

export type PlayerColors = {
	text: string;
	textSecondary: string;
	buttonBg: string;
	slider: string;
	sliderBg: string;
	playBtnBg: string;
	playBtnIcon: string;
	error: string;
	errorBg: string;
};

export type PlayerTransportState = {
	isPlaying: boolean;
	isLoading: boolean;
	canGoPrevious: boolean;
	canGoNext: boolean;
	playDisabled: boolean;
};

export type PlayerTransportActions = {
	onPrevious: () => void;
	onPlayPause: () => void;
	onNext: () => void;
};

export type PlayerSheetsState = {
	isQueueOpen: boolean;
	setQueueOpen: (open: boolean) => void;
	isDevicesOpen: boolean;
	setDevicesOpen: (open: boolean) => void;
};

export type ScreenInsets = {
	top: number;
	bottom: number;
};

export type PlayerModalState = {
	isModalOpen: boolean;
	closeModal: () => void;
	sheets: PlayerSheetsState;
	colors: PlayerColors;
	backgroundStyle: AnimatedStyle<StyleProp<ViewStyle>>;
	track: NowPlayingTrack | null;
	artworkUrl: string | null;
	error: string | null;
	isRemote: boolean;
	deviceLabel: string | null;
	transport: PlayerTransportState;
	transportActions: PlayerTransportActions;
	controls: PlaybackControls;
};

export type PlayerModalGestures = {
	panGesture: LegacyPanGesture;
	sliderGesture: SliderNativeGesture;
	animatedStyle: AnimatedStyle<StyleProp<ViewStyle>>;
};

export type PlayerModalParts = {
	modal: PlayerModalState;
	gestures: PlayerModalGestures;
	seek: SeekPosition;
	carousel: ArtworkCarousel;
};

export type PlayerHeaderState = {
	dialog: boolean;
	isLoading: boolean;
};
