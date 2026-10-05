import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

// Componentes UI & Layout
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { NextClassBanner } from '../../components/dashboard/NextClassBanner';
import { StudentHome } from '../../components/dashboard/StudentHome';
import { TeacherHome } from '../../components/dashboard/TeacherHome';
import { AdminHome } from '../../components/dashboard/AdminHome';
import { ReceptionistHome } from '../../components/dashboard/ReceptionistHome';

// Hooks
import { useDashboardData } from '../../hooks/useDashboardData';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Home role-aware. La estructura común (header + próxima clase) se comparte y
 * cada rol aporta solo su contenido, para no duplicar la pantalla entera.
 * La próxima clase ya viene resuelta por rol desde el backend.
 */
export const DashboardScreen = () => {
    const { user } = useAuth();
    const navigation = useNavigation<any>();

    const { kpis, revenue, usersAtRisk, nextClass, refreshing, onRefresh } = useDashboardData();

    const [, setAttentionSectionY] = useState(0);

    const role = user?.role;

    const renderRoleContent = () => {
        switch (role) {
            case 'student':
                return <StudentHome />;
            case 'teacher':
                return <TeacherHome />;
            case 'receptionist':
                return <ReceptionistHome />;
            case 'admin':
                return (
                    <AdminHome
                        kpis={kpis}
                        revenue={revenue}
                        usersAtRisk={usersAtRisk}
                        onAttentionLayout={setAttentionSectionY}
                    />
                );
            default:
                // Rol desconocido: header + próxima clase, sin inventar contenido.
                return null;
        }
    };

    return (
        <ScreenContainer refreshing={refreshing} onRefresh={onRefresh}>
            <DashboardHeader
                onSearchPress={() => navigation.navigate('GlobalSearch')}
                onNotificationsPress={() => navigation.navigate('Notifications')}
            />

            <NextClassBanner nextClass={nextClass} />

            {renderRoleContent()}
        </ScreenContainer>
    );
};
