/**
 * Fuente única de roles, tabs y permisos de pantalla.
 * Toda ramificación por rol (navegación, acciones, secciones) sale de aquí:
 * no comparar `user.role` con strings sueltos en las pantallas.
 */

export const ROLES = ['student', 'teacher', 'receptionist', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const isRole = (value?: string | null): value is Role =>
    ROLES.includes(value as Role);

/** Clave de tab = pantalla que renderiza el TabNavigator. */
export type TabKey =
    | 'home'
    | 'agenda'
    | 'classes'
    | 'progreso'
    | 'students'   // pendiente: pantalla Alumnos/Estudiantes
    | 'academy'    // pendiente: pantalla Academia
    | 'more'       // pendiente: pantalla Más
    | 'profile';

export interface TabDef {
    key: TabKey;
    /** Clave i18n del título. */
    titleKey: string;
    icon: string;
    /** false = definida por la regla de navegación, sin pantalla todavía. */
    available: boolean;
}

const TAB: Record<TabKey, TabDef> = {
    home: { key: 'home', titleKey: 'dashboard.tabs.home', icon: 'home', available: true },
    agenda: { key: 'agenda', titleKey: 'dashboard.tabs.agenda', icon: 'calendar', available: true },
    classes: { key: 'classes', titleKey: 'dashboard.tabs.classes', icon: 'calendar-check-o', available: true },
    progreso: { key: 'progreso', titleKey: 'dashboard.tabs.progress', icon: 'star', available: true },
    students: { key: 'students', titleKey: 'dashboard.tabs.students', icon: 'users', available: false },
    academy: { key: 'academy', titleKey: 'dashboard.tabs.academy', icon: 'building', available: false },
    more: { key: 'more', titleKey: 'dashboard.tabs.more', icon: 'ellipsis-h', available: false },
    profile: { key: 'profile', titleKey: 'dashboard.tabs.profile', icon: 'user', available: true },
};

/**
 * Menú inferior por rol. El QR es el botón central (ver `QR_ACTION_BY_ROLE`) y
 * ocupa el hueco entre las dos primeras tabs y las dos últimas: siempre 2 + 2.
 */
export const TABS_BY_ROLE: Record<Role, TabDef[]> = {
    student: [TAB.home, TAB.agenda, TAB.progreso, TAB.profile],
    teacher: [TAB.home, TAB.classes, TAB.students, TAB.profile],
    receptionist: [TAB.home, TAB.agenda, TAB.students, TAB.more],
    admin: [TAB.home, TAB.agenda, TAB.academy, TAB.profile],
};

/** Destino del botón central de QR. Misma posición y jerarquía en todos los roles. */
export const QR_ACTION_BY_ROLE: Record<Role, 'MyQr' | 'QrScan'> = {
    student: 'MyQr',    // muestra su QR para que lo escaneen
    teacher: 'QrScan',  // valida asistencia de su clase
    receptionist: 'QrScan',
    admin: 'QrScan',
};

/** Tab inicial del rol: destino del redirect cuando una ruta no está autorizada. */
export const HOME_TAB_BY_ROLE: Record<Role, TabKey> = {
    student: 'home',
    teacher: 'home',
    receptionist: 'home',
    admin: 'home',
};

/**
 * Roles autorizados por pantalla del stack. Una pantalla ausente es pública
 * para cualquier rol autenticado (perfil, notificaciones, ajustes…).
 */
export const SCREEN_ROLES: Partial<Record<string, readonly Role[]>> = {
    MyQr: ['student'],
    QrScan: ['teacher', 'receptionist', 'admin'],
    GlobalSearch: ['teacher', 'receptionist', 'admin'],
    ResumeStudent: ['teacher', 'receptionist', 'admin'],
    ResumenTeacher: ['receptionist', 'admin'],
    ResumeClass: ['student', 'teacher', 'receptionist', 'admin'],
    Achievements: ['student'],
    Challenges: ['student'],
    Connections: ['student'],
    Rewards: ['student'],
};

export const canAccessScreen = (role: string | undefined, screen: string): boolean => {
    if (!isRole(role)) return false;
    const allowed = SCREEN_ROLES[screen];
    return !allowed || allowed.includes(role);
};

/** Tabs a renderizar: las del rol que ya tienen pantalla. */
export const visibleTabs = (role: string | undefined): TabDef[] =>
    (isRole(role) ? TABS_BY_ROLE[role] : TABS_BY_ROLE.student).filter((tab) => tab.available);

export const qrTarget = (role: string | undefined): 'MyQr' | 'QrScan' =>
    isRole(role) ? QR_ACTION_BY_ROLE[role] : 'MyQr';

export const homeTab = (role: string | undefined): TabKey =>
    isRole(role) ? HOME_TAB_BY_ROLE[role] : 'home';
