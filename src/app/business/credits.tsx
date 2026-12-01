import { businessApi } from '../../business/data';
import { Numbers } from '../../business/parts';
import { Body, Btn, Card, Gate, Screen } from '../../ui';
import { useLoad } from '../../useLoad';
import { openPayment } from '../../web';

// Buying credits is on the website: the payment checkout cannot run inside Expo Go
export default function Credits() {
  const balance = useLoad(() => businessApi.credits());
  const history = useLoad(() => businessApi.creditHistory());
  const reload = () => {
    balance.reload();
    history.reload();
  };

  return (
    <Screen title="Credits Wallet" back onRefresh={reload} refreshing={balance.loading && !!balance.data}>
      <Gate loading={balance.loading} error={balance.error} retry={reload} ready={!!balance.data} />
      {balance.data && (
        <>
          <Numbers
            items={[
              ['Balance', String(balance.data.credit_balance)],
              ['Added', String(balance.data.total_credited)],
              ['Used', String(balance.data.total_debited)],
            ]}
          />
          <Btn title="Buy credits on website" icon="external-link" kind="primary" onPress={() => openPayment('/credits')} />
          <Body small muted center>
            1 credit = ₹1. When you come back, pull down to refresh.
          </Body>
          <Card title="History" icon="list">
            {history.data?.data.length === 0 && <Body muted>No entries yet.</Body>}
            {history.data?.data.map((entry) => (
              <Body key={entry.id} small>
                {new Date(entry.created_at).toLocaleDateString('en-IN')} · {entry.type === 'credit' ? '+' : '−'}
                {entry.amount} · {entry.description ?? ''}
              </Body>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
