import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { challengesService, MyChallenge, AvailableChallenge } from '../../services/challenges.service';
import { BackHeader } from '../../components/common/BackHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Tag } from '../../components/common/Tag';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { showErrorToast, showSuccessToast } from '../../utils/feedback';

export const ChallengesScreen = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { user } = useAuth();
    const insets = useSafeAreaInsets();

    const [mine, setMine] = useState<MyChallenge[]>([]);
    const [available, setAvailable] = useState<AvailableChallenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState<number | null>(null);

    const load = useCallback(async () => {
        if (!user?.id) return;
        const [m, a] = await Promise.all([
            challengesService.getMyChallenges(user.id),
            challengesService.getAvailable(),
        ]);
        setMine(m);
        setAvailable(a);
        setLoading(false);
    }, [user?.id]);

    useEffect(() => { load(); }, [load]);

    const joinedIds = new Set(mine.map((c) => c.challenge_id));

    const handleJoin = async (id: number) => {
        setBusy(id);
        try {
            await challengesService.join(id);
            showSuccessToast(t('challenges.joined'));
            await load();
        } catch (e: any) {
            showErrorToast(e?.message || t('common.error_loading'));
        } finally { setBusy(null); }
    };

    const handleLeave = async (id: number) => {
        setBusy(id);
        try {
            await challengesService.leave(id);
            await load();
        } catch (e: any) {
            showErrorToast(e?.message || t('common.error_loading'));
        } finally { setBusy(null); }
    };

    if (loading) return <LoadingState />;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <BackHeader title={t('challenges.title')} />
            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
                <SectionHeader title={t('challenges.mine')} />
                {mine.length === 0 ? (
                    <EmptyState icon="flag" title={t('challenges.no_mine')} />
                ) : (
                    mine.map((c) => (
                        <View key={c.id} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                            <View style={styles.cardHead}>
                                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{c.challenge_name}</Text>
                                <Tag label={t(`challenges.status.${c.status}`)} type={c.status === 'completed' ? 'success' : 'primary'} size="sm" />
                            </View>
                            <View style={styles.progressRow}>
                                <ProgressBar value={c.progress} target={c.goal_value} />
                                <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>{c.progress}/{c.goal_value}</Text>
                            </View>
                            {c.status !== 'completed' && (
                                <Button title={t('challenges.leave')} type="danger" variant="outline" size="sm" loading={busy === c.challenge_id} onPress={() => handleLeave(c.challenge_id)} style={styles.actionBtn} />
                            )}
                        </View>
                    ))
                )}

                <SectionHeader title={t('challenges.available')} containerStyle={styles.availHeader} />
                {available.filter((c) => !joinedIds.has(c.id)).length === 0 ? (
                    <EmptyState icon="flag-o" title={t('challenges.no_available')} />
                ) : (
                    available.filter((c) => !joinedIds.has(c.id)).map((c) => (
                        <View key={c.id} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                            <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{c.title}</Text>
                            <Text style={[styles.desc, { color: theme.colors.textSecondary }]} numberOfLines={2}>{c.description}</Text>
                            <View style={styles.cardHead}>
                                <Text style={[styles.reward, { color: theme.colors.primary }]}>+{c.reward_points} pts</Text>
                                <Button title={t('challenges.join')} type="primary" size="sm" loading={busy === c.id} onPress={() => handleJoin(c.id)} />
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
    availHeader: { marginTop: 20 },
    card: { padding: 14, borderRadius: 16, marginBottom: 10 },
    cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
    name: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
    desc: { fontSize: 13, marginTop: 2 },
    reward: { fontSize: 14, fontWeight: '700' },
    progressRow: { marginTop: 10, gap: 4 },
    progressText: { fontSize: 11, fontWeight: '600' },
    actionBtn: { marginTop: 12, alignSelf: 'flex-start' },
});
