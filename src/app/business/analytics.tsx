import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { businessApi } from '../../business/data';
import { Numbers } from '../../business/parts';
import { useActiveWebsite, WebsiteSwitcher } from '../../business/websites';
import { billingApi } from '../../common';
import { Body, Btn, Card, Chip, Gate, Row, S, Screen, type IconName } from '../../ui';
import { useLoad } from '../../useLoad';

const RANGES = [
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['all', 'All time'],
];

function Bar({ label, value, share }: { label: string; value: string; share: number }) {
  return (
    <View style={{ gap: 4 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Body small>{label}</Body>
        <Body small bold>
          {value}
        </Body>
      </Row>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: S.soft }}>
        <View style={{ height: 8, borderRadius: 4, width: `${Math.min(100, share)}%`, backgroundColor: S.green }} />
      </View>
    </View>
  );
}

const percent = (share: string) => parseInt(share, 10) || 0;

// The same numbers and the same free and paid parts as pageengine.in/analytics
export default function Analytics() {
  const [range, setRange] = useState('7d');
  const dashboard = useLoad(() => businessApi.dashboard());
  const website = useActiveWebsite(dashboard.data?.pages);
  const { data, error, loading, reload } = useLoad(
    // nothing is asked until it is known which website is open
    () => (website ? businessApi.analytics(range, website.id) : Promise.resolve(undefined)),
    `${range}-${website?.id ?? 0}`,
  );
  const billing = useLoad(() => billingApi());
  const paid = Boolean(billing.data?.subscription.is_pro);

  const most = Math.max(1, ...(data?.trends.map((day) => day.views) ?? []));
  const seen = data?.stats.period_views ?? 0;

  /** A paid part: its contents, a lock, or an honest "nothing recorded". */
  const section = (title: string, icon: IconName, empty: boolean, children: React.ReactNode) => (
    <Card title={title} icon={icon}>
      {!paid ? (
        <>
          <Body muted>This is part of the paid plan.</Body>
          <Btn title="View plans" icon="lock" onPress={() => router.push('/business/billing')} />
        </>
      ) : empty ? (
        <Body muted>Nothing recorded for these days.</Body>
      ) : (
        children
      )}
    </Card>
  );

  return (
    <Screen title="Analytics" back onRefresh={reload} refreshing={loading && !!data}>
      {dashboard.data && website && <WebsiteSwitcher websites={dashboard.data.pages} active={website} canCreate={dashboard.data.can_create_website} />}
      {dashboard.data && !website && <Gate loading={false} error="Create your website first." retry={dashboard.reload} ready={false} />}
      <Row>
        {RANGES.map(([id, label]) => (
          <Chip key={id} label={label} selected={range === id} onPress={() => setRange(id)} />
        ))}
      </Row>
      {(website || !dashboard.data) && <Gate loading={loading || !website} error={dashboard.error || error} retry={() => (website ? reload() : dashboard.reload())} ready={!!data} />}

      {data && (
        <>
          <Numbers
            items={[
              ['Views, all time', String(data.stats.total_views)],
              ['Views', String(seen)],
              ['Visitors', String(data.stats.period_visitors ?? 0)],
            ]}
          />
          <Body small muted>
            {data.stats.published_pages} of {data.stats.total_pages} pages published. Your own visits are not counted.
          </Body>

          {section(
            'Views by day',
            'bar-chart-2',
            seen === 0,
            // only days with a visit are listed, so a long period stays readable
            data.trends.filter((day) => range === '7d' || day.views > 0).map((day) => <Bar key={day.date} label={day.name} value={String(day.views)} share={(day.views / most) * 100} />),
          )}

          <Card title="Devices" icon="smartphone">
            {seen === 0 ? (
              <Body muted>Nothing recorded for these days.</Body>
            ) : (
              data.devices.map((device) => <Bar key={device.name} label={device.name} value={`${device.value}%`} share={device.value} />)
            )}
          </Card>

          {section(
            'Where visitors came from',
            'compass',
            seen === 0,
            data.channels.map((channel) => <Bar key={channel.source} label={channel.source} value={`${channel.visitors} (${channel.share})`} share={percent(channel.share)} />),
          )}

          {section(
            'Countries',
            'globe',
            !data.countries?.length,
            data.countries?.map((item) => <Bar key={item.code} label={`${item.flag} ${item.country}`} value={`${item.visitors} (${item.share})`} share={percent(item.share)} />),
          )}

          {section(
            'Cities',
            'map-pin',
            !data.locations?.length,
            data.locations?.map((item) => (
              <Bar key={`${item.city}-${item.region}-${item.country}`} label={[item.city, item.region, item.country].filter(Boolean).join(', ')} value={`${item.visitors} (${item.share})`} share={percent(item.share)} />
            )),
          )}

          <Card title="Views by page, all time" icon="file-text">
            {data.pages.length === 0 && <Body muted>No pages yet.</Body>}
            {data.pages.map((page) => (
              <Row key={page.id} style={{ justifyContent: 'space-between' }}>
                <Body>{page.business_name ?? page.slug}</Body>
                <Body bold>{page.views_count}</Body>
              </Row>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
