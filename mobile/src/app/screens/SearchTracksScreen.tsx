import type { ComponentProps } from 'react';
import { TrackActionsSheet } from '@/app/TrackActionsSheet';
import { SearchTracksContainer } from '@/domains/playlists/domains/editor/features/search-tracks/components/SearchTracksContainer';

type SearchTracksScreenProps = Pick<
	ComponentProps<typeof SearchTracksContainer>,
	'navigation' | 'route'
> & {
	playback: ComponentProps<typeof SearchTracksContainer>['playback'];
};

export function SearchTracksScreen(props: SearchTracksScreenProps) {
	return <SearchTracksContainer {...props} TrackActionsSheet={TrackActionsSheet} />;
}
