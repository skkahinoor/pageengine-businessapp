import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { api } from '../api';
import { Body, Btn, Card, Row, S } from '../ui';

export type Profile = {
  name: string;
  email: string;
  phone: string | null;
  bio: string | null;
  user_promotional_check?: boolean;
  business_category_id: number | null;
  business_category: { id: number; name: string } | null;
  business_name: string | null;
  business_description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
};

export type Category = { id: number; name: string; subtitle?: string | null };

export const profileApi = {
  get: () => api<{ user: Profile }>('/profile'),
  update: (body: object) => api<{ user: Profile }>('/profile', { method: 'PUT', body }),
  password: (body: object) => api('/profile/password', { method: 'PUT', body }),
  remove: (password: string) => api('/profile', { method: 'DELETE', body: { password } }),
  categories: () => api<{ data: Category[] }>('/business-categories'),
};

const has = (value: string | null | undefined) => Boolean(value && value.trim());

/** The same six steps as the website: frontend/src/lib/profileCompletion.ts */
export function completion(user: Profile) {
  const items = [
    { label: 'Full name', done: has(user.name) },
    { label: 'Phone number', done: has(user.phone) },
    { label: 'Business category', done: Boolean(user.business_category_id || user.business_category) },
    { label: 'Business name', done: has(user.business_name) },
    { label: 'Business description', done: has(user.business_description) || has(user.bio) },
    { label: 'City or address', done: has(user.city) || has(user.address) },
  ];
  const done = items.filter((item) => item.done).length;

  return { items, done, total: items.length, percent: Math.round((done / items.length) * 100) };
}

export function ProgressBar({ percent, light }: { percent: number; light?: boolean }) {
  return (
    <View
      style={{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: light ? 'rgba(255,255,255,0.2)' : S.soft }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      accessibilityLabel="Profile completion">
      <View style={{ width: `${Math.max(percent, 4)}%`, height: 8, borderRadius: 4, backgroundColor: light ? S.lime : S.green }} />
    </View>
  );
}

/** Shown until all six steps are done. `onProfile` hides the button on the profile screen itself. */
export function ProfileProgress({ user, onProfile }: { user: Profile; onProfile?: boolean }) {
  const { items, done, total, percent } = completion(user);
  if (done === total) return null;

  return (
    <Card title="Complete your profile" icon="user-check">
      <Row style={{ justifyContent: 'space-between' }}>
        <Body small muted>
          {done} of {total} steps done
        </Body>
        <Body bold>{percent}%</Body>
      </Row>
      <ProgressBar percent={percent} />
      {items.map((item) => (
        <Row key={item.label} style={{ flexWrap: 'nowrap' }}>
          <Feather name={item.done ? 'check-circle' : 'circle'} size={16} color={item.done ? '#0F7B4F' : S.muted} />
          <Body small muted={item.done} bold={!item.done}>
            {item.label}
          </Body>
        </Row>
      ))}
      {!onProfile && <Btn title="Complete now" icon="arrow-right" kind="primary" onPress={() => router.push('/business/profile')} />}
    </Card>
  );
}
