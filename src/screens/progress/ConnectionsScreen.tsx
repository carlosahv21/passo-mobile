import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { connectionsService, Connection, SearchUser } from '../../services/connections.service';
import { BackHeader } from '../../components/common/BackHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { showErrorToast, showSuccessToast } from '../../utils/feedback';

type Tab = 'accepted' | 'pending' | 'search';

const Avatar = ({ uri, name }: { uri: string | null; name: string }) => {
    const { theme } = useTheme();
    if (uri) return <Image source={{ uri }} style={styles.avatar} />;
    const initials = name.split(' ').slice(0, 2).map((p) => p[0] ?? '').join('').toUpperCase();
    return (
        <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: theme.colors.primarySoft }]}>
            <Text style={[styles.initials, { color: theme.colors.primary }]}>{initials}</Text>
        </View>
    );
};

export const ConnectionsScreen = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    const [tab, setTab] = useState<Tab>('accepted');
    const [accepted, setAccepted] = useState<Connection[]>([]);
    const [pending, setPending] = useState<Connection[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchUser[]>([]);
    const [busy, setBusy] = useState<number | string | null>(null);

    const load = useCallback(async () => {
        const [a, p] = await Promise.all([
            connectionsService.getConnections('accepted'),
            connectionsService.getConnections('pending'),
        ]);
        setAccepted(a);
        setPending(p);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    // Búsqueda con debounce
    useEffect(() => {
        if (tab !== 'search') return;
        const timer = setTimeout(async () => {
            if (query.trim().length <= 2) { setResults([]); return; }
            setResults(await connectionsService.search(query));
        }, 400);
        return () => clearTimeout(timer);
    }, [query, tab]);

    const act = async (fn: () => Promise<void>, id: number | string) => {
        setBusy(id);
        try { await fn(); await load(); }
        catch (e: any) { showErrorToast(e?.message || t('common.error_loading')); }
        finally { setBusy(null); }
    };

    const sendRequest = async (u: SearchUser) => {
        setBusy(u.id);
        try {
            await connectionsService.request(u.id);
            showSuccessToast(t('connections.request_sent'));
            setResults((r) => r.filter((x) => x.id !== u.id));
        } catch (e: any) {
            showErrorToast(e?.message || t('common.error_loading'));
        } finally { setBusy(null); }
    };

    if (loading) return <LoadingState />;

    const tabs: Tab[] = ['accepted', 'pending', 'search'];

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <BackHeader title={t('connections.title')} />

            {/* Segmento */}
            <View style={styles.segment}>
                {tabs.map((key) => {
                    const active = tab === key;
                    return (
                        <TouchableOpacity
                            key={key}
                            onPress={() => setTab(key)}
                            activeOpacity={0.7}
                            style={[styles.segmentBtn, { backgroundColor: active ? theme.colors.primary : theme.colors.primarySoft }]}
                        >
                            <Text style={[styles.segmentText, { color: active ? '#fff' : theme.colors.primary }]}>
                                {t(`connections.tabs.${key}`)}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {tab === 'search' && (
                <SearchBar value={query} onChangeText={setQuery} placeholder={t('connections.search_placeholder')} />
            )}

            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {tab === 'accepted' && (
                    accepted.length === 0 ? <EmptyState icon="users" title={t('connections.no_accepted')} />
                    : accepted.map((c) => (
                        <View key={c.id} style={[styles.row, { backgroundColor: theme.colors.surface }]}>
                            <Avatar uri={c.other_avatar} name={`${c.other_first_name} ${c.other_last_name}`} />
                            <View style={styles.info}>
                                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{c.other_first_name} {c.other_last_name}</Text>
                                <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>{t('connections.shared', { classes: c.shared_classes })}</Text>
                            </View>
                            <TouchableOpacity onPress={() => act(() => connectionsService.remove(c.id), c.id)} disabled={busy === c.id} style={styles.iconBtn}>
                                <FontAwesome name="trash-o" size={16} color={theme.colors.error} />
                            </TouchableOpacity>
                        </View>
                    ))
                )}

                {tab === 'pending' && (
                    pending.length === 0 ? <EmptyState icon="clock-o" title={t('connections.no_pending')} />
                    : pending.map((c) => (
                        <View key={c.id} style={[styles.row, { backgroundColor: theme.colors.surface }]}>
                            <Avatar uri={c.other_avatar} name={`${c.other_first_name} ${c.other_last_name}`} />
                            <View style={styles.info}>
                                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{c.other_first_name} {c.other_last_name}</Text>
                                <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>{c.is_incoming ? t('connections.incoming') : t('connections.outgoing')}</Text>
                            </View>
                            {c.is_incoming ? (
                                <View style={styles.pendingActions}>
                                    <TouchableOpacity onPress={() => act(() => connectionsService.accept(c.id), c.id)} disabled={busy === c.id} style={[styles.iconBtn, { backgroundColor: theme.colors.success + '20' }]}>
                                        <FontAwesome name="check" size={14} color={theme.colors.success} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => act(() => connectionsService.reject(c.id), c.id)} disabled={busy === c.id} style={[styles.iconBtn, { backgroundColor: theme.colors.error + '20' }]}>
                                        <FontAwesome name="times" size={14} color={theme.colors.error} />
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={() => act(() => connectionsService.remove(c.id), c.id)} disabled={busy === c.id} style={styles.iconBtn}>
                                    <FontAwesome name="times" size={16} color={theme.colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                )}

                {tab === 'search' && (
                    query.length <= 2 ? <EmptyState icon="search" title={t('connections.search_hint')} />
                    : results.length === 0 ? <EmptyState icon="search" title={t('common.no_results')} />
                    : results.map((u) => (
                        <View key={u.id} style={[styles.row, { backgroundColor: theme.colors.surface }]}>
                            <Avatar uri={u.avatar} name={`${u.first_name} ${u.last_name}`} />
                            <View style={styles.info}>
                                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{u.first_name} {u.last_name}</Text>
                            </View>
                            <Button title={t('connections.add')} type="primary" size="sm" loading={busy === u.id} onPress={() => sendRequest(u)} />
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    segment: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 6, marginBottom: 10 },
    segmentBtn: { flex: 1, paddingVertical: 9, borderRadius: 12, alignItems: 'center' },
    segmentText: { fontSize: 13, fontWeight: '700' },
    content: { paddingHorizontal: 20, paddingTop: 8 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, marginBottom: 10 },
    avatar: { width: 44, height: 44, borderRadius: 22 },
    avatarFallback: { justifyContent: 'center', alignItems: 'center' },
    initials: { fontSize: 15, fontWeight: '700' },
    info: { flex: 1 },
    name: { fontSize: 15, fontWeight: '600' },
    sub: { fontSize: 12, marginTop: 1 },
    iconBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    pendingActions: { flexDirection: 'row', gap: 8 },
});
