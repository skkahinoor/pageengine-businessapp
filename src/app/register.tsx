// The website's sign up, step by step: frontend/src/app/register/page.tsx
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, BackHandler, FlatList, Keyboard, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertHost } from '../alert';
import { api, ApiError } from '../api';
import { useAuth } from '../auth';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { LegalModal } from '../components/LegalModal';
import { COUNTRIES, type Country } from '../countries';
import type { LegalDoc } from '../legal';
import { APP_NICHE, COLORS, FONT, NICHES } from '../theme';

const STEPS = ['Personal', 'Business', 'Security'];

const SUBTITLES = ['Tell us about yourself to get started', 'Personalize your AI website workspace', 'Choose a secure password for your account'];

// The server accepts the same providers only
const DOMAINS = [
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'outlook.in', 'hotmail.co.uk', 'live.in',
  'icloud.com', 'me.com', 'mac.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk', 'yahoo.in', 'ymail.com', 'rocketmail.com',
  'zoho.com', 'zoho.in', 'proton.me', 'protonmail.com', 'aol.com',
];

const CATEGORY_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  GraduationCap: 'book-open',
  ShoppingBag: 'shopping-bag',
  Hotel: 'home',
  UtensilsCrossed: 'coffee',
  Dumbbell: 'activity',
  Zap: 'zap',
  User: 'user',
  Globe: 'globe',
};

type Category = { id: number; name: string; icon?: string | null; is_active?: boolean };

