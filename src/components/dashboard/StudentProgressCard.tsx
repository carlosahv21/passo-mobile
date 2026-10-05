import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../common/Card';
import { Title } from '../common/Title';
import { ProgressBar } from '../common/ProgressBar';
import { StudentStats } from '../../services/studentStats.service';
import { AchievementCatalogItem } from '../../services/achievements.service';

interface StudentProgressCardProps {
    stats: StudentStats | null;
    nextAchievement: AchievementCatalogItem | null;
    onPressAchievement?: () => void;
}

// Progreso del alumno en Home: clases asistidas, racha y el logro más cercano.
// Cada bloque se dibuja solo si hay dato real detrás — si el módulo está
// desactivado el padre no monta el componente.
export const StudentProgressCard: React.FC<StudentProgressCardProps> = ({
    stats,
    nextAchievement,
    onPressAchievement,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    if (!stats && !nextAchievement) return null;

    return (
        <Card style={styles.card} onPress={nextAchievement ? onPressAchievement : undefined}>
            <View style={styles.header}>
                <Title title={t('dashboard.progress.title')} />
            </View>

            {stats && (
                <View style={styles.metrics}>
                    <View style={styles.metric}>
                        <View style={styles.metricValueRow}>
                            <FontAwesome name="fire" size={16} color={theme.colors.primary} />
                            <Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>
                                {stats.current_streak_days}
                            </Text>
                        </View>
                        <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                            {t('dashboard.progress.streak')}
                        </Text>
                    </View>

                    <View style={[styles.separator, { backgroundColor: theme.colors.border }]} />

                    <View style={styles.metric}>
                        <View style={styles.metricValueRow}>
                            <FontAwesome name="check-circle" size={16} color={theme.colors.primary} />
                            <Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>
                                {stats.total_classes_attended}
                            </Text>
                        </View>
                        <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                            {t('dashboard.progress.classes')}
                        </Text>
                    </View>
                </View>
            )}

            {nextAchievement && (
                <View style={[styles.achievement, stats ? styles.achievementSpaced : null]}>
                    <Text style={[styles.achievementLabel, { color: theme.colors.textSecondary }]}>
                        {t('dashboard.progress.close_to')}
                    </Text>
                    <Text style={[styles.achievementName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                        {nextAchievement.name}
                    </Text>

                    <ProgressBar value={nextAchievement.progress ?? 0} target={nextAchievement.target} />

                    <Text style={[styles.achievementMeta, { color: theme.colors.textSecondary }]}>
                        {t('dashboard.progress.achievement_progress', {
                            current: nextAchievement.progress ?? 0,
                            target: nextAchievement.target,
                        })}
                    </Text>
                </View>
            )}
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        marginTop: 14,
    },
    header: {
        marginBottom: 20,
    },
    metrics: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metric: {
        flex: 1,
        alignItems: 'center',
    },
    metricValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metricValue: {
        fontSize: 22,
        fontWeight: '700',
    },
    metricLabel: {
        fontSize: 13,
        marginTop: 6,
        textAlign: 'center',
    },
    separator: {
        width: 1,
        height: 36,
    },
    achievement: {
        gap: 8,
    },
    achievementSpaced: {
        marginTop: 28,
    },
    achievementLabel: {
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    achievementName: {
        fontSize: 15,
        fontWeight: '600',
    },
    achievementMeta: {
        fontSize: 13,
    },
});
