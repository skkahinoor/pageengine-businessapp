// Same support tickets as the chat button on the website
import { useState } from 'react';
import { Image, View } from 'react-native';

import { showAlert } from '../../alert';
import { api } from '../../api';
import { LegalModal } from '../../components/LegalModal';
import type { LegalDoc } from '../../legal';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Screen, Sheet } from '../../ui';
import { useLoad } from '../../useLoad';

type Message = { id: number; sender_type: 'user' | 'admin'; sender_name: string | null; message: string; media_url: string | null; media_type: string | null; media_name: string | null; created_at: string };
type Ticket = { id: number; ticket_number: string; subject: string; status: string; unread_admin_messages_count?: number; messages?: Message[] };

const SUBJECTS = [
  'Billing & Payment Inquiries',
  'Subscription & Plan Upgrade',
  'Website Publishing & Public URL',
  'AI Page Builder & Editor Assistance',
  'Account & Security',
  'Bug Report / Technical Issue',
  'Feature Request / Feedback',
  'Other / General Complaint',
];

const when = (date: string) => new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Conversation({ id, onClose }: { id: number; onClose: () => void }) {
  const { data, error, loading, reload } = useLoad(() => api<{ ticket: Ticket }>(`/support/tickets/${id}`), String(id));
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const ticket = data?.ticket;

  const send = async () => {
    setBusy(true);
    try {
      await api(`/support/tickets/${id}/messages`, { body: { message: reply.trim() } });
      setReply('');
      await reload();
    } catch (e) {
      showAlert('Reply not sent', e instanceof Error ? e.message : 'Please try again.', undefined, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title={ticket?.subject ?? 'Support request'} onClose={onClose}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {ticket?.messages?.map((m) => {
        const mine = m.sender_type === 'user';
        return (
          <View key={m.id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%', gap: 4, padding: 10, borderRadius: 14, backgroundColor: mine ? S.soft : S.bg }}>
            <Body small bold>
              {mine ? 'You' : (m.sender_name ?? 'PageEngine support')} · {when(m.created_at)}
            </Body>
            <Body>{m.message}</Body>
            {!!m.media_url &&
              (m.media_type?.startsWith('image') ? (
                <Image source={{ uri: m.media_url }} style={{ width: 200, height: 140, borderRadius: 10 }} resizeMode="cover" accessibilityLabel={m.media_name ?? 'Attachment'} />
              ) : (
                <Body small muted>
                  Attachment: {m.media_name ?? 'file'}
                </Body>
              ))}
          </View>
        );
      })}
      {ticket && (
        <>
          {ticket.status === 'closed' && <Note>This request is closed. A reply opens it again.</Note>}
          <Input label="Your reply" value={reply} onChangeText={setReply} multiline maxLength={5000} />
          <Row>
            <Btn title="Refresh" icon="refresh-cw" onPress={reload} />
            <Btn title="Send" icon="send" kind="primary" busy={busy} disabled={!reply.trim()} onPress={send} />
          </Row>
        </>
      )}
    </Sheet>
  );
}

export default function Support() {
  const { data, error, loading, reload } = useLoad(() => api<{ tickets: Ticket[] }>('/support/tickets?status=all'));
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [legal, setLegal] = useState<LegalDoc | null>(null);

  const create = async () => {
    setBusy(true);
    setFailure('');
    try {
      const res = await api<{ ticket: Ticket }>('/support/tickets', { body: { subject, category: subject, message: message.trim() } });
      setMessage('');
      setCreating(false);
      setOpen(res.ticket.id);
      reload();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : 'Could not send. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Help and support" back onRefresh={reload} refreshing={loading && !!data}>
      {creating ? (
        <Card title="New request" icon="edit-3">
          <Body bold>Subject</Body>
          <Row>
            {SUBJECTS.map((s) => (
              <Chip key={s} label={s} selected={s === subject} onPress={() => setSubject(s)} />
            ))}
          </Row>
          <Input label="Message" placeholder="Tell us what happened" value={message} onChangeText={setMessage} multiline maxLength={5000} />
          {!!failure && <Note tone="error">{failure}</Note>}
          <Row>
            <Btn title="Cancel" onPress={() => setCreating(false)} />
            <Btn title="Send" icon="send" kind="primary" busy={busy} disabled={!message.trim()} onPress={create} />
          </Row>
        </Card>
      ) : (
        <Btn title="New support request" icon="plus" kind="primary" onPress={() => setCreating(true)} />
      )}

      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && (
        <Card title="Your requests" icon="message-square">
          {data.tickets.length === 0 && <Body muted>No requests yet.</Body>}
          {data.tickets.map((t) => (
            <View key={t.id} style={{ gap: 4 }}>
              <Body bold>{t.subject}</Body>
              <Body small muted>
                {t.ticket_number} · {t.status.replace(/_/g, ' ')}
                {t.unread_admin_messages_count ? ` · ${t.unread_admin_messages_count} new` : ''}
              </Body>
              <Btn title="Open" icon="message-circle" label={`Open ${t.subject}`} onPress={() => setOpen(t.id)} />
            </View>
          ))}
        </Card>
      )}

      <Card title="Legal" icon="file-text">
        <Row>
          <Btn title="Terms" onPress={() => setLegal('terms')} />
          <Btn title="Privacy Policy" onPress={() => setLegal('privacy')} />
        </Row>
      </Card>

      {open !== null && (
        <Conversation
          id={open}
          onClose={() => {
            setOpen(null);
            reload();
          }}
        />
      )}
      <LegalModal doc={legal} onClose={() => setLegal(null)} />
    </Screen>
  );
}
