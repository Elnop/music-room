import { GestureDetector } from 'react-native-gesture-handler';
import { useMiniPlayer } from '@/domains/playback/features/mini-player/hooks/useMiniPlayer';
import { MiniPlayerView } from '@/domains/playback/features/mini-player/components/presenters/MiniPlayerView';

export function MiniPlayerContainer() {
	const data = useMiniPlayer();

	return (
		<GestureDetector gesture={data.panGesture}>
			<MiniPlayerView data={data} />
		</GestureDetector>
	);
}
