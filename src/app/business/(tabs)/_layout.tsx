import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '../../../business/TabBar';

const TABS = ['index', 'websites', 'manage', 'enquiries'];

export default function BusinessTabs() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: 'shift' }}>
      {TABS.map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