export default function Register() {
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const theme = NICHES[APP_NICHE];
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  // 1 personal, 2 business, 3 security, 4 email code
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [phone, setPhone] = useState('');
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState('');

  const [categories, setCategories] = useState<Category[]>();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [legal, setLegal] = useState<LegalDoc | null>(null);

  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState('');

  const [otpEnabled, setOtpEnabled] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  /** The account exists but the automatic log in failed. */
  const [created, setCreated] = useState(false);

  const cleanEmail = email.trim().toLowerCase();

  const go = (next: number) => {
    Keyboard.dismiss();
    setError('');
    setInfo('');
    setStep(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const back = () => {
    if (step === 1 || created) router.back();
    else go(step === 4 ? 3 : step - 1);
  };

  useEffect(() => {
    api<{ email_otp_enabled?: boolean }>('/site-settings').then((s) => setOtpEnabled(s.email_otp_enabled !== false), () => {});
    api<{ data: Category[] }>('/business-categories').then(
      (res) => setCategories(res.data.filter((c) => c.is_active !== false)),
      () => setCategories([]),
    );
  }, []);

  // The phone's back button goes one step back, not out of the form
  useEffect(() => {
    if (step === 1 || created) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setError('');
      setStep(step === 4 ? 3 : step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step, created]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const nextFromPersonal = () => {
    if (!name.trim()) return setError('Full name is required.');
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return setError('A valid email address is required.');
    if (!DOMAINS.includes(cleanEmail.split('@')[1])) return setError('Use a Gmail, Outlook, iCloud, Yahoo or Hotmail address.');
    go(2);
  };

  const finish = async () => {
    try {
      // A normal app log in, so the session is kept beside the website's
      await signIn(cleanEmail, password, APP_NICHE);
    } catch (e) {
      setCreated(true);
      setError(`Your account is created, but logging in failed: ${e instanceof Error ? e.message : 'unknown error'}`);
      setLoading(false);
    }
  };

  const fail = (e: unknown) => {
    const message = e instanceof Error ? e.message : 'Registration failed. Please try again.';
    if (e instanceof ApiError && e.field === 'email') go(1);
    setError(message);
    setLoading(false);
  };

  const submit = async () => {
    if (loading) return;
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    if (!agreed) return setError('Please accept the Terms and Privacy Policy.');

    Keyboard.dismiss();
    setError('');
    setLoading(true);
    const number = phone.replace(/\D/g, '');
    const body = {
      name: name.trim(),
      email: cleanEmail,
      password,
      password_confirmation: confirm,
      terms: true,
      account_type: APP_NICHE,
      phone: number ? `${country.dial_code}${number}` : undefined,
      business_category_id: categoryId,
      business_name: businessName.trim() || undefined,
      business_description: description.trim() || undefined,
    };

    try {
      if (!otpEnabled) {
        await api('/auth/register', { body });
        return await finish();
      }
      await api('/auth/send-registration-otp', { body });
      setCooldown(60);
      setOtp('');
      setLoading(false);
      go(4);
    } catch (e) {
      fail(e);
    }
  };

  const verify = async () => {
    if (loading) return;
    if (otp.length !== 6) return setError('Please enter the 6-digit verification code.');
    Keyboard.dismiss();
    setError('');
    setLoading(true);
    try {
      await api('/auth/verify-registration-otp', { body: { email: cleanEmail, otp } });
      await finish();
    } catch (e) {
      fail(e);
    }
  };

  const resend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError('');
    setInfo('');
    try {
      await api('/auth/resend-registration-otp', { body: { email: cleanEmail } });
      setCooldown(60);
      setInfo('A new verification code has been sent.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the code.');
    } finally {
      setResending(false);
    }
  };

  const words = search.trim().toLowerCase();
  const countries = words ? COUNTRIES.filter((c) => `${c.name} ${c.dial_code} ${c.code}`.toLowerCase().includes(words)) : COUNTRIES;
  const strength = password.length >= 12 ? 4 : password.length >= 10 ? 3 : password.length >= 8 ? 2 : 1;

  return (
    <View style={[styles.screen, { backgroundColor: theme.primary }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
            <Pressable onPress={back} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
              <Feather name="arrow-left" size={22} color="#FFFFFF" />
            </Pressable>
            <Text style={styles.headline} accessibilityRole="header">
              {step === 4 ? 'Verify your email' : 'Create your account'}
            </Text>
            <Text style={styles.sub}>{step === 4 ? `Enter the 6-digit code sent to ${cleanEmail}` : SUBTITLES[step - 1]}</Text>
          </View>

          <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
            <View style={styles.steps} accessibilityLabel={`Step ${step} of ${otpEnabled ? 4 : 3}`}>
              {STEPS.map((label, i) => (
                <View key={label} style={styles.stepItem}>
                  <View style={[styles.bar, step > i && { backgroundColor: theme.primary }]} />
                  <Text style={[styles.stepText, step === i + 1 && { color: theme.primary }]}>
                    {i + 1}. {label}
                  </Text>
                </View>
              ))}
            </View>

            {!!error && (
              <View style={styles.alert} accessibilityRole="alert">
                <Feather name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.alertText}>{error}</Text>
              </View>
            )}

            {created && <Button title="Go to log in" color={theme.accent} onPress={() => router.back()} />}

            {step === 1 && (
              <>
                <Field label="Full name" icon="user" color={theme.primary} placeholder="Rahul Sharma" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
                <Field label="Email" icon="mail" color={theme.primary} placeholder="rahul@gmail.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
                <Text style={styles.hint}>Gmail, Outlook, iCloud, Yahoo and Hotmail addresses work.</Text>
                <View style={styles.phoneRow}>
                  <Pressable onPress={() => setPicking(true)} style={styles.dial} accessibilityRole="button" accessibilityLabel={`Country code ${country.name} ${country.dial_code}`}>
                    <Text style={styles.dialText}>
                      {country.flag} {country.dial_code}
                    </Text>
                    <Feather name="chevron-down" size={16} color={COLORS.muted} />
                  </Pressable>
                  <View style={styles.flex}>
                    <Field label="Phone (optional)" icon="phone" color={theme.primary} placeholder="9876543210" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                  </View>
                </View>
                <Button title="Continue" color={theme.accent} onPress={nextFromPersonal} />
              </>
            )}

            {step === 2 && (
              <>
                <Text style={styles.label}>Business category (optional)</Text>
                {!categories && <ActivityIndicator color={theme.primary} />}
                <View style={styles.grid}>
                  {categories?.map((c) => {
                    const selected = c.id === categoryId;
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => setCategoryId(selected ? null : c.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={[styles.category, selected && { borderColor: theme.primary, backgroundColor: theme.soft }]}>
                        <Feather name={selected ? 'check-circle' : (CATEGORY_ICONS[c.icon ?? ''] ?? 'briefcase')} size={18} color={selected ? theme.primary : COLORS.muted} />
                        <Text style={styles.categoryText}>{c.name}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Field label="Business name (optional)" icon="briefcase" color={theme.primary} placeholder="e.g. Apex Studio" value={businessName} onChangeText={setBusinessName} autoCapitalize="words" maxLength={255} />
                <Field label="Brief description (optional)" icon="file-text" color={theme.primary} placeholder="What does your business offer?" value={description} onChangeText={setDescription} autoCapitalize="sentences" autoCorrect multiline maxLength={1000} />
                <Button title="Continue" color={theme.accent} onPress={() => go(3)} />
                <Pressable
                  onPress={() => {
                    setCategoryId(null);
                    setBusinessName('');
                    setDescription('');
                    go(3);
                  }}
                  style={styles.textButton}
                  accessibilityRole="button">
                  <Text style={[styles.link, { color: theme.primary }]}>Skip for now</Text>
                </Pressable>
              </>
            )}

            {step === 3 && !created && (
              <>
                <Field label="Password" icon="lock" color={theme.primary} placeholder="At least 8 characters" value={password} onChangeText={setPassword} password autoComplete="new-password" />
                {!!password && (
                  <View style={styles.strength} accessibilityLabel={`Password strength ${strength} of 4`}>
                    {[1, 2, 3, 4].map((i) => (
                      <View key={i} style={[styles.bar, styles.flex, i <= strength && { backgroundColor: strength >= 3 ? '#0F7B4F' : strength === 2 ? '#B7791F' : COLORS.danger }]} />
                    ))}
                  </View>
                )}
                <Field label="Confirm password" icon="shield" color={theme.primary} placeholder="Repeat your password" value={confirm} onChangeText={setConfirm} password autoComplete="new-password" />
                <Pressable onPress={() => setAgreed(!agreed)} style={styles.agree} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }}>
                  <View style={[styles.checkbox, agreed && { backgroundColor: theme.primary, borderColor: theme.primary }]}>
                    {agreed && <Feather name="check" size={16} color="#FFFFFF" />}
                  </View>
                  <Text style={styles.agreeText}>
                    I agree to the{' '}
                    <Text style={[styles.link, { color: theme.primary }]} onPress={() => setLegal('terms')}>
                      Terms
                    </Text>{' '}
                    and{' '}
                    <Text style={[styles.link, { color: theme.primary }]} onPress={() => setLegal('privacy')}>
                      Privacy Policy
                    </Text>
                    .
                  </Text>
                </Pressable>
                <Button title="Create account" color={theme.accent} onPress={submit} loading={loading} />
              </>
            )}

            {step === 4 && !created && (
              <>
                <Text style={styles.hint}>The code expires in 10 minutes. If it is not in your inbox, check Spam.</Text>
                <TextInput
                  value={otp}
                  onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  placeholder="000000"
                  placeholderTextColor={COLORS.border}
                  accessibilityLabel="6-digit verification code"
                  autoFocus
                  style={styles.otp}
                />
                {!!info && <Text style={styles.success}>{info}</Text>}
                <Button title="Verify and activate" color={theme.accent} onPress={verify} loading={loading} />
                <Pressable onPress={resend} disabled={cooldown > 0 || resending} style={styles.textButton} accessibilityRole="button">
                  <Text style={[styles.link, { color: cooldown > 0 ? COLORS.muted : theme.primary }]}>
                    {cooldown > 0 ? `Resend code in ${cooldown}s` : resending ? 'Sending…' : 'Resend code'}
                  </Text>
                </Pressable>
              </>
            )}

            <Pressable style={styles.textButton} accessibilityRole="link" onPress={() => router.back()}>
              <Text style={styles.hint}>
                Already have an account? <Text style={[styles.link, { color: theme.primary }]}>Log in</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <LegalModal doc={legal} onClose={() => setLegal(null)} />

      <Modal visible={picking} animationType="slide" onRequestClose={() => setPicking(false)}>
        <View style={[styles.picker, { paddingTop: insets.top + 12, paddingBottom: insets.bottom }]}>
          <View style={styles.pickerHead}>
            <Text style={styles.title}>Country code</Text>
            <Pressable onPress={() => setPicking(false)} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Feather name="x" size={22} color={COLORS.ink} />
            </Pressable>
          </View>
          <Field label="Search" icon="search" color={theme.primary} placeholder="Country name or code" value={search} onChangeText={setSearch} />
          <FlatList
            data={countries}
            keyExtractor={(c) => c.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.countryRow}
                accessibilityRole="button"
                onPress={() => {
                  setCountry(item);
                  setSearch('');
                  setPicking(false);
                }}>
                <Text style={styles.countryName}>
                  {item.flag} {item.name}
                </Text>
                <Text style={styles.hint}>{item.dial_code}</Text>
              </Pressable>
            )}
          />
        </View>
        <AlertHost />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { paddingHorizontal: 24, paddingBottom: 22 },
  backButton: { width: 44, height: 44, marginLeft: -10, marginBottom: 6, alignItems: 'center', justifyContent: 'center' },
  headline: { fontFamily: FONT.extrabold, fontSize: 26, lineHeight: 34, color: '#FFFFFF' },
  sub: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: '#E7E9F5', marginTop: 4 },
  sheet: { flexGrow: 1, gap: 16, paddingHorizontal: 24, paddingTop: 20, backgroundColor: COLORS.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  steps: { flexDirection: 'row', gap: 8 },
  stepItem: { flex: 1, gap: 6 },
  bar: { height: 6, borderRadius: 3, backgroundColor: COLORS.border },
  stepText: { fontFamily: FONT.bold, fontSize: 12, color: COLORS.muted },
  alert: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, backgroundColor: COLORS.dangerSoft },
  alertText: { flex: 1, fontFamily: FONT.semibold, fontSize: 14, lineHeight: 20, color: COLORS.danger },
  label: { fontFamily: FONT.bold, fontSize: 14, color: COLORS.ink },
  hint: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 19, color: COLORS.muted },
  success: { fontFamily: FONT.semibold, fontSize: 13, color: '#0F7B4F', textAlign: 'center' },
  phoneRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  dial: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 52, paddingHorizontal: 12, borderWidth: 2, borderColor: COLORS.border, borderRadius: 14 },
  dialText: { fontFamily: FONT.bold, fontSize: 15, color: COLORS.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '48%', flexGrow: 1, minHeight: 52, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 2, borderColor: COLORS.border, borderRadius: 14 },
  categoryText: { flex: 1, fontFamily: FONT.bold, fontSize: 13, color: COLORS.ink },
  strength: { flexDirection: 'row', gap: 6, marginTop: -8 },
  agree: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, minHeight: 44 },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  agreeText: { flex: 1, fontFamily: FONT.regular, fontSize: 14, lineHeight: 22, color: COLORS.muted },
  link: { fontFamily: FONT.bold, fontSize: 14 },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  otp: { minHeight: 60, borderWidth: 2, borderColor: COLORS.border, borderRadius: 14, textAlign: 'center', fontFamily: FONT.extrabold, fontSize: 26, letterSpacing: 8, color: COLORS.ink },
  picker: { flex: 1, gap: 12, paddingHorizontal: 20, backgroundColor: COLORS.background },
  pickerHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: FONT.extrabold, fontSize: 20, color: COLORS.ink },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  countryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 50, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  countryName: { flex: 1, fontFamily: FONT.semibold, fontSize: 15, color: COLORS.ink },
});
