import { useState } from 'react';
import { Alert } from 'react-native';

import { api } from '../../api';
import { useAuth } from '../../auth';
import { useAction } from '../../business/parts';
import { Body, Btn, Card, Gate, Input, Screen } from '../../ui';
import { useLoad } from '../../useLoad';

const FIELDS = [
  ['name', 'Your name', 255],
  ['phone', 'Phone', 30],
  ['business_name', 'Business name', 255],
  ['business_description', 'About your business', 1000],
  ['address', 'Address', 255],
  ['city', 'City', 100],
  ['state', 'State', 100],
  ['country', 'Country', 100],
  ['postal_code', 'PIN code', 30],
] as const;

type Profile = Partial<Record<(typeof FIELDS)[number][0], string | null>>;

function ProfileForm({ initial }: { initial: Profile }) {
  const [values, setValues] = useState(initial);
  const { rename } = useAuth();
  const { busy, run } = useAction();

  const save = () =>
    run('save', async () => {
      // Only the fields of this form are sent; an empty box clears that detail
      const body = Object.fromEntries(FIELDS.map(([key]) => [key, values[key]?.trim() || null]));
      await api('/profile', { method: 'PUT', body });
      await rename(values.name!.trim());
      Alert.alert('Saved');
    });

  return (
    <Card title="Business details" icon="briefcase">
      {FIELDS.map(([key, label, max]) => (
        <Input
          key={key}
          label={label}
          value={values[key] ?? ''}
          onChangeText={(value) => setValues((v) => ({ ...v, [key]: value }))}
          maxLength={max}
          multiline={key === 'business_description'}
          keyboardType={key === 'phone' ? 'phone-pad' : 'default'}
        />
      ))}
      <Btn title="Save details" kind="primary" busy={busy === 'save'} disabled={!values.name?.trim()} onPress={save} />
    </Card>
  );
}

const PASSWORDS = { current_password: '', password: '', password_confirmation: '' };

export default function ProfileScreen() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useLoad(() => api<{ user: Profile }>('/profile'));
  const [passwords, setPasswords] = useState(PASSWORDS);
  const { busy, run } = useAction();

  const field = (label: string, key: keyof typeof PASSWORDS) => (
    <Input label={label} value={passwords[key]} onChangeText={(value) => setPasswords((p) => ({ ...p, [key]: value }))} secureTextEntry autoCapitalize="none" />
  );

  return (
    <Screen title="My Profile" back>
      <Body muted>{user?.email}</Body>
      {data?.user ? <ProfileForm initial={data.user} /> : <Gate loading={loading} error={error} retry={reload} ready={false} />}
      <Card title="Change password" icon="lock">
        {field('Current password', 'current_password')}
        {field('New password (8+ characters)', 'password')}
        {field('Confirm new password', 'password_confirmation')}
        <Btn
          title="Change password"
          busy={busy === 'password'}
          disabled={!passwords.current_password || passwords.password.length < 8}
          onPress={() =>
            run('password', async () => {
              await api('/profile/password', { method: 'PUT', body: passwords });
              setPasswords(PASSWORDS);
              Alert.alert('Password changed');
            })
          }
        />
      </Card>
    </Screen>
  );
}
