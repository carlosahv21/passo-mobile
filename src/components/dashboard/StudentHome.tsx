import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { useStudentProgress } from '../../hooks/useStudentProgress';
import { StudentProgressCard } from './StudentProgressCard';
import { PlanInfoCard } from '../student/PlanInfoCard';
import { NoPlanCard } from '../student/NoPlanCard';

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const formatCurrency = (amount?: string | number) => {
    if (amount === undefined) return '$0.00';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `$${num.toFixed(2)}`;
};

/**
 * Home del alumno: "¿qué tengo hoy y cómo va mi recorrido?".
 * Orden deliberado — próxima clase (la pinta DashboardScreen), progreso y, por
 * último, el plan: es información de soporte, no el protagonista.
 */
export const StudentHome: React.FC = () => {
    const { user } = useAuth();
    const navigation = useNavigation<any>();
    const { stats, nextAchievement } = useStudentProgress(true);

    return (
        <>
            <StudentProgressCard
                stats={stats}
                nextAchievement={nextAchievement}
                onPressAchievement={() => navigation.navigate('Achievements')}
            />

            {!user?.plan ? (
                <NoPlanCard />
            ) : (
                <PlanInfoCard
                    planName={user.plan.name}
                    description={user.plan.description}
                    price={formatCurrency(user.plan.price)}
                    status={user.plan.status.toUpperCase() as any}
                    usedClasses={user.plan.classes_used}
                    totalClasses={user.plan.max_classes}
                    startDate={formatDate(user.plan.start_date)}
                    endDate={formatDate(user.plan.end_date)}
                />
            )}
        </>
    );
};
