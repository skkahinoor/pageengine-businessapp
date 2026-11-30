import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { useAuth } from '../../../auth';
import { businessApi, openSite, sectionsFor, websiteUrl } from '../../../business/data';
import { Menu, Numbers } from '../../../business/parts';
import { billingApi } from '../../../common';
import { FONT } from '../../../theme';
import { Body, Btn, Card, Gate, Row, S, Screen } from '../../../ui';
import { useLoad } from '../../../useLoad';

export default function BusinessHome() {
  const { user } = useAuth();
  const dashboard = useLoad(() => businessApi.dashboard());
  const billing = useLoad(() => billingApi());
  const credits = useLoad(() => businessApi.credits());

  const data = dashboard.data;
  const subscription = billing.data?.subscription;
  const websites = data?.pages ?? [];
  const live = websites.filter((page) => page.status === 'published').length;
  const category = websites[0]?.business_category;

  const reload = () => {
    dashboard.reload();
    billing.reload();
    credits.reload();
  };

  return (
    <Screen
      title={`Hi ${user?.name.split(' ')[0] ?? ''}`}
      subtitle={user?.business_name ?? 'Your business dashboard'}
      onRefresh={reload}
      refreshing={dashboard.loading && !!data}>
      <Gate loading={dashboard.loading} error={dashboard.error} retry={reload} ready={!!data} />

      {data && (
        <>
          <Numbers
            items={[
              ['Websites', String(data.websites_count)],
              ['Live', String(live)],
              ['Views', String(Number(data.stats.total_views) || 0)],
            ]}
          />

          {subscription && (
            <Card tone="lime">
              <Body small bold>
                Current plan
              </Body>
              <Text style={{ fontFamily: FONT.extrabold, fontSize: 22, color: S.ink }}>
                {subscription.is_pro ? subscription.plan_name : 'Starter Free'}
              </Text>
              <Body small>
                {!subscription.is_pro
                  ? 'Free forever.'
                  : `${subscription.auto_renew ? 'Renews on' : 'Expires on'} ${subscription.expires_at_formatted ?? '—'}`}
              </Body>
              <Body small bold>
                Credits: {credits.data?.credit_balance ?? '—'}
              </Body>
              <Row>
                <Btn title={subscription.is_pro ? 'Manage plan' : 'Upgrade'} icon="zap" onPress={() => router.push('/business/billing')} />
                <Btn title="Credits" icon="database" onPress={() => router.push('/business/credits')} />
              </Row>
            </Card>
          )}

          {websites.length === 0 ? (
            <Card title="Create your website" icon="plus-circle">
              <Body muted>Pick a template, add your business details and AI writes the first draft. This opens on pageengine.in.</Body>
              <Btn title="Create website" icon="external-link" kind="primary" onPress={() => openSite('/pages/create')} />
            </Card>
          ) : (
            <Card title="Your websites" icon="globe">
              {websites.slice(0, 3).map((page) => (
                <View key={page.id} style={{ gap: 4 }}>
                  <Body bold>{page.business_name ?? page.slug}</Body>
                  <Body small muted>
                    {page.status === 'published' ? websiteUrl(page.slug) : 'Draft'} · {page.views_count} views
                  </Body>
                </View>
              ))}
              <Btn title="All websites" icon="arrow-right" onPress={() => router.navigate('/business/websites')} />
            </Card>
          )}

          <Menu
            items={[
              ...(websites.length
                ? [{ icon: 'package' as const, title: category ? `Manage ${sectionsFor(category.slug)[0].label.toLowerCase()}` : 'Manage content', hint: 'What your website shows', onPress: () => router.navigate('/business/manage') }]
                : []),
              { icon: 'inbox', title: 'Enquiries', hint: 'Messages from your website', onPress: () => router.navigate('/business/enquiries') },
              { icon: 'bar-chart-2', title: 'Analytics', hint: 'Views, devices and sources', onPress: () => router.push('/business/analytics') },
              { icon: 'plus-circle', title: 'Create website', hint: 'Opens on the website', onPress: () => openSite('/pages/create') },
              { icon: 'layout', title: 'Templates', hint: 'Opens on the website', onPress: () => openSite('/templates') },
              { icon: 'at-sign', title: 'Custom domain', hint: 'Opens on the website', onPress: () => openSite('/domains') },
            ]}
          />
        </>
      )}
    </Screen>
  );
}
