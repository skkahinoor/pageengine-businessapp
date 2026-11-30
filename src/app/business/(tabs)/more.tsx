import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useAuth } from '../../../auth';
import { openSite } from '../../../business/data';
import { Menu } from '../../../business/parts';
import { Body, Btn, Screen } from '../../../ui';

export default function More() {
  const { user, signOut } = useAuth();

  const logout = () =>
    Alert.alert('Log out?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen title="More" subtitle={user?.email}>
      <Menu
        items={[
          { icon: 'bar-chart-2', title: 'Analytics', hint: 'Views, devices and sources', onPress: () => router.push('/business/analytics') },
          { icon: 'credit-card', title: 'Billing & Plan', hint: 'Your plan and payments', onPress: () => router.push('/business/billing') },
          { icon: 'database', title: 'Credits Wallet', hint: 'Balance and history', onPress: () => router.push('/business/credits') },
          { icon: 'user', title: 'My Profile', hint: 'Business details and password', onPress: () => router.push('/business/profile') },
        ]}
      />
      <Body small bold>
        On the website
      </Body>
      <Menu
        items={[
          { icon: 'plus-circle', title: 'Create website', hint: 'Template and AI draft', onPress: () => openSite('/pages/create') },
          { icon: 'layout', title: 'Templates', hint: 'See all designs', onPress: () => openSite('/templates') },
          { icon: 'at-sign', title: 'Custom Domain', hint: 'Use your own address', onPress: () => openSite('/domains') },
          { icon: 'tool', title: 'Hire Us', hint: 'Custom website or software', onPress: () => openSite('/hire-us') },
          { icon: 'help-circle', title: 'Help and support', hint: 'Contact PageEngine', onPress: () => openSite('/contact') },
        ]}
      />
      <Btn title="Log out" icon="log-out" kind="danger" onPress={logout} />
    </Screen>
  );
}
