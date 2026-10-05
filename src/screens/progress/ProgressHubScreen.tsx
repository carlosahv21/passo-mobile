import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { rewardsService } from '../../services/rewards.service';
import { achievementsService } from '../../services/achievements.service';
import { classService, NextClassData } from '../../services/clases.service';
import { Badge } from '../../types/profile';
import { BadgeShowcase } from '../../components/profile/BadgeShowcase';
import { CircularProgress } from '../../components/progress/CircularProgress';

interface HubCard {
    key: string;
    module: string;
    icon: string;
    screen: string;
}

const CARDS: HubCard[] = [
    { key: 'achievements', module: 'achievements', icon: 'trophy', screen: 'Achievements' },
    { key: 'challenges', module: 'challenges', icon: 'flag', screen: 'Challenges' },
    { key: 'connections', module: 'connections', icon: 'users', screen: 'Connections' },
    { key: 'rewards', module: 'rewards', icon: 'gift', screen: 'Rewards' },
];

// Lun=0 ... Dom=6, alineado con JS Date#getDay() (Dom=0) desplazado
const WEEK_LABELS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const ProgressHubScreen = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { user, hasModule } = useAuth();
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();

    const [balance, setBalance] = useState<number | null>(null);
    const [badges, setBadges] = useState<Badge[]>([]);
    const [nextClass, setNextClass] = useState<NextClassData | null>(null);

    useEffect(() => {
        if (hasModule('rewards')) rewardsService.getCatalog().then((c) => setBalance(c.balance));
    }, [hasModule]);

    useEffect(() => {
        if (!hasModule('achievements')) return;
        achievementsService.getMyCatalog().then((catalog) => {
            setBadges(
                catalog
                    .filter((a) => a.earned)
                    .slice(0, 6)
                    .map((a) => ({
                        id: String(a.id),
                        icon: 'trophy',
                        label: a.name,
                        gradient: [theme.colors.gold, '#FFD98A'] as [string, string],
                    }))
            );
        });
    }, [hasModule, theme.colors.gold]);

    useEffect(() => {
        classService.getNextClass().then((res) => setNextClass(res.data));
    }, []);

    const visible = CARDS.filter((c) => hasModule(c.module));
    const todayIndex = (new Date().getDay() + 6) % 7; // 0=Lun ... 6=Dom

    const plan = user?.plan;
    const ringPct = plan && plan.max_classes > 0 ? (plan.classes_used / plan.max_classes) * 100 : 0;

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 20 }]}
            showsVerticalScrollIndicator={false}
        >
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{t('progress.title')}</Text>

            {/* Perfil + nivel + puntos */}
            <Animated.View
                entering={FadeInDown.duration(500).delay(100)}
                style={[styles.profileCard, { backgroundColor: theme.colors.surface }]}
            >
                <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
                    <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
                        {(user?.name ?? 'P').charAt(0).toUpperCase()}
                    </Text>
                </View>
                <View style={styles.profileInfo}>
                    <Text style={[styles.profileName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                        {user?.name}
                    </Text>
                    <View style={styles.profileMetaRow}>
                        <View style={[styles.levelPill, { backgroundColor: theme.colors.gold + '25' }]}>
                            <FontAwesome name="star" size={11} color={theme.colors.gold} />
                            {/* ponytail: no hay concepto de nivel en el backend aún — placeholder fijo hasta que exista el campo */}
                            <Text style={[styles.levelText, { color: theme.colors.gold }]}>{t('progress.level', { level: 1 })}</Text>
                        </View>
                        {hasModule('rewards') && (
                            <Text style={[styles.pointsText, { color: theme.colors.textSecondary }]}>
                                {balance ?? '—'} {t('progress.points_balance').toLowerCase()}
                            </Text>
                        )}
                    </View>
                </View>
            </Animated.View>

            {/* Racha */}
            <Animated.View entering={FadeInDown.duration(500).delay(200)}>
                <TouchableOpacity
                    style={[styles.streakCard, { backgroundColor: theme.colors.surface }]}
                    activeOpacity={0.85}
                >
                    <View style={[styles.streakIconBox, { backgroundColor: theme.colors.gold + '20' }]}>
                        <FontAwesome name="fire" size={22} color={theme.colors.gold} />
                    </View>
                    <View style={styles.streakInfo}>
                        <Text style={[styles.streakTitle, { color: theme.colors.textPrimary }]}>{t('progress.streak.title')}</Text>
                        {/* ponytail: no hay endpoint de racha de asistencia — placeholder hasta que exista */}
                        <Text style={[styles.streakDays, { color: theme.colors.gold }]}>{t('progress.streak.days', { count: 0 })}</Text>
                        <Text style={[styles.streakSubtitle, { color: theme.colors.textSecondary }]}>{t('progress.streak.subtitle')}</Text>
                    </View>
                    <FontAwesome name="chevron-right" size={14} color={theme.colors.textSecondary} />
                </TouchableOpacity>
            </Animated.View>

            {/* Semana */}
            <Animated.View entering={FadeInDown.duration(500).delay(300)}>
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>{t('progress.week.title')}</Text>
                </View>
                <View style={styles.weekRow}>
                    {WEEK_LABELS_ES.map((label, i) => {
                        const isToday = i === todayIndex;
                        return (
                            <Animated.View key={label} entering={FadeInUp.duration(400).delay(350 + i * 40)} style={styles.weekDay}>
                                <View
                                    style={[
                                        styles.weekDayCircle,
                                        {
                                            backgroundColor: isToday ? theme.colors.primary : theme.colors.surface,
                                            borderColor: theme.colors.border,
                                        },
                                    ]}
                                >
                                    <Text style={[styles.weekDayLabel, { color: isToday ? '#fff' : theme.colors.textSecondary }]}>
                                        {label}
                                    </Text>
                                </View>
                                {/* ponytail: no hay endpoint semanal de asistencia — puntos decorativos hasta que exista */}
                                <View style={[styles.weekDot, { backgroundColor: theme.colors.border }]} />
                            </Animated.View>
                        );
                    })}
                </View>
            </Animated.View>

            {/* Próxima clase */}
            <Animated.View
                entering={FadeInDown.duration(500).delay(400)}
                style={[styles.nextClassCard, { backgroundColor: theme.colors.surface }]}
            >
                <View style={styles.nextClassInfo}>
                    <Text style={[styles.nextClassLabel, { color: theme.colors.textSecondary }]}>
                        {t('dashboard.next_class.label')}
                    </Text>
                    {nextClass ? (
                        <>
                            <Text style={[styles.nextClassTitle, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                                {nextClass.title}
                            </Text>
                            <Text style={[styles.nextClassSub, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                                {nextClass.dayName}, {nextClass.rawHour}
                                {nextClass.teacher?.name ? ` · ${nextClass.teacher.name}` : ''}
                            </Text>
                        </>
                    ) : (
                        <Text style={[styles.nextClassSub, { color: theme.colors.textSecondary }]}>
                            {t('dashboard.next_class.empty')}
                        </Text>
                    )}
                </View>
                <TouchableOpacity
                    style={[styles.qrButton, { backgroundColor: theme.colors.primary }]}
                    onPress={() => navigation.navigate('MyQr')}
                    activeOpacity={0.85}
                >
                    <FontAwesome name="qrcode" size={14} color="#fff" />
                    <Text style={styles.qrButtonText}>{t('common.qr_label')}</Text>
                </TouchableOpacity>
            </Animated.View>

            {/* Logros */}
            {hasModule('achievements') && badges.length > 0 && (
                <Animated.View entering={FadeInRight.duration(500).delay(500)}>
                    <BadgeShowcase
                        badges={badges}
                        title={t('progress.achievements_row.title')}
                        actionText={t('progress.achievements_row.view_all')}
                        onActionPress={() => navigation.navigate('Achievements')}
                    />
                </Animated.View>
            )}

            {/* Anillo de progreso (alumnos con plan) */}
            {plan && (
                <Animated.View
                    entering={FadeInDown.duration(500).delay(600)}
                    style={[styles.ringCard, { backgroundColor: theme.colors.surface }]}
                >
                    <View style={styles.ringCardHeader}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>{t('progress.ring.title')}</Text>
                        <Text style={[styles.ringPeriod, { color: theme.colors.textSecondary }]}>{t('progress.ring.period')}</Text>
                    </View>
                    <View style={styles.ringRow}>
                        <CircularProgress percentage={ringPct} color={theme.colors.primary} trackColor={theme.colors.border}>
                            <Text style={[styles.ringPct, { color: theme.colors.textPrimary }]}>{Math.round(ringPct)}%</Text>
                        </CircularProgress>
                        <Text style={[styles.ringDesc, { color: theme.colors.textSecondary }]}>
                            {t('progress.ring.classes_completed', { used: plan.classes_used, total: plan.max_classes })}
                        </Text>
                    </View>
                </Animated.View>
            )}

            {/* Grid 2×2 de módulos */}
            <View style={styles.grid}>
                {visible.map((c, index) => (
                    <Animated.View key={c.key} entering={FadeInUp.duration(500).delay(700 + index * 100)} style={styles.gridCardWrapper}>
                        <TouchableOpacity
                            activeOpacity={0.85}
                            onPress={() => navigation.navigate(c.screen)}
                            style={[styles.gridCard, { backgroundColor: theme.colors.surface }]}
                        >
                            <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
                                <FontAwesome name={c.icon as any} size={22} color={theme.colors.primary} />
                            </View>
                            <Text style={[styles.cardLabel, { color: theme.colors.textPrimary }]}>{t(`progress.cards.${c.key}`)}</Text>
                        </TouchableOpacity>
                    </Animated.View>
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20 },
    title: { fontSize: 26, fontWeight: '700', marginBottom: 16 },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        borderRadius: 20,
        padding: 18,
        marginBottom: 14,
    },
    avatar: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
    avatarText: { fontSize: 22, fontWeight: '700' },
    profileInfo: { flex: 1, gap: 6 },
    profileName: { fontSize: 18, fontWeight: '700' },
    profileMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    levelPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    levelText: { fontSize: 12, fontWeight: '700' },
    pointsText: { fontSize: 13, fontWeight: '500' },
    streakCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,
    },
    streakIconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    streakInfo: { flex: 1 },
    streakTitle: { fontSize: 13, fontWeight: '600' },
    streakDays: { fontSize: 20, fontWeight: '800', marginTop: 2 },
    streakSubtitle: { fontSize: 12, marginTop: 2 },
    sectionHeader: { marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700' },
    weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    weekDay: { alignItems: 'center', gap: 6 },
    weekDayCircle: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
    weekDayLabel: { fontSize: 11, fontWeight: '700' },
    weekDot: { width: 5, height: 5, borderRadius: 3 },
    nextClassCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,
        gap: 12,
    },
    nextClassInfo: { flex: 1 },
    nextClassLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
    nextClassTitle: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
    nextClassSub: { fontSize: 13 },
    qrButton: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
    qrButtonText: { color: '#fff', fontSize: 13, fontWeight: '700' },
    ringCard: { borderRadius: 20, padding: 18, marginBottom: 20 },
    ringCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    ringPeriod: { fontSize: 13, fontWeight: '600' },
    ringRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
    ringPct: { fontSize: 20, fontWeight: '800' },
    ringDesc: { flex: 1, fontSize: 14, lineHeight: 20 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    gridCardWrapper: { width: '47.5%', flexGrow: 1 },
    gridCard: {
        borderRadius: 18,
        padding: 18,
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    iconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    cardLabel: { fontSize: 15, fontWeight: '700' },
});
