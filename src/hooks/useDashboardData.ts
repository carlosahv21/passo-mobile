import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { dashboardService } from '../services/dashboard.service';
import { userService } from '../services/user.service';
import { classService, NextClassData } from '../services/clases.service';
import { DashboardStat, UserPlan } from '../types';

export const useDashboardData = () => {
    const { theme } = useTheme();
    const { user } = useAuth();
    const { t } = useTranslation();

    const [rawKpis, setRawKpis] = useState<any>(null);
    const [usersRisk, setUsersRisk] = useState<any>(null);
    const [nextClass, setNextClass] = useState<NextClassData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const isStudent = user?.role === 'student';
    // Los KPIs de academia (ingresos, pagos pendientes, alumnos en riesgo) son
    // del admin: profesor y recepción no los muestran, así que no se piden.
    const needsKpis = user?.role === 'admin';


    const loadDashboardData = useCallback(async () => {
        try {
            if (!needsKpis) {
                const [nextClassRes] = await Promise.all([
                    classService.getNextClass()
                ]);
                setNextClass(nextClassRes.data);
            } else {
                const [kpiRes, usersRiskRes, nextClassRes] = await Promise.all([
                    dashboardService.getKpis(),
                    dashboardService.getUsersRisk(),
                    classService.getNextClass()
                ]);

                setRawKpis(kpiRes.data);
                setUsersRisk(usersRiskRes.data);
                setNextClass(nextClassRes.data);
            }
        } catch (error) {
            console.error("Error en Dashboard Data Hook:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [needsKpis]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadDashboardData();
    }, [loadDashboardData]);

    // deltas.* es % vs período anterior (null sin datos previos)
    const trend = (delta: number | null | undefined, suffix = '%') =>
        delta == null ? undefined : `${delta > 0 ? '+' : ''}${delta}${suffix}`;

    const kpis = useMemo((): DashboardStat[] => {
        if (!rawKpis) return [];

        return [
            {
                id: 1,
                label: t('dashboard.stats.students'),
                value: rawKpis.activeStudents,
                icon: 'users',
                color: theme.colors.primary,
                trend: trend(rawKpis.deltas?.activeStudents),
                isPositive: (rawKpis.deltas?.activeStudents ?? 0) >= 0,
                sub: t('dashboard.stats.vs_prev'),
            },
            {
                id: 2,
                label: t('dashboard.stats.today_classes'),
                value: `${rawKpis.todayClasses}`,
                icon: 'calendar',
                color: theme.colors.gold,
                sub: t('dashboard.stats.in_progress', { count: rawKpis.classesInProgress ?? 0 }),
            },
            {
                id: 3,
                label: t('dashboard.stats.attendance'),
                value: `${rawKpis.attendanceRate}%`,
                icon: 'check-circle',
                color: theme.colors.primaryLight,
                trend: trend(rawKpis.deltas?.attendanceRate, ' pts'),
                isPositive: (rawKpis.deltas?.attendanceRate ?? 0) >= 0,
                sub: t('dashboard.stats.vs_prev'),
            },
            {
                id: 4,
                label: t('dashboard.stats.pending_payments'),
                value: `${rawKpis.pendingPayments}`,
                icon: 'file-text-o',
                color: theme.colors.error,
                trend: trend(rawKpis.deltas?.pendingPayments),
                // menos pagos pendientes es una mejora, por eso la comparación va invertida
                isPositive: (rawKpis.deltas?.pendingPayments ?? 0) <= 0,
                sub: t('dashboard.stats.vs_prev'),
            },
        ];
    }, [rawKpis, t, theme.colors]);

    const revenue = useMemo(() => {
        if (!rawKpis) return null;
        return {
            amount: `$${rawKpis.monthlyRevenue}`,
            trend: trend(rawKpis.deltas?.monthlyRevenue),
            isPositive: (rawKpis.deltas?.monthlyRevenue ?? 0) >= 0,
        };
    }, [rawKpis]);

    const usersAtRisk = useMemo(() => {
        if (!usersRisk) return [];
        return usersRisk;
    }, [usersRisk]);

    return {
        kpis,
        revenue,
        usersAtRisk,
        nextClass,
        loading,
        refreshing,
        onRefresh,
        isStudent
    };
};
