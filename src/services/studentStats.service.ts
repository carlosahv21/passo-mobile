import api from './api';

export interface StudentStats {
    user_id: string;
    total_classes_attended: number;
    current_streak_days: number;
    longest_streak_days: number;
    total_points: number;
    level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    last_activity_at: string | null;
}

export const studentStatsService = {
    /**
     * Estadísticas del alumno. El backend valida que un alumno solo pueda leer
     * las suyas (scope 'own'), así que el id se pasa pero no otorga acceso.
     *
     * Devuelve null si el módulo 'student_stats' está inactivo (403), si la
     * tabla aún no existe en ese entorno o si el alumno no tiene fila todavía.
     * Home debe ocultar el bloque en ese caso, nunca pintar ceros falsos.
     */
    async getMyStats(userId: string): Promise<StudentStats | null> {
        try {
            const response = await api.get(`/student-stats/student/${userId}`);
            return response.data?.data ?? null;
        } catch {
            return null;
        }
    },
};
