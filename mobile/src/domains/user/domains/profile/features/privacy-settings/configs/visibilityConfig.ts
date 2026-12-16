import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';
import type { VisibilityLevel } from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';
import GlobeSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/globe-solid.svg';
import LockSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/lock-solid.svg';
import UsersSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/users-solid.svg';

export const VISIBILITY_ICONS: Record<VisibilityLevel, PixelIconSource> = {
	public: GlobeSolid,
	friends_only: UsersSolid,
	private: LockSolid,
};

export const VISIBILITY_LABELS: Record<VisibilityLevel, string> = {
	public: 'Public',
	friends_only: 'Amis seulement',
	private: 'Privé',
};
