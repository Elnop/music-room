import landing from '@/domains/user/domains/auth/features/welcome/locales/fr/landing.json';
import type { LandingFeature } from '@/domains/user/domains/auth/features/welcome/welcomeTypes';
import LoginSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/login-solid.svg';
import MusicSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/music-solid.svg';
import PhoneRingingLowSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/phone-ringing-low-solid.svg';
import UsersSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/users-solid.svg';

const FEATURE_ICONS = [MusicSolid, PhoneRingingLowSolid, UsersSolid, LoginSolid];

export const LANDING_INTRO = landing.intro;

export const LANDING_FEATURES: LandingFeature[] = landing.features.map((feature, index) => ({
	...feature,
	icon: FEATURE_ICONS[index],
}));
