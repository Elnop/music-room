import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePlaylistSharing } from '@/domains/playlists/domains/editor/features/sharing/hooks/usePlaylistSharing';
import { SharingView } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/SharingView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type PlaylistSharingOrchestratorProps = NativeStackScreenProps<AppRoutes, 'PlaylistSharing'>;

export function PlaylistSharingContainer({ route }: PlaylistSharingOrchestratorProps) {
	const sharing = usePlaylistSharing(route.params.playlistId);
	return <SharingView sharing={sharing} />;
}
