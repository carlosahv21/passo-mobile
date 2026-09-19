import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '../../contexts/ThemeContext';
import { DFCard } from '../common/DFCard';

interface RevenueCardProps {
    amount: string;
    trend?: string;
    isPositive?: boolean;
}

// ponytail: decorative curve, not bound to a real time series —
// wire up once /reports/kpi exposes monthly revenue history
const CHART_VALUES = [20, 32, 24, 45, 38, 52, 46, 60, 55, 68, 62, 78];

export const RevenueCard: React.FC<RevenueCardProps> = ({ amount, trend, isPositive }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const chartData = CHART_VALUES.map((value) => ({ value }));

    return (
        <Animated.View entering={FadeInDown.duration(500).delay(200)}>
            <DFCard style={styles.card}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
                    {t('dashboard.revenue.title')}
                </Text>
                <Text style={[styles.amount, { color: theme.colors.textPrimary }]}>{amount}</Text>
                {trend && (
                    <View style={styles.trendRow}>
                        <FontAwesome
                            name={isPositive ? 'arrow-up' : 'arrow-down'}
                            size={10}
                            color={isPositive ? theme.colors.success : theme.colors.error}
                        />
                        <Text style={[styles.trendText, { color: isPositive ? theme.colors.success : theme.colors.error }]}>
                            {trend}
                        </Text>
                        <Text style={[styles.trendSub, { color: theme.colors.textSecondary }]}>
                            {t('dashboard.revenue.vs_prev')}
                        </Text>
                    </View>
                )}

                <View style={styles.chartWrapper}>
                    <LineChart
                        data={chartData}
                        height={70}
                        thickness={2.5}
                        color={theme.colors.primary}
                        curved
                        areaChart
                        startFillColor={theme.colors.primary}
                        endFillColor={theme.colors.primary}
                        startOpacity={0.35}
                        endOpacity={0}
                        hideRules
                        hideYAxisText
                        hideDataPoints
                        yAxisThickness={0}
                        xAxisThickness={0}
                        initialSpacing={0}
                        endSpacing={0}
                        disableScroll
                    />
                </View>
            </DFCard>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    card: { marginTop: 14 },
    label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
    amount: { fontSize: 26, fontWeight: '800', marginBottom: 6 },
    trendRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    trendText: { fontSize: 12, fontWeight: '700' },
    trendSub: { fontSize: 12, marginLeft: 2 },
    chartWrapper: { marginTop: 14 },
});
