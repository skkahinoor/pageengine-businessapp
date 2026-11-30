import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { FONT } from '../../../theme';
import { S, type IconName } from '../../../ui';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'websites', title: 'Websites', icon: 'globe' },
  { name: 'manage', title: 'Manage', icon: 'package' },
  { name: 'enquiries', title: 'Enquiries', icon: 'inbox' },
  { name: 'more', title: 'More', icon: 'grid' },
];

export default function BusinessTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: S.green,
        tabBarInactiveTintColor: '#6B7290',
        tabBarLabelStyle: { fontFamily: FONT.bold, fontSize: 11 },
        tabBarHideOnKeyboard: true,
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarIcon: ({ color }) => <Feather name={tab.icon} size={22} color={color as string} /> }}
        />
      ))}
    </Tabs>
  );
}
