import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface ProgressBarProps {
    value: number;
    target: number;
}

// Barra de progreso simple (logros/retos)
export const ProgressBar: React.FC<ProgressBarProps> = ({ value, target }) => {
    const { theme } = useTheme();
    const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
    return (
        <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
            <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.colors.primary }]} />
        </View>
    );
};

const styles = StyleSheet.create({
    track: { height: 6, borderRadius: 3, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: 3 },
});
