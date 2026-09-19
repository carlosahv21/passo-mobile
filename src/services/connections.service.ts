import api from './api';

export interface Connection {
    id: number;
    status: 'pending' | 'accepted' | 'blocked';
    other_user_id: string;
    other_first_name: string;
    other_last_name: string;
    other_avatar: string | null;
    is_incoming: boolean; // true = puedo aceptar/rechazar; false = saliente, solo cancelar
    shared_classes: number;
    shared_challenges: number;
}

export interface SearchUser {
    id: string;
    first_name: string;
    last_name: string;
    avatar: string | null;
}

// Listas paginadas: el payload es { data: [...], pagination }, anidado en el envelope.
const unwrapList = (response: any): any[] => {
    const payload = response.data?.data;
    return Array.isArray(payload) ? payload : payload?.data || [];
};

export const connectionsService = {
    async getConnections(status: 'accepted' | 'pending'): Promise<Connection[]> {
        try {
            const response = await api.get('/user-connections', { params: { status } });
            return unwrapList(response);
        } catch {
            return [];
        }
    },

    async search(q: string): Promise<SearchUser[]> {
        try {
            const response = await api.get('/user-connections/search', { params: { q } });
            return unwrapList(response);
        } catch {
            return [];
        }
    },

    async request(receiverId: string): Promise<void> {
        try {
            await api.post('/user-connections/request', { receiver_id: receiverId });
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al enviar solicitud', statusCode: 0 };
        }
    },

    async accept(id: number): Promise<void> {
        try {
            await api.patch(`/user-connections/${id}/accept`);
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al aceptar', statusCode: 0 };
        }
    },

    async reject(id: number): Promise<void> {
        try {
            await api.patch(`/user-connections/${id}/reject`);
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al rechazar', statusCode: 0 };
        }
    },

    async remove(id: number): Promise<void> {
        try {
            await api.delete(`/user-connections/${id}`);
        } catch (error: any) {
            if (error.response?.data) throw error;
            throw { message: 'Error al eliminar', statusCode: 0 };
        }
    },
};
