import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../common/Card';
import { Title } from '../common/Title';

// Estado vacío del plan: un alumno sin plan asignado sí entra a la app (antes el
// login devolvía 403), así que el dashboard tiene que explicarle por qué no ve
// sus clases en vez de quedarse en blanco.
export const NoPlanCard: React.FC = () => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <Title title={t('plan.noPlanTitle')} />
            </View>

            <View style={styles.body}>
                <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
                    <FontAwesome name="id-card-o" size={26} color={theme.colors.primary} />
                </View>

                <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
                    {t('plan.noPlanMessage')}
                </Text>
            </View>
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
    body: {
        alignItems: 'center',
        paddingBottom: 8,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    message: {
        fontSize: 15,
        lineHeight: 22,
        textAlign: 'center',
        paddingHorizontal: 12,
    },
});
