import { DetailSkeleton } from '@/domains/playlists/domains/editor/features/detail/components/presenters/DetailSkeleton';
import { LoadFailure } from '@/domains/playlists/domains/editor/features/detail/components/presenters/LoadFailure';
import type { PlaylistDetailScreen } from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';

type DetailFallbackProps = {
	screen: Pick<PlaylistDetailScreen, 'failure' | 'retry'>;
};

export function DetailFallback({ screen }: DetailFallbackProps) {
	if (!screen.failure) return <DetailSkeleton />;
	return <LoadFailure notFound={screen.failure === 'notFound'} onRetry={screen.retry} />;
}
