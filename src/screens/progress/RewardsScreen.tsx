import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { rewardsService, Reward, Redemption } from '../../services/rewards.service';
import { BackHeader } from '../../components/common/BackHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { Tag } from '../../components/common/Tag';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { showErrorToast, showSuccessToast } from '../../utils/feedback';

export const RewardsScreen = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    const [balance, setBalance] = useState(0);
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [history, setHistory] = useState<Redemption[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState<number | null>(null);

    const load = useCallback(async () => {
        const [catalog, redemptions] = await Promise.all([
            rewardsService.getCatalog(),
            rewardsService.getMyRedemptions(),
        ]);
        setBalance(catalog.balance);
        setRewards(catalog.rewards);
        setHistory(redemptions);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const doRedeem = async (reward: Reward) => {
        setBusy(reward.id);
        try {
            await rewardsService.redeem(reward.id);
            showSuccessToast(t('rewards.redeemed'));
            await load();
        } catch (e: any) {
            showErrorToast(e?.message || t('rewards.redeem_error'));
        } finally { setBusy(null); }
    };

    const confirmRedeem = (reward: Reward) => {
        Alert.alert(
            reward.name,
            t('rewards.confirm', { cost: reward.points_cost }),
            [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('rewards.redeem'), onPress: () => doRedeem(reward) },
            ]
        );
    };

    if (loading) return <LoadingState />;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <BackHeader title={t('rewards.title')} />
            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
                {/* Saldo */}
                <View style={[styles.balanceCard, { backgroundColor: theme.colors.primary }]}>
                    <FontAwesome name="star" size={22} color="#fff" />
                    <Text style={styles.balanceValue}>{balance}</Text>
                    <Text style={styles.balanceLabel}>{t('rewards.points')}</Text>
                </View>

                <SectionHeader title={t('rewards.catalog')} />
                {rewards.length === 0 ? (
                    <EmptyState icon="gift" title={t('rewards.empty')} />
                ) : (
                    rewards.map((r) => {
                        const outOfStock = r.stock !== null && r.stock <= 0;
                        const cantAfford = balance < r.points_cost;
                        return (
                            <View key={r.id} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                                <View style={styles.info}>
                                    <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{r.name}</Text>
                                    <Text style={[styles.desc, { color: theme.colors.textSecondary }]} numberOfLines={2}>{r.description}</Text>
                                    <Text style={[styles.cost, { color: theme.colors.primary }]}>{r.points_cost} pts{outOfStock ? ` · ${t('rewards.out_of_stock')}` : ''}</Text>
                                </View>
                                <Button
                                    title={t('rewards.redeem')}
                                    type="primary"
                                    size="sm"
                                    disabled={outOfStock || cantAfford}
                                    loading={busy === r.id}
                                    onPress={() => confirmRedeem(r)}
                                />
                            </View>
                        );
                    })
                )}

                {history.length > 0 && (
                    <>
                        <SectionHeader title={t('rewards.history')} containerStyle={styles.histHeader} />
                        {history.map((h) => (
                            <View key={h.id} style={[styles.histRow, { backgroundColor: theme.colors.surface }]}>
                                <View style={styles.info}>
                                    <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{h.reward_name}</Text>
                                    <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>-{h.points_spent} pts</Text>
                                </View>
                                <Tag label={t(`rewards.status.${h.status}`)} type={h.status === 'fulfilled' ? 'success' : h.status === 'canceled' ? 'danger' : 'warning'} size="sm" />
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 16 },
    balanceCard: { alignItems: 'center', borderRadius: 20, paddingVertical: 24, marginBottom: 20, gap: 4 },
    balanceValue: { fontSize: 36, fontWeight: '800', color: '#fff' },
    balanceLabel: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
    histHeader: { marginTop: 20 },
    card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, marginBottom: 10 },
    histRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 16, marginBottom: 10 },
    info: { flex: 1 },
    name: { fontSize: 15, fontWeight: '700' },
    desc: { fontSize: 13, marginTop: 2 },
    cost: { fontSize: 13, fontWeight: '700', marginTop: 6 },
});
