import React, { createContext, useContext } from 'react';
import { getTheme, Theme } from '../theme/theme';
import { Provider as AntdProvider } from '@ant-design/react-native';
import { getAntdTheme } from '../theme/antdTheme';

interface ThemeContextData {
    theme: Theme;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const theme = getTheme('dark');

    return (
        <ThemeContext.Provider value={{ theme }}>
            <AntdProvider theme={getAntdTheme(theme)}>
                {children}
            </AntdProvider>
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
