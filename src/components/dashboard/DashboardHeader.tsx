import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring
} from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { Button } from '../common/Button';

interface DashboardHeaderProps {
    onSearchPress?: () => void;
    onNotificationsPress?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
    onSearchPress,
    onNotificationsPress
}) => {
    const { theme } = useTheme();
    const { user } = useAuth();
    const { unreadCount } = useNotifications();
    const { t } = useTranslation();

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(-20);

    useEffect(() => {
        opacity.value = withSpring(1);
        translateY.value = withSpring(0);
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    const firstName = user?.name?.split(' ')[0] || 'User';

    // El subtítulo responde a la pregunta que cada rol trae a Home. El copy
    // genérico anterior ("tu próxima clase te espera") solo servía al alumno.
    const SUBTITLE_BY_ROLE: Record<string, string> = {
        student: 'dashboard.subtitle_student',
        teacher: 'dashboard.subtitle_teacher',
        admin: 'dashboard.subtitle_admin',
        receptionist: 'dashboard.subtitle_receptionist',
    };
    const roleSubtitle = t(SUBTITLE_BY_ROLE[user?.role ?? ''] ?? 'dashboard.subtitle_student');

    return (
        <Animated.View style={[styles.headerContainer, animatedStyle]}>
            <View style={styles.leftSection}>
                <Text style={[styles.greetingText, { color: theme.colors.textPrimary }]}>
                    {t('dashboard.greeting', { name: firstName })}{' '}
                    <Ionicons name="hand-left" size={22} color={theme.colors.primary} />
                </Text>
                <Text style={[styles.subtitleText, { color: theme.colors.textSecondary }]}>
                    {roleSubtitle}
                </Text>
            </View>

            <View style={styles.actionsContainer}>
                {user?.role === 'admin' && (
                    <Button
                        onPress={() => onSearchPress?.()}
                        type="default"
                        variant="filled"
                        size="sm"
                        icon="search"
                    />
                )}

                <Button
                    onPress={() => onNotificationsPress?.()}
                    type="default"
                    variant="filled"
                    size="sm"
                    icon="bell"
                    badge={unreadCount > 0}
                />
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 20,
    },
    leftSection: {
        flex: 1,
        paddingRight: 12,
    },
    greetingText: {
        fontSize: 26,
        fontWeight: '700',
        marginBottom: 6,
    },
    subtitleText: {
        fontSize: 14,
        marginBottom: 4,
    },
    accentText: {
        fontSize: 14,
        fontWeight: '600',
    },
    actionsContainer: {
        flexDirection: 'row',
        gap: 10,
    },
});
