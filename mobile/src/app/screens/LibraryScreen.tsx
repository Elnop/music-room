import type { ComponentProps } from 'react';
import { LibraryContainer } from '@/domains/playlists/domains/browse/features/library/components/LibraryContainer';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistCardMenuContainer } from '@/domains/playlists/domains/editor/features/card-menu/PlaylistCardMenuContainer';

type LibraryScreenProps = Pick<ComponentProps<typeof LibraryContainer>, 'navigation' | 'route'>;

export function LibraryScreen(props: LibraryScreenProps) {
	return (
		<PlanContainer>
			{(plan) => (
				<PlaylistCardMenuContainer navigation={props.navigation} premium={plan}>
					{(actionsFor) => <LibraryContainer {...props} onPlaylistActions={actionsFor} />}
				</PlaylistCardMenuContainer>
			)}
		</PlanContainer>
	);
}
