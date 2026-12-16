export type AppTab = 'HomeTab' | 'PlaylistsTab' | 'SearchTab' | 'FriendsTab' | 'ProfileTab';

export type StackRoute = {
	name: string;
	params?: object;
};

export type ScreenPath = {
	screen: string;
	path: string;
	param?: string;
	tab?: AppTab;
	routes: (id: string) => StackRoute[];
	isShareLink?: true;
};

export type ScreenPathMatch = {
	entry: ScreenPath;
	id: string;
};

export type RouteNode = {
	name: string;
	params?: object | undefined;
	state?: StateNode | undefined;
};

export type StateNode = {
	index?: number | undefined;
	routes: readonly RouteNode[];
};

export type NestedParams = {
	screen?: string;
	params?: object;
};
