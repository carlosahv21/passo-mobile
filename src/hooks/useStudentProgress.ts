import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { studentStatsService, StudentStats } from '../services/studentStats.service';
import { achievementsService, AchievementCatalogItem } from '../services/achievements.service';

/**
 * Progreso del alumno para Home: stats + el logro más cercano a completarse.
 *
 * Cada bloque depende de un módulo que la academia puede desactivar, así que se
 * piden por separado y se exponen como null/undefined cuando no hay soporte
 * real. Home oculta el bloque en vez de mostrar ceros que parecerían datos.
 */
export const useStudentProgress = (enabled: boolean) => {
    const { user, hasModule } = useAuth();

    const statsEnabled = enabled && hasModule('student_stats');
    const achievementsEnabled = enabled && hasModule('achievements');

    const [stats, setStats] = useState<StudentStats | null>(null);
    const [catalog, setCatalog] = useState<AchievementCatalogItem[]>([]);
    const [loading, setLoading] = useState(enabled);

    const load = useCallback(async () => {
        if (!enabled || !user?.id) {
            setLoading(false);
            return;
        }

        const [statsRes, catalogRes] = await Promise.all([
            statsEnabled ? studentStatsService.getMyStats(user.id) : Promise.resolve(null),
            achievementsEnabled ? achievementsService.getMyCatalog() : Promise.resolve([]),
        ]);

        setStats(statsRes);
        setCatalog(catalogRes);
        setLoading(false);
    }, [enabled, user?.id, statsEnabled, achievementsEnabled]);

    useEffect(() => {
        load();
    }, [load]);

    // Logro más cercano: el pendiente con mayor % de avance. Solo cuentan los
    // que exponen progreso real (classes_count / attendance_streak); los
    // milestone sin progreso quedan fuera porque no hay barra que mostrar.
    const nextAchievement = useMemo(() => {
        const candidates = catalog
            .filter((a) => !a.earned && a.progress != null && a.target > 0 && a.progress < a.target)
            .sort((a, b) => (b.progress! / b.target) - (a.progress! / a.target));

        return candidates[0] ?? null;
    }, [catalog]);

    return { stats, nextAchievement, loading, reload: load };
};
