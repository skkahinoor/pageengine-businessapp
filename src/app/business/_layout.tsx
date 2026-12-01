import { Stack } from 'expo-router';
import { View } from 'react-native';

import { Drawer, openDrawer } from '../../business/Drawer';
import { useRememberedWebsite } from '../../business/websites';
import { MenuContext } from '../../ui';

export default function BusinessLayout() {
  useRememberedWebsite();

  return (
    <MenuContext.Provider value={openDrawer}>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
        <Drawer />
      </View>
    </MenuContext.Provider>
  );
}
