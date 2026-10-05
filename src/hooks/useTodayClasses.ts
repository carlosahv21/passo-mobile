import { useState, useEffect, useCallback } from 'react';
import { classService } from '../services/clases.service';
import { DanceClass } from '../types';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Clases de hoy. El scope lo resuelve el backend con el rol del token
 * (teacher → solo las que imparte, admin/recepción → todas), así que aquí no
 * se filtra nada por el cliente.
 */
export const useTodayClasses = (enabled: boolean) => {
    const [classes, setClasses] = useState<DanceClass[]>([]);
    const [loading, setLoading] = useState(enabled);

    const load = useCallback(async () => {
        if (!enabled) {
            setLoading(false);
            return;
        }

        try {
            const res = await classService.getTodayClasses(DAYS[new Date().getDay()]);
            setClasses(res?.data ?? []);
        } catch {
            setClasses([]);
        } finally {
            setLoading(false);
        }
    }, [enabled]);

    useEffect(() => {
        load();
    }, [load]);

    return { classes, loading, reload: load };
};
