import type { ComponentProps } from 'react';
import { HomeContainer } from '@/domains/playlists/domains/browse/features/home/components/HomeContainer';
import { NearbyEventsContainer } from '@/domains/events/features/nearby/components/NearbyEventsContainer';
import { SimilarProfilesContainer } from '@/domains/user/domains/friends/features/similar-profiles/components/SimilarProfilesContainer';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistCardMenuContainer } from '@/domains/playlists/domains/editor/features/card-menu/PlaylistCardMenuContainer';

type HomeScreenProps = Pick<ComponentProps<typeof HomeContainer>, 'navigation' | 'route'>;

export function HomeScreen(props: HomeScreenProps) {
	return (
		<PlanContainer>
			{(plan) => (
				<PlaylistCardMenuContainer navigation={props.navigation} premium={plan}>
					{(actionsFor) => (
						<HomeContainer
							{...props}
							onPlaylistActions={actionsFor}
							nearbyEvents={<NearbyEventsContainer />}
							similarProfiles={<SimilarProfilesContainer />}
						/>
					)}
				</PlaylistCardMenuContainer>
			)}
		</PlanContainer>
	);
}
