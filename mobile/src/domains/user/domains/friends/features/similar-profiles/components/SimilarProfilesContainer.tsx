import { useSimilarProfilesSection } from '@/domains/user/domains/friends/features/similar-profiles/useSimilarProfilesSection';
import { SimilarProfilesSection } from '@/domains/user/domains/friends/features/similar-profiles/components/presenters/SimilarProfilesSection';

export function SimilarProfilesContainer() {
	const section = useSimilarProfilesSection();
	return <SimilarProfilesSection section={section} />;
}
