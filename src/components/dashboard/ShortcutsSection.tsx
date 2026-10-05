import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { SectionHeader } from '../common/SectionHeader';
import { canAccessScreen } from '../../config/roles';

export const ShortcutsSection = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigation = useNavigation<any>();

    const canScan = canAccessScreen(user?.role, 'QrScan');

    const comingSoon = (title: string) => Alert.alert(title, t('common.coming_soon'));

    const shortcuts = [
        {
            key: 'attendance',
            icon: 'qrcode',
            label: t('dashboard.shortcuts.attendance'),
            onPress: () => (canScan ? navigation.navigate('QrScan') : comingSoon(t('dashboard.shortcuts.attendance'))),
        },
        {
            key: 'payment',
            icon: 'credit-card',
            label: t('dashboard.shortcuts.payment'),
            onPress: () => comingSoon(t('dashboard.shortcuts.payment')),
        },
        {
            key: 'students',
            icon: 'users',
            label: t('dashboard.shortcuts.students'),
            onPress: () => comingSoon(t('dashboard.shortcuts.students')),
        },
        {
            key: 'reports',
            icon: 'bar-chart',
            label: t('dashboard.shortcuts.reports'),
            onPress: () => comingSoon(t('dashboard.shortcuts.reports')),
        },
    ];

    return (
        <View style={styles.container}>
            <SectionHeader title={t('dashboard.shortcuts.title')} />
            <View style={styles.row}>
                {shortcuts.map((s, index) => (
                    <Animated.View key={s.key} style={styles.item} entering={FadeInUp.duration(500).delay(900 + index * 100)}>
                        <TouchableOpacity style={styles.itemContent} onPress={s.onPress} activeOpacity={0.8}>
                            <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
                                <FontAwesome name={s.icon as any} size={20} color={theme.colors.primary} />
                            </View>
                            <Text style={[styles.label, { color: theme.colors.textPrimary }]} numberOfLines={2}>
                                {s.label}
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginTop: 14 },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    item: {
        width: '23%',
    },
    itemContent: {
        alignItems: 'center',
        gap: 8,
    },
    iconBox: {
        width: 52,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },
});
