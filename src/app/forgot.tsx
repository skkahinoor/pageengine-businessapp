// The website's "Forgot password" steps: email, code, new password
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { api } from '../api';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { APP_NICHE, COLORS, FONT, NICHES } from '../theme';

export default function Forgot() {
  const insets = useSafeAreaInsets();
  const theme = NICHES[APP_NICHE];

  // 1 email, 2 code and new password, 3 done
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const cleanEmail = email.trim().toLowerCase();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const run = async (action: () => Promise<unknown>, done: () => void) => {
    if (loading) return;
    Keyboard.dismiss();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await action();
      done();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendCode = () => {
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return setError('Enter a valid email address.');
    run(
      () => api('/auth/forgot-password/send-otp', { body: { email: cleanEmail } }),
      () => {
        setCooldown(60);
        setStep(2);
      },
    );
  };

  const resend = () =>
    run(
      () => api('/auth/forgot-password/resend-otp', { body: { email: cleanEmail } }),
      () => {
        setCooldown(60);
        setInfo('A new code has been sent.');
      },
    );

  const reset = () => {
    if (otp.length !== 6) return setError('Enter the 6-digit code from your email.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    run(
      () => api('/auth/forgot-password/reset-password', { body: { email: cleanEmail, otp, password, password_confirmation: confirm } }),
      () => setStep(3),
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.primary }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
            <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back">
              <Feather name="arrow-left" size={22} color="#FFFFFF" />
            </Pressable>
            <Text style={styles.headline} accessibilityRole="header">
              {step === 3 ? 'Password changed' : 'Reset your password'}
            </Text>
            <Text style={styles.sub}>
              {step === 1 && 'We send a 6-digit code to your email.'}
              {step === 2 && `Enter the code sent to ${cleanEmail} and a new password.`}
              {step === 3 && 'Log in with your new password.'}
            </Text>
          </View>

          <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
            {!!error && (
              <View style={styles.alert} accessibilityRole="alert">
                <Feather name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.alertText}>{error}</Text>
              </View>
            )}
            {!!info && <Text style={styles.success}>{info}</Text>}

            {step === 1 && (
              <>
                <Field label="Email" icon="mail" color={theme.primary} placeholder="you@gmail.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" onSubmitEditing={sendCode} />
                <Button title="Send code" color={theme.accent} onPress={sendCode} loading={loading} />
              </>
            )}

            {step === 2 && (
              <>
                <Field label="6-digit code" icon="hash" color={theme.primary} placeholder="000000" value={otp} onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" />
                <Field label="New password" icon="lock" color={theme.primary} placeholder="At least 8 characters" value={password} onChangeText={setPassword} password autoComplete="new-password" />
                <Field label="Confirm password" icon="shield" color={theme.primary} placeholder="Repeat your password" value={confirm} onChangeText={setConfirm} password autoComplete="new-password" />
                <Button title="Change password" color={theme.accent} onPress={reset} loading={loading} />
                <Pressable onPress={resend} disabled={cooldown > 0 || loading} style={styles.textButton} accessibilityRole="button">
                  <Text style={[styles.link, { color: cooldown > 0 ? COLORS.muted : theme.primary }]}>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}</Text>
                </Pressable>
              </>
            )}

            {step === 3 && <Button title="Go to log in" color={theme.accent} onPress={() => router.back()} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { paddingHorizontal: 24, paddingBottom: 22 },
  back: { width: 44, height: 44, marginLeft: -10, marginBottom: 6, alignItems: 'center', justifyContent: 'center' },
  headline: { fontFamily: FONT.extrabold, fontSize: 26, lineHeight: 34, color: '#FFFFFF' },
  sub: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: '#E7E9F5', marginTop: 4 },
  sheet: { flexGrow: 1, gap: 16, paddingHorizontal: 24, paddingTop: 20, backgroundColor: COLORS.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  alert: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, backgroundColor: COLORS.dangerSoft },
  alertText: { flex: 1, fontFamily: FONT.semibold, fontSize: 14, lineHeight: 20, color: COLORS.danger },
  success: { fontFamily: FONT.semibold, fontSize: 13, color: '#0F7B4F', textAlign: 'center' },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  link: { fontFamily: FONT.bold, fontSize: 14 },
});
