import * as Linking from 'expo-linking';
import { useState } from 'react';

import { showAlert } from '../../../alert';
import { businessApi, type Inquiry, type Website } from '../../../business/data';
import { useAction, WebsiteScreen } from '../../../business/parts';
import { Body, Btn, Card, Chip, Gate, Row } from '../../../ui';
import { useLoad } from '../../../useLoad';

const STATUSES = [
  ['pending', 'New'],
  ['contacted', 'Contacted'],
  ['enrolled', 'Converted'],
  ['closed', 'Closed'],
];

const open = (url: string, fallback: string) => Linking.openURL(url).catch(() => showAlert('No app to reply with', fallback));

function Inbox({ website }: { website: Website }) {
  const { data, error, loading, reload } = useLoad(() => businessApi.inquiries(website.id), String(website.id));
  const { busy, run } = useAction(reload);
  const [filter, setFilter] = useState('all');
  const group = (status: string) => (status === 'converted' ? 'enrolled' : status);
  const all = data?.data ?? [];
  const shown = all.filter((item) => filter === 'all' || group(item.status) === filter);

  const remove = (item: Inquiry) =>
    showAlert(`Delete enquiry from ${item.name}?`, 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(`delete-${item.id}`, () => businessApi.removeInquiry(item.id)) },
    ]);

  return (
    <>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && (
        <Row>
          <Chip label={`All (${all.length})`} selected={filter === 'all'} onPress={() => setFilter('all')} />
          {STATUSES.map(([id, label]) => (
            <Chip key={id} label={`${label} (${all.filter((item) => group(item.status) === id).length})`} selected={filter === id} onPress={() => setFilter(id)} />
          ))}
        </Row>
      )}
      {data && shown.length === 0 && (
        <Card>
          <Body muted center>
            No enquiries here.
          </Body>
        </Card>
      )}
      {shown.map((item) => {
        const phone = item.phone && /\d{6,}/.test(item.phone.replace(/\D/g, '')) ? item.phone.replace(/[^+0-9]/g, '') : '';
        // WhatsApp needs the country code; a 10 digit number is taken as Indian
        const whatsapp = phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1');
        return (
          <Card key={item.id} title={item.name} icon="user">
            <Body small muted>
              {[item.phone, item.email, new Date(item.created_at).toLocaleString('en-IN')].filter(Boolean).join(' · ')}
            </Body>
            {!!item.course && <Body bold>{item.course}</Body>}
            {!!item.message && <Body>{item.message}</Body>}
            <Row>
              {!!phone && <Btn title="Call" icon="phone" onPress={() => open(`tel:${phone}`, phone)} />}
              {!!phone && <Btn title="WhatsApp" icon="message-circle" onPress={() => open(`https://wa.me/${whatsapp}`, phone)} />}
              {!!item.email && <Btn title="Email" icon="mail" onPress={() => open(`mailto:${item.email}`, item.email!)} />}
            </Row>
            <Row>
              {STATUSES.map(([id, label]) => (
                <Chip key={id} label={label} selected={group(item.status) === id} disabled={!!busy} onPress={() => run(`status-${item.id}`, () => businessApi.setInquiry(item.id, id))} />
              ))}
            </Row>
            <Btn title="Delete" icon="trash-2" kind="danger" disabled={!!busy} onPress={() => remove(item)} />
          </Card>
        );
      })}
    </>
  );
}

export default function Enquiries() {
  return (
    <WebsiteScreen title="Enquiries" subtitle="Messages from your website">
      {(website) => <Inbox key={website.id} website={website} />}
    </WebsiteScreen>
  );
}
