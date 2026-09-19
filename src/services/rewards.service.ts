import api from './api';

export interface Reward {
    id: number;
    name: string;
    description: string;
    points_cost: number;
    stock: number | null; // null = ilimitado
    is_active: boolean;
}

export interface RewardCatalog {
    balance: number;
    rewards: Reward[];
}

export interface Redemption {
    id: number;
    reward_id: number;
    reward_name: string;
    points_spent: number;
    status: 'pending' | 'fulfilled' | 'canceled';
    redeemed_at: string | null;
    created_at: string;
}

export const rewardsService = {
    /** Catálogo + saldo del alumno. Devuelve saldo 0 y lista vacía si el módulo está inactivo. */
    async getCatalog(): Promise<RewardCatalog> {
        try {
            const response = await api.get('/rewards/catalog/me');
            return response.data?.data || { balance: 0, rewards: [] };
        } catch {
            return { balance: 0, rewards: [] };
        }
    },

    async getMyRedemptions(): Promise<Redemption[]> {
        try {
            const response = await api.get('/redemptions/me');
            return response.data?.data || [];
        } catch {
            return [];
        }
    },

    /** Canjea una recompensa. Propaga el error (backend valida saldo/stock atómicamente). */
    async redeem(rewardId: number): Promise<void> {
        try {
            await api.post('/redemptions/redeem', { rewardId });
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al canjear', statusCode: 0 };
        }
    },
};
