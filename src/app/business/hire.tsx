// The website's "Hire us" request: frontend/src/app/hire-us/page.tsx
import * as Linking from 'expo-linking';
import { useState } from 'react';

import { showAlert } from '../../alert';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { Body, Btn, Card, Chip, Input, Note, Row, Screen } from '../../ui';

const PHONE = '+919114570850';

const SERVICES = [
  'Custom Dynamic Website (₹10,000 - ₹20,000)',
  'Custom CRM Software (Starting ₹30,000)',
  'Monthly Maintenance & Ongoing Support',
  'Custom Dynamic Website + Maintenance Bundle',
  'Bespoke Web Application / Other',
];
const BUDGETS = [
  '₹10,000 - ₹20,000 (Custom Dynamic Website)',
  '₹20,000 - ₹30,000 (Advanced Dynamic Site)',
  '₹30,000 - ₹50,000 (Custom CRM / Billing MVP)',
  '₹50,000+ (Full-Scale CRM & Multi-Module Platform)',
  'Monthly Retainer (Maintenance, Bug Fixes & Security)',
];
const TIMELINES = ['Urgent (5 - 10 Days)', 'Standard (1 - 2 Weeks)', 'Comprehensive (2 - 5 Weeks)', 'Ongoing Monthly Retainer'];

function Choice({ title, options, value, onChange }: { title: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <>
      <Body bold>{title}</Body>
      <Row>
        {options.map((option) => (
          <Chip key={option} label={option} selected={option === value} onPress={() => onChange(option)} />
        ))}
      </Row>
    </>
  );
}

export default function HireUs() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(SERVICES[0]);
  const [budget, setBudget] = useState(BUDGETS[0]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !details.trim()) return setError('Fill in your name, email, phone and project details.');
    setError('');
    setBusy(true);
    const message = [
      '📋 NEW HIRE US / DEV INQUIRY',
      '----------------------------------------',
      `• Client Name: ${name.trim()}`,
      `• Email: ${email.trim()}`,
      `• Phone / WhatsApp: ${phone.trim()}`,
      `• Selected Service: ${service}`,
      `• Estimated Budget: ${budget}`,
      `• Target Timeline: ${timeline}`,
      '----------------------------------------',
      '📝 Project Scope & Requirements:',
      details.trim(),
      '----------------------------------------',
      '📌 Policy Noted: Up to 2 free revisions included after documentation sign-off.',
    ].join('\n');
    try {
      await api('/contact', { body: { name: name.trim(), email: email.trim(), subject: `[HIRE US] ${service} — ${name.trim()}`, message } });
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send your request. Please call or WhatsApp us.');
    } finally {
      setBusy(false);
    }
  };

  const contact = (url: string) => Linking.openURL(url).catch(() => showAlert('Contact us', PHONE));

  return (
    <Screen title="Hire us" subtitle="Custom websites and business software" back>
      <Card title="What we build" icon="tool">
        <Body bold>Custom dynamic website · ₹10,000 – ₹20,000</Body>
        <Body bold>Custom CRM and billing software · from ₹30,000</Body>
        <Body bold>Monthly maintenance and support · monthly retainer</Body>
        <Body small muted>Up to 2 free revisions after the project document is signed off.</Body>
        <Row>
          <Btn title="Call" icon="phone" onPress={() => contact(`tel:${PHONE}`)} />
          <Btn title="WhatsApp" icon="message-circle" onPress={() => contact(`https://wa.me/${PHONE.slice(1)}`)} />
        </Row>
      </Card>

      {sent ? (
        <Card title="Request sent" icon="check-circle" tone="lime">
          <Body>We usually reply within 24 hours by email or WhatsApp.</Body>
          <Btn
            title="Send another"
            onPress={() => {
              setDetails('');
              setSent(false);
            }}
          />
        </Card>
      ) : (
        <Card title="Request a free proposal" icon="send">
          <Input label="Your name" value={name} onChangeText={setName} maxLength={150} />
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" maxLength={255} />
          <Input label="Phone / WhatsApp" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={30} />
          <Choice title="Service" options={SERVICES} value={service} onChange={setService} />
          <Choice title="Budget" options={BUDGETS} value={budget} onChange={setBudget} />
          <Choice title="Timeline" options={TIMELINES} value={timeline} onChange={setTimeline} />
          <Input label="Project details" placeholder="What do you need?" value={details} onChangeText={setDetails} multiline maxLength={4000} />
          {!!error && <Note tone="error">{error}</Note>}
          <Btn title="Send request" icon="send" kind="primary" busy={busy} onPress={submit} />
        </Card>
      )}
    </Screen>
  );
}
