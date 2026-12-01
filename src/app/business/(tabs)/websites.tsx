import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Share, View } from 'react-native';

import { showAlert } from '../../../alert';
import { businessApi, openCreate, openEditor, websiteUrl, type Website } from '../../../business/data';
import { useAction } from '../../../business/parts';
import { chooseWebsite, useActiveWebsite } from '../../../business/websites';
import { Body, Btn, Card, Gate, Note, Row, Screen } from '../../../ui';
import { useLoad } from '../../../useLoad';

export default function Websites() {
  const { data, error, loading, reload } = useLoad(() => businessApi.dashboard());
  const { busy, run } = useAction(reload);
  const active = useActiveWebsite(data?.pages);

  const remove = (page: Website) =>
    showAlert(`Delete "${page.business_name ?? page.slug}"?`, 'The website and its pages will be removed. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(`delete-${page.id}`, () => businessApi.remove(page.id)) },
    ]);

  return (
    <Screen title="Websites" subtitle={data ? `${data.websites_count} of ${data.subscription.website_limit} used` : undefined} onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />

      {data && (
        <>
          <Btn title="Create website" icon="plus" kind="primary" disabled={!data.can_create_website} onPress={() => openCreate()} />
          {!data.can_create_website && (
            <>
              <Note tone="warn">Your plan has no website left. Upgrade to create more.</Note>
              <Btn title="View plans" icon="zap" onPress={() => router.push('/business/billing')} />
            </>
          )}
          {data.pages.length === 0 && (
            <Card>
              <Body muted center>
                No website yet.
              </Body>
            </Card>
          )}
        </>
      )}

      {data?.pages.map((page) => {
        const published = page.status === 'published';
        const url = websiteUrl(page.slug);
        return (
          <Card key={page.id} title={page.business_name ?? page.slug} icon="globe">
            {data.pages.length > 1 &&
              (page.id === active?.id ? (
                <Note>Active website: the dashboard and other screens show its data.</Note>
              ) : (
                <Btn title="Switch to this website" icon="repeat" onPress={() => chooseWebsite(page.id)} />
              ))}
            <Body small bold>
              {published ? 'Published' : 'Draft'} · {page.views_count} views{page.template ? ` · ${page.template.name}` : ''}
            </Body>
            <Body small muted>
              {url}
            </Body>
            {page.is_locked && <Note tone="warn">{page.lock_message ?? 'This website is locked on your plan.'}</Note>}
            <Row>
              <Btn title="Edit" icon="edit-2" kind="primary" onPress={() => openEditor(page.id)} />
              <Btn
                title={published ? 'Unpublish' : 'Publish'}
                busy={busy === `status-${page.id}`}
                disabled={!!busy}
                onPress={() => run(`status-${page.id}`, () => businessApi.setStatus(page.id, published ? 'draft' : 'published'))}
              />
            </Row>
            <Row>
              <Btn title="View" icon="eye" disabled={!published} onPress={() => Linking.openURL(url)} />
              <Btn icon="copy" label="Copy link" onPress={() => Clipboard.setStringAsync(url).then(() => showAlert('Link copied', undefined, undefined, 'success'))} />
              <Btn icon="share-2" label="Share link" onPress={() => Share.share({ message: url })} />
              <Btn icon="trash-2" kind="danger" label={`Delete ${page.business_name}`} disabled={!!busy} onPress={() => remove(page)} />
            </Row>
            {!!page.sub_pages?.length && (
              <View style={{ gap: 6 }}>
                <Body small bold>
                  Pages
                </Body>
                {page.sub_pages.map((sub) => (
                  <Btn key={sub.id} title={`${sub.title ?? sub.slug}${sub.status === 'published' ? '' : ' (draft)'}`} icon="file" onPress={() => openEditor(sub.id)} />
                ))}
              </View>
            )}
          </Card>
        );
      })}

      {!!data?.pages.length && (
        <Body small muted center>
          Payments for plans and credits are made on pageengine.in.
        </Body>
      )}
    </Screen>
  );
}
