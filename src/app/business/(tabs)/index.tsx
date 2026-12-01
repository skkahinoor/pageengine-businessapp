import { router } from 'expo-router';
import { Text } from 'react-native';

import { useAuth } from '../../../auth';
import { businessApi, openCreate, openEditor, openTemplates, sectionsFor, websiteUrl } from '../../../business/data';
import { Menu, Numbers } from '../../../business/parts';
import { ProfileProgress, profileApi } from '../../../business/profile';
import { useActiveWebsite, WebsiteSwitcher } from '../../../business/websites';
import { billingApi } from '../../../common';
import { FONT } from '../../../theme';
import { Body, Btn, Card, Gate, Row, S, Screen } from '../../../ui';
import { useLoad } from '../../../useLoad';

export default function BusinessHome() {
  const { user } = useAuth();
  const dashboard = useLoad(() => businessApi.dashboard());
  const billing = useLoad(() => billingApi());
  const credits = useLoad(() => businessApi.credits());
  const profile = useLoad(() => profileApi.get());

  const data = dashboard.data;
  const subscription = billing.data?.subscription;
  const websites = data?.pages ?? [];
  const website = useActiveWebsite(data?.pages);
  const pages = website ? [website, ...(website.sub_pages ?? [])] : [];
  const live = pages.filter((page) => page.status === 'published').length;
  const views = pages.reduce((total, page) => total + (Number(page.views_count) || 0), 0);
  const category = website?.business_category;

  const reload = () => {
    dashboard.reload();
    billing.reload();
    credits.reload();
    profile.reload();
  };

  return (
    <Screen
      title={`Hi ${user?.name.split(' ')[0] ?? ''}`}
      subtitle={user?.business_name ?? 'Your business dashboard'}
      onRefresh={reload}
      refreshing={dashboard.loading && !!data}>
      <Gate loading={dashboard.loading} error={dashboard.error} retry={reload} ready={!!data} />
      {profile.data && <ProfileProgress user={profile.data.user} />}

      {data && (
        <>
          {website && (
            <>
              <WebsiteSwitcher websites={websites} active={website} canCreate={data.can_create_website} />
              <Numbers
                items={[
                  ['Views', String(views)],
                  ['Pages', String(pages.length)],
                  ['Live pages', String(live)],
                ]}
              />
            </>
          )}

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

          {!website ? (
            <Card title="Create your website" icon="plus-circle">
              <Body muted>Pick a template, add your business details and AI writes the first draft.</Body>
              <Btn title="Create website" icon="plus" kind="primary" onPress={() => openCreate()} />
            </Card>
          ) : (
            <Card title="This website" icon="globe">
              <Body small muted>
                {website.status === 'published' ? websiteUrl(website.slug) : 'Draft. Publish it to share the link.'}
              </Body>
              <Row>
                <Btn title="Edit website" icon="edit-2" kind="primary" onPress={() => openEditor(website.id)} />
                <Btn title="All websites" icon="arrow-right" onPress={() => router.navigate('/business/websites')} />
              </Row>
            </Card>
          )}

          <Menu
            items={[
              ...(websites.length
                ? [{ icon: 'package' as const, title: category ? `Manage ${sectionsFor(category.slug)[0].label.toLowerCase()}` : 'Manage content', hint: 'What your website shows', onPress: () => router.navigate('/business/manage') }]
                : []),
              { icon: 'inbox', title: 'Enquiries', hint: 'Messages from your website', onPress: () => router.navigate('/business/enquiries') },
              { icon: 'bar-chart-2', title: 'Analytics', hint: 'Views, devices and sources', onPress: () => router.push('/business/analytics') },
              { icon: 'plus-circle', title: 'Create website', hint: 'Template and AI draft', onPress: () => openCreate() },
              { icon: 'layout', title: 'Templates', hint: 'See all designs', onPress: () => openTemplates() },
              { icon: 'at-sign', title: 'Custom domain', hint: 'Use your own address', onPress: () => router.push('/business/domain') },
            ]}
          />
        </>
      )}
    </Screen>
  );
}
