import type { DebouncedText } from '@/features/playlists/features/editor/shared/features/debounced-text/debouncedTextTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export type TrackResults = {
	results: SoundCloudTrack[];
	isLoading: boolean;
};

export type PlaylistAdds = {
	isAdded: (track: SoundCloudTrack) => boolean;
	add: (track: SoundCloudTrack) => void;
};

export type ResultActions = {
	addToQueue: (track: SoundCloudTrack) => void;
	actionTrack: AddQueueItemBody | null;
	showActions: (track: SoundCloudTrack, anchor?: MenuAnchor) => void;
	closeActions: () => void;
};

export type SearchTracks = TrackResults &
	PlaylistAdds &
	ResultActions & {
		search: DebouncedText;
	};

export type AddTracker = {
	sending: Set<string>;
	mark: (uri: string) => void;
	unmark: (uri: string) => void;
};

export type AddContext = {
	playlistId: string;
	tracker: AddTracker;
	mutate: (variables: { playlistId: string; track: AddQueueItemBody }) => Promise<void>;
};
