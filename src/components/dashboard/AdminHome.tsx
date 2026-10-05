import React from 'react';
import { View } from 'react-native';
import { RevenueCard } from './RevenueCard';
import { StatsSection } from '../common/StatsSection';
import { ShortcutsSection } from './ShortcutsSection';
import { AttentionSection } from './AttentionSection';
import { DashboardStat } from '../../types';

interface AdminHomeProps {
    kpis: DashboardStat[];
    revenue: { amount: string; trend?: string; isPositive: boolean } | null;
    usersAtRisk: any[];
    onAttentionLayout?: (y: number) => void;
}

/**
 * Home del admin: "¿cómo está funcionando mi academia hoy?".
 * Mantiene el contenido que ya existía (ingresos, KPIs, atajos, alumnos en
 * riesgo) para no romper el dashboard actual; el cambio está en el orden y en
 * que ahora convive con las otras Homes por rol.
 */
export const AdminHome: React.FC<AdminHomeProps> = ({
    kpis,
    revenue,
    usersAtRisk,
    onAttentionLayout,
}) => (
    <>
        {revenue && <RevenueCard {...revenue} />}
        <StatsSection stats={kpis} />
        <ShortcutsSection />
        <View onLayout={(event) => onAttentionLayout?.(event.nativeEvent.layout.y)}>
            <AttentionSection users={usersAtRisk} />
        </View>
    </>
);
