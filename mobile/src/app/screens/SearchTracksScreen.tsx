import type { ComponentProps } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TrackActionsSheet } from '@/app/TrackActionsSheet';
import { SearchTracksContainer } from '@/domains/playlists/domains/editor/features/search-tracks/components/SearchTracksContainer';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';

type SearchTracksScreenProps = NativeStackScreenProps<PlaylistStackParamList, 'SearchTracks'> & {
	playback: ComponentProps<typeof SearchTracksContainer>['playback'];
};

export function SearchTracksScreen(props: SearchTracksScreenProps) {
	return <SearchTracksContainer {...props} TrackActionsSheet={TrackActionsSheet} />;
}
