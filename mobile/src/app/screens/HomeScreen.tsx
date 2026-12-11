import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { HomeContainer } from '@/domains/playlists/domains/browse/features/home/components/HomeContainer';
import { NearbyEventsContainer } from '@/features/events/features/nearby/components/NearbyEventsContainer';
import { SimilarProfilesContainer } from '@/domains/user/domains/friends/features/similar-profiles/components/SimilarProfilesContainer';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistCardMenuContainer } from '@/domains/playlists/domains/editor/features/card-menu/PlaylistCardMenuContainer';

type HomeScreenProps = NativeStackScreenProps<PlaylistStackParamList, 'Home'>;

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
