import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTodayClasses } from '../../hooks/useTodayClasses';
import { ClassesSection } from './ClassesSection';
import { EmptyState } from '../common/EmptyState';

/**
 * Home del profesor: "¿qué tengo que enseñar hoy?".
 * Sin KPIs financieros — el rol no tiene responsabilidad administrativa.
 * El listado ya viene filtrado por el backend a las clases que imparte.
 */
export const TeacherHome: React.FC = () => {
    const navigation = useNavigation<any>();
    const { t } = useTranslation();
    const { classes, loading } = useTodayClasses(true);

    if (!loading && classes.length === 0) {
        return (
            <EmptyState
                icon="calendar-check-o"
                title={t('dashboard.teacher.no_classes_title')}
                description={t('dashboard.teacher.no_classes_description')}
            />
        );
    }

    return (
        // Sin `onViewAll`: el tab de clases se selecciona por estado interno del
        // TabNavigator, no es una ruta navegable, y no se inventa un destino.
        <ClassesSection
            classes={classes}
            loading={loading}
            onClassPress={(clase) => navigation.navigate('ResumeClass', { classData: clase })}
        />
    );
};
