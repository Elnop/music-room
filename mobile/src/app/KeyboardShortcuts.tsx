import { useNavigation } from '@react-navigation/native';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { usePlayerShortcuts } from '@/domains/playback/features/player-shortcuts/usePlayerShortcuts';
import { searchFocusActions } from '@/features/search/searchFocusStore';
import { ShortcutsContainer } from '@/features/shell/components/orchestrators/ShortcutsContainer';

export function KeyboardShortcuts() {
	const navigation = useNavigation<NavigationProp<ParamListBase>>();
	const shortcuts = [
		...usePlayerShortcuts(),
		{
			key: '/',
			keys: '/',
			description: 'Rechercher',
			run: () => {
				searchFocusActions.request();
				navigation.navigate('SearchTab');
			},
		},
	];
	return <ShortcutsContainer shortcuts={shortcuts} />;
}
