import { getActionFromState } from '@react-navigation/native';
import type {
	LinkingOptions,
	NavigationContainerRef,
	ParamListBase,
} from '@react-navigation/native';
import { Platform } from 'react-native';
import { logger } from '@/shared/features/logging/logger';
import { LINK_PREFIX } from '@/shared/features/share-links/shareLinksConfig';
import { stripBasePath, webBasePath } from '@/features/shell/lib/webBasePath';
import { pathFromState, stateFromMatch } from '@/features/shell/lib/screenPaths';
import { matchLink } from '@/features/shell/lib/matchLink';
import { stateFromLinkPath } from '@/features/shell/lib/stateFromLinkPath';
import { keepPendingLink, takePendingLink } from '@/features/shell/lib/pendingLink';

type LinkAction = NonNullable<ReturnType<typeof getActionFromState>>;

function dispatchLinkAction<ParamList extends ParamListBase>(
	navigation: NavigationContainerRef<ParamList>,
	action: LinkAction,
) {
	if (action.type !== 'RESET') {
		navigation.dispatch(action);
		return;
	}
	const { payload, ...rest } = action;
	navigation.dispatch(payload === undefined ? rest : { ...rest, payload });
}

function webLinking<ParamList extends ParamListBase>(): Partial<LinkingOptions<ParamList>> {
	const origin = (globalThis as { location?: { origin?: string } }).location?.origin;
	if (Platform.OS !== 'web' || !origin) return {};
	const base = webBasePath();
	return {
		prefixes: [LINK_PREFIX, `${origin}${base}`],
		getPathFromState: (state) => `${base}${pathFromState(state)}`,
	};
}

export function createLinking<ParamList extends ParamListBase>(
	isSignedIn: () => boolean,
): LinkingOptions<ParamList> {
	return {
		prefixes: [LINK_PREFIX],
		getStateFromPath: (fullPath) => {
			const path = stripBasePath(fullPath);
			const signedIn = isSignedIn();
			const match = matchLink(path, signedIn);
			if (!match) return undefined;
			const isAppScreen = Boolean(match.entry.tab);
			if (isAppScreen !== signedIn) {
				if (isAppScreen && match.entry.path !== '') keepPendingLink(path);
				return undefined;
			}
			return stateFromMatch(match);
		},
		...webLinking(),
	};
}

export function openPendingLink<ParamList extends ParamListBase>(
	navigation: NavigationContainerRef<ParamList>,
): boolean {
	if (!navigation.isReady()) return false;
	const path = takePendingLink();
	if (!path) return false;
	const state = stateFromLinkPath(path);
	if (!state) return false;
	try {
		const action = getActionFromState(state);
		if (action) dispatchLinkAction(navigation, action);
		else navigation.resetRoot(state);
		return true;
	} catch (error) {
		logger.warn('[linking] Could not open the pending link:', error);
		return false;
	}
}
