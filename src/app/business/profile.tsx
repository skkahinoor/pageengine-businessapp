import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { showAlert } from '../../alert';
import { useAuth } from '../../auth';
import { useAction } from '../../business/parts';
import { ProfileProgress, profileApi, type Category, type Profile } from '../../business/profile';
import { billingApi } from '../../common';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Screen } from '../../ui';
import { useLoad } from '../../useLoad';

// Every field of pageengine.in/profile
const TEXT_KEYS = ['name', 'phone', 'bio', 'business_name', 'business_description', 'address', 'city', 'state', 'country', 'postal_code'] as const;
type TextKey = (typeof TEXT_KEYS)[number];

function ProfileForm({ initial, categories, onSaved }: { initial: Profile; categories: Category[]; onSaved: () => Promise<void> }) {
  const [values, setValues] = useState(() => Object.fromEntries(TEXT_KEYS.map((key) => [key, initial[key] ?? ''])) as Record<TextKey, string>);
  const [category, setCategory] = useState(initial.business_category_id);
  const [promotions, setPromotions] = useState(Boolean(initial.user_promotional_check));
  const { rename } = useAuth();
  const { busy, run } = useAction(onSaved);
  // Once chosen, only PageEngine support can change it
  const locked = Boolean(initial.business_category_id);

  const input = (key: TextKey, label: string, max: number, extra?: { multiline?: boolean; keyboard?: 'phone-pad'; placeholder?: string }) => (
    <Input
      label={label}
      value={values[key]}
      onChangeText={(value) => setValues((v) => ({ ...v, [key]: value }))}
      maxLength={max}
      multiline={extra?.multiline}
      keyboardType={extra?.keyboard ?? 'default'}
      placeholder={extra?.placeholder}
    />
  );

  const save = () =>
    run('save', async () => {
      const body: Record<string, unknown> = Object.fromEntries(TEXT_KEYS.map((key) => [key, values[key].trim() || null]));
      body.business_category_id = category;
      body.user_promotional_check = promotions;
      await profileApi.update(body);
      await rename(values.name.trim());
      showAlert('Saved', 'Your profile is updated.', undefined, 'success');
    });

  return (
    <>
      <Card title="Personal details" icon="user">
        {input('name', 'Full name', 255)}
        <Input label="Email (cannot be changed)" value={initial.email} editable={false} />
        {input('phone', 'Phone number', 30, { keyboard: 'phone-pad' })}
        {input('bio', 'About you', 1000, { multiline: true })}
        <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Body small>Send me offers and product updates</Body>
          </View>
          <Switch value={promotions} onValueChange={setPromotions} trackColor={{ true: S.green }} accessibilityLabel="Offers and product updates" />
        </Row>
      </Card>

      <Card title="Business details" icon="briefcase">
        <Body small bold>
          Business category
        </Body>
        {locked ? (
          <Note>{initial.business_category?.name ?? 'Selected'}. Contact support to change it.</Note>
        ) : (
          <Row>
            {categories.map((item) => (
              <Chip key={item.id} label={item.name} selected={category === item.id} onPress={() => setCategory(item.id)} />
            ))}
          </Row>
        )}
        {input('business_name', 'Business name', 255)}
        {input('business_description', 'Business description', 1000, { multiline: true })}
      </Card>

      <Card title="Location" icon="map-pin">
        {input('address', 'Address', 255)}
        {input('city', 'City', 100)}
        {input('state', 'State', 100)}
        {input('country', 'Country', 100, { placeholder: 'India' })}
        {input('postal_code', 'PIN or postal code', 30)}
      </Card>

      <Btn title="Save profile" icon="save" kind="primary" busy={busy === 'save'} disabled={!values.name.trim()} onPress={save} />
    </>
  );
}

const PASSWORDS = { current_password: '', password: '', password_confirmation: '' };

function PasswordCard() {
  const [passwords, setPasswords] = useState(PASSWORDS);
  const { busy, run } = useAction();
  const field = (label: string, key: keyof typeof PASSWORDS) => (
    <Input label={label} value={passwords[key]} onChangeText={(value) => setPasswords((p) => ({ ...p, [key]: value }))} secureTextEntry autoCapitalize="none" />
  );

  return (
    <Card title="Security and password" icon="lock">
      {field('Current password', 'current_password')}
      {field('New password (8+ characters)', 'password')}
      {field('Confirm new password', 'password_confirmation')}
      <Btn
        title="Change password"
        busy={busy === 'password'}
        disabled={!passwords.current_password || passwords.password.length < 8}
        onPress={() =>
          run('password', async () => {
            await profileApi.password(passwords);
            setPasswords(PASSWORDS);
            showAlert('Password changed', undefined, undefined, 'success');
          })
        }
      />
    </Card>
  );
}

function DeleteCard() {
  const { signOut } = useAuth();
  const billing = useLoad(() => billingApi());
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const { busy, run } = useAction();
  const paid = Boolean(billing.data?.subscription.is_pro);

  return (
    <Card title="Delete account" icon="trash-2">
      <Body small muted>
        This permanently removes your account, websites and data. It cannot be undone.
      </Body>
      {!open ? (
        <Btn title="Delete my account" kind="danger" onPress={() => setOpen(true)} />
      ) : paid ? (
        <>
          <Note tone="warn">You have an active paid plan. Move to the free plan from Billing first, then delete your account.</Note>
          <Btn title="Open billing" onPress={() => router.push('/business/billing')} />
        </>
      ) : (
        <>
          <Input label="Your password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
          <Input label="Type DELETE to confirm" value={confirm} onChangeText={setConfirm} autoCapitalize="characters" />
          <Row>
            <Btn title="Cancel" onPress={() => setOpen(false)} />
            <Btn
              title="Delete"
              kind="danger"
              busy={busy === 'delete'}
              disabled={!password || confirm.trim().toUpperCase() !== 'DELETE'}
              onPress={() =>
                run('delete', async () => {
                  await profileApi.remove(password);
                  showAlert('Account deleted', undefined, undefined, 'success');
                  await signOut();
                })
              }
            />
          </Row>
        </>
      )}
    </Card>
  );
}

export default function ProfileScreen() {
  const profile = useLoad(() => profileApi.get());
  const categories = useLoad(() => profileApi.categories());
  const user = profile.data?.user;
  const reload = async () => {
    await Promise.all([profile.reload(), categories.reload()]);
  };

  return (
    <Screen title="Profile & settings" back>
      <Gate loading={profile.loading} error={profile.error} retry={reload} ready={Boolean(user)} />
      {user && (
        <>
          <ProfileProgress user={user} onProfile />
          {/* starts again only when the saved details change */}
          <ProfileForm key={JSON.stringify(user)} initial={user} categories={categories.data?.data ?? []} onSaved={reload} />
          <PasswordCard />
          <DeleteCard />
        </>
      )}
    </Screen>
  );
}
