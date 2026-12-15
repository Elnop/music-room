import { GENRE_INFO } from '@/shared/features/genres/configs/genresConfig';
import type { RecommendedProfile } from '@/domains/user/domains/friends/shared/features/follows/friendsTypes';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';

function commonGenresLabel(genres: MusicGenre[]): string {
	return genres.map((genre) => GENRE_INFO[genre].label).join(' · ');
}

export function profileName(profile: RecommendedProfile): string {
	return profile.displayName || profile.username;
}

export function similarProfileLabel(profile: RecommendedProfile): string {
	return `${profileName(profile)}, goûts en commun : ${commonGenresLabel(profile.commonGenres)}`;
}
