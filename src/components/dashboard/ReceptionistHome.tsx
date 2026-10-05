import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useTodayClasses } from '../../hooks/useTodayClasses';
import { Card } from '../common/Card';
import { Title } from '../common/Title';
import { ClassesSection } from './ClassesSection';

interface QuickAction {
    key: string;
    icon: keyof typeof FontAwesome.glyphMap;
    label: string;
    onPress: () => void;
}

/**
 * Home de recepción: "¿qué necesito resolver ahora?".
 * Centro operativo — solo se muestran acciones que tienen a la vez permiso real
 * y una pantalla a la que navegar. Registrar pagos queda fuera: el rol tiene el
 * permiso, pero la app todavía no tiene pantalla de cobro.
 */
export const ReceptionistHome: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { can } = useAuth();
    const navigation = useNavigation<any>();
    const { classes, loading } = useTodayClasses(true);

    const actions: QuickAction[] = [
        can('attendances', 'create') && {
            key: 'scan',
            icon: 'qrcode',
            label: t('dashboard.reception.scan'),
            onPress: () => navigation.navigate('QrScan'),
        },
        can('students', 'view') && {
            key: 'search',
            icon: 'search',
            label: t('dashboard.reception.search_student'),
            onPress: () => navigation.navigate('GlobalSearch'),
        },
    ].filter(Boolean) as QuickAction[];

    return (
        <>
            {actions.length > 0 && (
                <Card style={styles.card}>
                    <View style={styles.header}>
                        <Title title={t('dashboard.reception.quick_actions')} />
                    </View>

                    <View style={styles.actions}>
                        {actions.map((action) => (
                            <TouchableOpacity
                                key={action.key}
                                style={styles.action}
                                onPress={action.onPress}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
                                    <FontAwesome name={action.icon} size={20} color={theme.colors.primary} />
                                </View>
                                <Text
                                    style={[styles.actionLabel, { color: theme.colors.textSecondary }]}
                                    numberOfLines={2}
                                >
                                    {action.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Card>
            )}

            <ClassesSection
                classes={classes}
                loading={loading}
                onClassPress={(clase) => navigation.navigate('ResumeClass', { classData: clase })}
            />
        </>
    );
};

const styles = StyleSheet.create({
    card: {
        marginTop: 14,
    },
    header: {
        marginBottom: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: 28,
    },
    action: {
        alignItems: 'center',
        width: 80,
    },
    iconCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    actionLabel: {
        fontSize: 12,
        textAlign: 'center',
    },
});
