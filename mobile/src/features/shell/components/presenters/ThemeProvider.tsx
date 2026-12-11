import React from 'react';
import { originalTheme } from '@/features/shell/configs/originalThemeConfig';
import { ThemeContext } from '@/shared/features/theme/configs/themeContextConfig';
import type { ThemeContextValue } from '@/shared/features/theme/types/themeTypes';

const VALUE: ThemeContextValue = { theme: originalTheme };

type ThemeProviderProps = {
	children: React.ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
	return <ThemeContext.Provider value={VALUE}>{children}</ThemeContext.Provider>;
}
