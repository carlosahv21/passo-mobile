import api from './api';

export interface MyChallenge {
    id: number;
    challenge_id: number;
    progress: number;
    status: 'active' | 'completed';
    challenge_name: string;
    challenge_description: string;
    challenge_type: 'individual' | 'group';
    goal_value: number;
    goal_metric: string;
}

export interface AvailableChallenge {
    id: number;
    title: string;
    description: string;
    type: 'individual' | 'group';
    goal_metric: string;
    goal_value: number;
    reward_points: number;
    end_date: string;
}

export const challengesService = {
    /** Retos en los que el alumno está inscrito. */
    async getMyChallenges(userId: string): Promise<MyChallenge[]> {
        try {
            const response = await api.get(`/user-challenges/user/${userId}`);
            return response.data?.data || [];
        } catch {
            return [];
        }
    },

    /** Catálogo de retos activos (para unirse). */
    async getAvailable(): Promise<AvailableChallenge[]> {
        try {
            const response = await api.get('/challenges', { params: { is_active: true, limit: 100 } });
            return response.data?.data || [];
        } catch {
            return [];
        }
    },

    async join(challengeId: number): Promise<void> {
        try {
            await api.post(`/user-challenges/join/${challengeId}`);
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al unirse', statusCode: 0 };
        }
    },

    async leave(challengeId: number): Promise<void> {
        try {
            await api.delete(`/user-challenges/leave/${challengeId}`);
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al abandonar', statusCode: 0 };
        }
    },
};
