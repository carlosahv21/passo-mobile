import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationProp } from '@react-navigation/native';

// Pantallas
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ClassesScreen } from '../screens/class/ClassesScreen';
import { AgendaScreen } from '../screens/class/AgendaScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { AttendanceScreen } from '../screens/attendance/AttendanceScreen';
import { GlobalSearchScreen } from '../screens/search/GlobalSearchScreen';
import { ResumeStudent } from '../screens/student/ResumeStudent';
import { ResumenTeacher } from '../screens/teacher/ResumenTeacher';
import { ResumeClass } from '../screens/class/ResumeClass';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { ChangePasswordScreen } from '../screens/profile/ChangePasswordScreen';
import { HelpCenterScreen } from '../screens/profile/HelpCenterScreen';
import { TermsScreen } from '../screens/profile/TermsScreen';
import { MyQrScreen } from '../screens/attendance/MyQrScreen';
import { QrScanScreen } from '../screens/attendance/QrScanScreen';
import { ProgressHubScreen } from '../screens/progress/ProgressHubScreen';
import { AchievementsScreen } from '../screens/progress/AchievementsScreen';
import { ChallengesScreen } from '../screens/progress/ChallengesScreen';
import { ConnectionsScreen } from '../screens/progress/ConnectionsScreen';
import { RewardsScreen } from '../screens/progress/RewardsScreen';
import { DanceClass } from '../types';

const Stack = createNativeStackNavigator();

export const MainNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="GlobalSearch" component={GlobalSearchScreen} />
      <Stack.Screen name="ResumeStudent" component={ResumeStudent} />
      <Stack.Screen name="ResumenTeacher" component={ResumenTeacher} />
      <Stack.Screen name="ResumeClass" component={ResumeClass} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen name="MyQr" component={MyQrScreen} />
      <Stack.Screen name="QrScan" component={QrScanScreen} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} />
      <Stack.Screen name="Challenges" component={ChallengesScreen} />
      <Stack.Screen name="Connections" component={ConnectionsScreen} />
      <Stack.Screen name="Rewards" component={RewardsScreen} />
    </Stack.Navigator>
  );
};

const TabNavigator = ({ navigation }: { navigation: NavigationProp<any> }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedClass, setSelectedClass] = useState<DanceClass | null>(null);

  const isStaff = user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'receptionist';
  // Escaneo de QR: solo recepción/admin (no teacher ni student)
  const canScan = user?.role === 'admin' || user?.role === 'receptionist';
  const isStudent = user?.role === 'student';

  // El FAB central se adapta al rol
  const fab = canScan
    ? { icon: 'qrcode', action: () => navigation.navigate('QrScan') }
    : isStudent
      ? { icon: 'qrcode', action: () => navigation.navigate('MyQr') }
      : { icon: 'search', action: () => navigation.navigate('GlobalSearch') };

  // Mitades del tab bar (izq/der del FAB central). Se mantienen simétricas (2 y 2).
  // Alumno: se añade "Progreso" (hub de logros/retos/etc); la agenda sigue como tab.
  const leftTabs = [
    { key: 'home', title: t('dashboard.tabs.home'), icon: 'home' },
    { key: 'agenda', title: t('dashboard.tabs.agenda'), icon: 'calendar' },
  ];
  const rightTabs = [
    ...(isStaff ? [{ key: 'classes', title: t('dashboard.tabs.attendance'), icon: 'calendar-check-o' }] : []),
    ...(isStudent ? [{ key: 'progreso', title: t('dashboard.tabs.progress'), icon: 'star' }] : []),
    { key: 'profile', title: t('dashboard.tabs.profile'), icon: 'user' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <DashboardScreen />;
      case 'agenda':
        return (
          <AgendaScreen
            onSelectClass={(clase) => navigation.navigate('ResumeClass', { classData: clase })}
          />
        );
      case 'classes':
        return selectedClass ? (
          <AttendanceScreen
            classData={selectedClass}
            onBack={() => setSelectedClass(null)}
          />
        ) : (
          <ClassesScreen onSelectClass={(clase) => setSelectedClass(clase)} />
        );
      case 'progreso': return <ProgressHubScreen />;
      case 'profile': return <ProfileScreen />;
      default: return <DashboardScreen />;
    }
  };

  const renderTab = (tab: { key: string; title: string; icon: string }) => {
    const isActive = activeTab === tab.key;
    const color = isActive ? theme.colors.primary : theme.colors.textSecondary;
    return (
      <TouchableOpacity
        key={tab.key}
        onPress={() => setActiveTab(tab.key)}
        style={styles.tabItem}
        activeOpacity={0.8}
      >
        <FontAwesome name={tab.icon as any} size={22} color={color} />
        <Text style={[styles.tabTitle, { color }]}>{tab.title}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={{ flex: 1 }}>
        {renderContent()}
      </View>

      {/* TabBar Fijo Estilo Dashboard */}
      <View style={[
        styles.tabBar,
        {
          backgroundColor: theme.colors.surface,
          paddingBottom: Math.max(insets.bottom, 15),
          height: 60 + Math.max(insets.bottom, 15),
          borderTopColor: theme.colors.border,
        }
      ]}>
        {leftTabs.map(renderTab)}

        <View style={styles.fabSlot}>
          <TouchableOpacity
            onPress={fab.action}
            activeOpacity={0.85}
            style={[styles.fab, { backgroundColor: theme.colors.primary, shadowColor: theme.colors.primary }]}
          >
            <FontAwesome name={fab.icon as any} size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {rightTabs.map(renderTab)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  fabSlot: {
    flex: 1,
    alignItems: 'center',
  },
  tabTitle: {
    fontSize: 12, // Texto pequeño como en el diseño
    fontWeight: '600', // Texto en extra negrita
    marginTop: 2,
    letterSpacing: 0.5,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -26, // Sobresale del tab bar como en el diseño
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
});