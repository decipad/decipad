import { ALLOW_DARK_THEME_LOCAL_STORAGE_KEY } from '@decipad/utils';
import { createStore } from '@udecode/plate';
import { useCallback } from 'react';

const defaultTheme = (): boolean => {
  const isInDarkTheme = window.localStorage.getItem(
    ALLOW_DARK_THEME_LOCAL_STORAGE_KEY
  );
  return isInDarkTheme
    ? isInDarkTheme === 'true'
    : matchMedia('(prefers-color-scheme: dark)').matches;
};

export const themeStore = createStore('theme')({
  theme: defaultTheme(),
});

export const useThemeFromStore = (): [boolean, (newValue: boolean) => void] => {
  const currentTheme = themeStore.use.theme();
  return [
    currentTheme,
    useCallback((isDarkTheme) => {
      themeStore.set.theme(isDarkTheme);
      window.localStorage.setItem(
        ALLOW_DARK_THEME_LOCAL_STORAGE_KEY,
        String(isDarkTheme)
      );
    }, []),
  ];
};
