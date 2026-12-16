export type AppRoutes = {
	[Screen in keyof ReactNavigation.RootParamList]: ReactNavigation.RootParamList[Screen];
};
