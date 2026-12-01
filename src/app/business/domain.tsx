// The website's Custom Domain page: frontend/src/app/domains/page.tsx
import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { showAlert } from '../../alert';
import { api } from '../../api';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Screen } from '../../ui';
import { useLoad } from '../../useLoad';

type Site = { id: number; business_name: string | null; slug: string; status: string };
type DnsRecord = { type: string; name: string; value: string };
type Domain = { id: number; website_id: number; hostname: string; status: 'unverified' | 'pending' | 'active'; error: string | null; records: DnsRecord[] };
type Data = { allowed: boolean; limit: number | null; used: number; paid: boolean; ready: boolean; websites: Site[]; domains: Domain[] };

const STATUS = { unverified: 'Add the DNS records', pending: 'Checking and securing', active: 'Connected' };

function Records({ records }: { records: DnsRecord[] }) {
  const [copied, setCopied] = useState('');
  const copy = async (value: string) => {
    await Clipboard.setStringAsync(value);
    setCopied(value);
  };

  return (
    <View style={{ gap: 8 }}>
      {records.map((record) => (
        <View key={`${record.type}-${record.name}-${record.value}`} style={{ gap: 6, padding: 10, borderRadius: 12, backgroundColor: S.bg }}>
          <Body bold>{record.type} record</Body>
          {[
            ['Name / Host', record.name],
            ['Value / Points to', record.value],
          ].map(([label, value]) => (
            <Pressable key={label} onPress={() => copy(value)} accessibilityRole="button" accessibilityLabel={`Copy ${label}: ${value}`} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Body small muted>
                {label} · {copied === value ? 'Copied' : 'Tap to copy'}
              </Body>
              <Body bold>{value}</Body>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

export default function CustomDomain() {
  const { data, error, loading, reload } = useLoad(() => api<Data>('/domains'));
  const [website, setWebsite] = useState<number | null>(null);
  const [hostname, setHostname] = useState('');
  const [busy, setBusy] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [failure, setFailure] = useState('');

  const run = async (name: string, action: () => Promise<unknown>) => {
    setBusy(name);
    setFailure('');
    try {
      await action();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : 'That did not work. Please try again.');
    } finally {
      await reload();
      setBusy('');
    }
  };

  // Only a published website can get a domain, and a plan without a count keeps one per website
  const free = data?.websites.filter((s) => s.status === 'published' && (data.limit !== null || !data.domains.some((d) => d.website_id === s.id))) ?? [];
  const full = !!data && data.limit !== null && data.used >= data.limit;
  const chosen = free.length === 1 ? free[0] : free.find((s) => s.id === website);
  const name = (s?: Site) => s?.business_name ?? s?.slug ?? '';

  const add = () =>
    run('add', async () => {
      await api('/domains', { body: { website_id: chosen!.id, hostname: hostname.trim() } });
      setHostname('');
    });

  const remove = (domain: Domain) =>
    showAlert('Remove this domain?', `${domain.hostname} will stop showing your website.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => run(`remove-${domain.id}`, () => api(`/domains/${domain.id}`, { method: 'DELETE' })) },
    ]);

  return (
    <Screen title="Custom Domain" subtitle="Your website on your own address" back onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {!!failure && <Note tone="error">{failure}</Note>}

      {data && data.limit !== null && data.limit > 0 && (
        <Body small bold>
          {Math.min(data.used, data.limit)} of {data.limit} used on your plan
        </Body>
      )}

      {data && !data.allowed && (
        <Card title="Part of the paid plan" icon="lock">
          <Body muted>Connecting your own domain needs a paid plan. Your website stays on its PageEngine link meanwhile.</Body>
          <Btn title="See plans" icon="zap" kind="primary" onPress={() => router.push('/business/billing')} />
        </Card>
      )}

      {data?.allowed && !data.ready && <Note>Custom domains are being set up and will open soon.</Note>}

      {data?.domains.map((domain) => (
        <Card key={domain.id} title={domain.hostname} icon="globe">
          <Note tone={domain.status === 'active' ? 'info' : 'warn'}>{STATUS[domain.status]}</Note>
          <Body small muted>
            For: {name(data.websites.find((s) => s.id === domain.website_id))}
          </Body>

          {domain.status !== 'active' && (
            <>
              <Body small>Add these records where you manage your domain (GoDaddy: DNS → Add New Record). Keep the CNAME record after it connects.</Body>
              <Records records={domain.records} />
              <Body small muted>Some DNS providers add your domain to the name by themselves. If so, enter only the part before it, such as www.</Body>
            </>
          )}
          {!!domain.error && <Note tone="warn">{domain.error}</Note>}

          {editing === domain.id && (
            <>
              <Body bold>Which website should it show?</Body>
              <Row>
                {data.websites.map((s) => {
                  const taken = data.limit === null && data.domains.some((d) => d.id !== domain.id && d.website_id === s.id);
                  return (
                    <Chip
                      key={s.id}
                      label={`${name(s)}${s.status !== 'published' ? ' (publish first)' : ''}`}
                      selected={s.id === domain.website_id}
                      disabled={!!busy || s.status !== 'published' || taken}
                      onPress={() =>
                        run(`point-${domain.id}`, async () => {
                          await api(`/domains/${domain.id}`, { method: 'PUT', body: { website_id: s.id } });
                          setEditing(null);
                        })
                      }
                    />
                  );
                })}
              </Row>
              <Body small muted>Your DNS records stay the same. The change can take up to 5 minutes to show.</Body>
            </>
          )}

          <Row>
            {domain.status === 'active' ? (
              <Btn title="Open" icon="external-link" kind="primary" onPress={() => Linking.openURL(`https://${domain.hostname}`)} />
            ) : (
              <Btn title="Check now" icon="refresh-cw" kind="primary" busy={busy === `check-${domain.id}`} disabled={!!busy || !data.allowed} onPress={() => run(`check-${domain.id}`, () => api(`/domains/${domain.id}/refresh`, { method: 'POST' }))} />
            )}
            {data.allowed && data.websites.length > 1 && (
              <Btn title={editing === domain.id ? 'Cancel' : 'Change website'} icon="repeat" onPress={() => setEditing(editing === domain.id ? null : domain.id)} />
            )}
            <Btn title="Remove" icon="trash-2" kind="danger" disabled={!!busy} onPress={() => remove(domain)} />
          </Row>
        </Card>
      ))}

      {data?.allowed && data.ready && !full &&
        (data.websites.length === 0 ? (
          <Note>Create a website first, then connect a domain to it.</Note>
        ) : free.length === 0 ? (
          <Note>
            {data.websites.some((s) => s.status === 'published') ? 'Every published website already has a domain.' : 'Publish your website first. A domain can only be connected to a published website.'}
          </Note>
        ) : (
          <Card title="Connect a domain" icon="plus-circle">
            <Input label="Your domain" placeholder="www.yourshop.com" value={hostname} onChangeText={setHostname} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={260} />
            <Body small muted>Use www or another name in front. To send visitors of yourshop.com to www, turn on forwarding at your domain provider.</Body>
            {data.websites.length > 1 && (
              <>
                <Body bold>Which website should this domain show?</Body>
                <Row>
                  {data.websites.map((s) => (
                    <Chip key={s.id} label={name(s)} selected={chosen?.id === s.id} disabled={!free.some((f) => f.id === s.id)} onPress={() => setWebsite(s.id)} />
                  ))}
                </Row>
              </>
            )}
            <Btn title="Add domain" icon="plus" kind="primary" busy={busy === 'add'} disabled={!!busy || !hostname.trim() || !chosen} onPress={add} />
          </Card>
        ))}
    </Screen>
  );
}
