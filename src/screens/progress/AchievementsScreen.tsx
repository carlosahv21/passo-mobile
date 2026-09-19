import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { achievementsService, AchievementCatalogItem } from '../../services/achievements.service';
import { BackHeader } from '../../components/common/BackHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';

export const AchievementsScreen = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const [items, setItems] = useState<AchievementCatalogItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        achievementsService.getMyCatalog().then(setItems).finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingState />;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <BackHeader title={t('achievements.title')} />
            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
                {items.length === 0 ? (
                    <EmptyState icon="trophy" title={t('achievements.empty')} />
                ) : (
                    items.map((a) => (
                        <View key={a.id} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                            <View style={[styles.iconBox, { backgroundColor: (a.earned ? theme.colors.warning : theme.colors.textSecondary) + '20' }]}>
                                <FontAwesome name={a.earned ? 'trophy' : 'lock'} size={20} color={a.earned ? theme.colors.warning : theme.colors.textSecondary} />
                            </View>
                            <View style={styles.info}>
                                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{a.name}</Text>
                                <Text style={[styles.desc, { color: theme.colors.textSecondary }]} numberOfLines={2}>{a.description}</Text>
                                {a.earned ? (
                                    <Text style={[styles.earned, { color: theme.colors.success }]}>
                                        {t('achievements.earned')} · {a.points} pts
                                    </Text>
                                ) : a.progress !== null ? (
                                    <View style={styles.progressRow}>
                                        <ProgressBar value={a.progress} target={a.target} />
                                        <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>{a.progress}/{a.target}</Text>
                                    </View>
                                ) : null}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 16 },
    card: { flexDirection: 'row', gap: 14, padding: 14, borderRadius: 16, marginBottom: 10 },
    iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    info: { flex: 1 },
    name: { fontSize: 15, fontWeight: '700' },
    desc: { fontSize: 13, marginTop: 2 },
    earned: { fontSize: 12, fontWeight: '600', marginTop: 6 },
    progressRow: { marginTop: 8, gap: 4 },
    progressText: { fontSize: 11, fontWeight: '600' },
});
