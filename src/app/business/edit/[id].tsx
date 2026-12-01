import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { showAlert } from '../../../alert';
import { builderApi, catalogFor, type SitePage } from '../../../builder/api';
import { builderToContent, contentToBuilder, type CatalogContextData } from '../../../builder/migrate';
import { Preview } from '../../../builder/Preview';
import { PropsForm, type Data } from '../../../builder/PropsForm';
import { FONT_OPTIONS, HEADING_WEIGHTS, THEMES } from '../../../builder/themes';
import { createSection, createSectionId, defaultPropsFor, SECTION_META, type BuilderDocument, type BuilderSection, type SectionType } from '../../../builder/types';
import { websiteUrl } from '../../../business/data';
import { useAction } from '../../../business/parts';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Screen, Sheet, type IconName } from '../../../ui';
import { useLoad } from '../../../useLoad';

type Tab = 'content' | 'preview' | 'design' | 'pages' | 'settings';
/** What the open sheet edits: a section by id, or one of the page-wide parts. */
type Target = { kind: 'section'; id: string } | { kind: 'nav' | 'footer' | 'announcement' };

const TABS: { key: Tab; label: string }[] = [
  { key: 'content', label: 'Content' },
  { key: 'preview', label: 'Preview' },
  { key: 'design', label: 'Design' },
  { key: 'pages', label: 'Pages' },
  { key: 'settings', label: 'Settings' },
];
const PART_NAMES = { nav: 'Header and menu', footer: 'Footer', announcement: 'Promotion bar' };
const BACKGROUNDS = ['default', 'muted', 'accent', 'dark'] as const;
const PADDINGS = ['compact', 'normal', 'spacious'] as const;
const AI_COST = 5;

function IconButton({ icon, name, onPress, disabled }: { icon: IconName; name: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: S.soft, opacity: disabled ? 0.35 : 1 }}>
      <Feather name={icon} size={18} color={icon === 'trash-2' ? S.danger : S.ink} />
    </Pressable>
  );
}

function Editor({ initial, catalog, reloadPage }: { initial: SitePage; catalog: CatalogContextData | null; reloadPage: () => void }) {
  const navigation = useNavigation();
  const template = initial.template?.slug ?? null;
  const isSub = initial.parent_id !== null;
  const businessName = initial.business_name ?? undefined;
  const toDoc = (content: SitePage['generated_content']) => contentToBuilder(content, template, businessName, isSub ? null : catalog, isSub);

  const [page, setPage] = useState(initial);
  const [doc, setDoc] = useState<BuilderDocument>(() => toDoc(initial.generated_content));
  const [saved, setSaved] = useState(() => JSON.stringify(doc));
  const [history, setHistory] = useState<BuilderDocument[]>([]);
  const [future, setFuture] = useState<BuilderDocument[]>([]);
  const [tab, setTab] = useState<Tab>('content');
  const [target, setTarget] = useState<Target | null>(null);
  const [adding, setAdding] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [aiNote, setAiNote] = useState<{ text: string; error?: boolean } | null>(null);
  const { busy, run } = useAction();

  const dirty = JSON.stringify(doc) !== saved;
  const published = page.status === 'published';
  const locked = Boolean(page.is_locked);
  const url = websiteUrl(page.slug);

  usePreventRemove(dirty, ({ data }) => {
    showAlert('Unsaved changes', 'They will be lost if you leave.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  /** Every change goes through here, so it can be undone. */
  const change = (next: BuilderDocument) => {
    setHistory((h) => [...h.slice(-30), doc]);
    setFuture([]);
    setDoc(next);
  };
  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory(history.slice(0, -1));
    setFuture([doc, ...future]);
    setDoc(previous);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setHistory([...history, doc]);
    setDoc(next);
  };

  const sections = doc.sections;
  const setSections = (next: BuilderSection[]) => change({ ...doc, sections: next });
  const patchSection = (id: string, props: object) =>
    setSections(sections.map((s) => (s.id === id ? ({ ...s, props: { ...s.props, ...props } } as BuilderSection) : s)));
  const move = (index: number, step: number) => {
    const next = [...sections];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setSections(next);
  };

  const persist = async () => {
    await builderApi.saveContent(page.id, builderToContent(doc));
    setSaved(JSON.stringify(doc));
  };
  const save = () => run('save', persist);
  const publish = () =>
    run('publish', async () => {
      if (!published && dirty) await persist();
      const status = published ? 'draft' : 'published';
      await builderApi.setStatus(page.id, status);
      setPage({ ...page, status });
      showAlert(published ? 'Unpublished' : 'Published', published ? 'Your website is a draft again.' : url, undefined, 'success');
    });

  const section = target?.kind === 'section' ? sections.find((s) => s.id === target.id) : undefined;
  const part = target && target.kind !== 'section' ? target.kind : null;
  const targetName = section ? SECTION_META[section.type].label : part ? PART_NAMES[part] : '';

  const close = () => {
    setTarget(null);
    setPrompt('');
    setAiNote(null);
  };

  /** AI rewrites one section on the server, which holds the key and takes the credits. */
  const askAi = () =>
    showAlert('Rewrite with AI?', `This uses ${AI_COST} credits.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Rewrite',
        onPress: () =>
          run('ai', async () => {
            setAiNote(null);
            try {
              // the server works on the saved page, so save first
              if (dirty) await persist();
              const current = section ? section.props : (doc.announcement ?? {});
              const res = await builderApi.regenerateSection({
                page_id: page.id,
                section_id: section ? section.id : '__announcement__',
                section_type: section ? section.type : 'announcement',
                prompt: prompt.trim(),
                current_props: current,
              });
              if (!res.success) throw new Error(res.message);
              const next: BuilderDocument = section
                ? { ...doc, sections: sections.map((s) => (s.id === section.id ? ({ ...s, props: res.updated_props } as unknown as BuilderSection) : s)) }
                : { ...doc, announcement: { ...doc.announcement, ...res.updated_props } };
              change(next);
              // the server has already saved this change
              setSaved(JSON.stringify(next));
              setPrompt('');
              setAiNote({
                text: `Updated by AI. ${AI_COST} credits used, ${res.credit_balance} left.${res.dashboard_content_kept ? ' Products, courses and other dashboard content can only be edited from Manage.' : ''}`,
              });
            } catch (e) {
              const message = e instanceof Error ? e.message : '';
              setAiNote({ error: true, text: /gemini|google|curl|http|model/i.test(message) || !message ? 'AI is busy right now. Please try again in a moment.' : message });
            }
          }),
      },
    ]);

  const buildWithAi = () =>
    run('build', async () => {
      const res = await builderApi.buildPageWithAi(page.id);
      if (!res.success) throw new Error(res.message);
      const next = toDoc(res.page.generated_content);
      setDoc(next);
      setSaved(JSON.stringify(next));
    });

  const row = (title: string, hint: string, onPress: () => void) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Body bold>{title}</Body>
          <Body small muted>
            {hint}
          </Body>
        </View>
        <Feather name="chevron-right" size={20} color={S.muted} />
      </Row>
    </Pressable>
  );

  const footer = (
    <>
      <IconButton icon="corner-up-left" name="Undo" disabled={!history.length} onPress={undo} />
      <IconButton icon="corner-up-right" name="Redo" disabled={!future.length} onPress={redo} />
      <Btn title={dirty ? 'Save' : 'Saved'} icon="save" kind="primary" busy={busy === 'save'} disabled={!dirty || locked || !!busy} onPress={save} />
      <Btn title={published ? 'Unpublish' : 'Publish'} busy={busy === 'publish'} disabled={locked || !!busy} onPress={publish} />
    </>
  );

  return (
    <Screen title={page.title} subtitle={`${published ? 'Published' : 'Draft'} · ${businessName ?? ''}`} back footer={footer}>
      {locked && (
        <>
          <Note tone="warn">{page.lock_message ?? 'This website is locked on your plan.'}</Note>
          <Btn title="View plans" icon="zap" onPress={() => router.push('/business/billing')} />
        </>
      )}
      <Row>
        {TABS.map((item) => (
          <Chip key={item.key} label={item.label} selected={tab === item.key} onPress={() => setTab(item.key)} />
        ))}
      </Row>

      {tab === 'content' && (
        <>
          {isSub && sections.length === 0 && (
            <Card title="This page is empty" icon="zap">
              <Body muted>AI can build it from your business details, or add sections yourself.</Body>
              <Btn title="Build this page with AI" icon="zap" kind="primary" busy={busy === 'build'} onPress={buildWithAi} />
            </Card>
          )}
          <Card>
            {row('Header and menu', 'Logo, links and main button', () => setTarget({ kind: 'nav' }))}
            {row('Promotion bar', doc.announcement?.enabled ? 'On' : 'Off', () => setTarget({ kind: 'announcement' }))}
          </Card>

          {sections.map((s, index) => {
            const props = s.props as unknown as Data;
            return (
              <Card key={s.id}>
                {row(
                  `${SECTION_META[s.type].label}${props.hidden ? ' (hidden)' : ''}`,
                  String(props.headline ?? props.heading ?? props.text ?? SECTION_META[s.type].description),
                  () => setTarget({ kind: 'section', id: s.id }),
                )}
                <Row>
                  <IconButton icon="arrow-up" name="Move up" disabled={index === 0} onPress={() => move(index, -1)} />
                  <IconButton icon="arrow-down" name="Move down" disabled={index === sections.length - 1} onPress={() => move(index, 1)} />
                  <IconButton icon={props.hidden ? 'eye-off' : 'eye'} name={props.hidden ? 'Show' : 'Hide'} onPress={() => patchSection(s.id, { hidden: !props.hidden })} />
                  <IconButton
                    icon="copy"
                    name="Duplicate"
                    onPress={() => setSections([...sections.slice(0, index + 1), { ...(JSON.parse(JSON.stringify(s)) as BuilderSection), id: createSectionId() }, ...sections.slice(index + 1)])}
                  />
                  <IconButton
                    icon="trash-2"
                    name="Delete"
                    onPress={() =>
                      showAlert(`Delete ${SECTION_META[s.type].label}?`, 'You can undo this.', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => setSections(sections.filter((x) => x.id !== s.id)) },
                      ])
                    }
                  />
                </Row>
              </Card>
            );
          })}

          <Btn title="Add section" icon="plus" kind="primary" onPress={() => setAdding(true)} />
          <Card>{row('Footer', 'Bottom of every page', () => setTarget({ kind: 'footer' }))}</Card>
        </>
      )}

      {tab === 'preview' && (
        <>
          <View style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: S.border }}>
            <Preview doc={doc} />
          </View>
          <Body small muted center>
            Your content and colours in app form. The published website also has its fonts and animations.
          </Body>
        </>
      )}

      {tab === 'design' && (
        <>
          <Card title="Colour theme" icon="droplet">
            <Row>
              {Object.values(THEMES).map((theme) => (
                <Chip key={theme.id} label={theme.label} selected={doc.theme === theme.id} onPress={() => change({ ...doc, theme: theme.id })} />
              ))}
            </Row>
          </Card>
          {(['headingFont', 'bodyFont'] as const).map((key) => (
            <Card key={key} title={key === 'headingFont' ? 'Heading font' : 'Body font'} icon="type">
              <Row>
                {FONT_OPTIONS.map((font) => (
                  <Chip
                    key={font.family}
                    label={font.family}
                    selected={doc.typography?.[key] === font.value}
                    onPress={() => change({ ...doc, typography: { ...doc.typography, [key]: font.value } })}
                  />
                ))}
              </Row>
            </Card>
          ))}
          <Card title="Heading weight" icon="bold">
            <Row>
              {HEADING_WEIGHTS.map((weight) => (
                <Chip
                  key={weight.value}
                  label={weight.label}
                  selected={doc.typography?.headingWeight === weight.value}
                  onPress={() => change({ ...doc, typography: { ...doc.typography, headingWeight: weight.value } })}
                />
              ))}
            </Row>
          </Card>
          <TemplateSwitch page={page} dirty={dirty} persist={persist} onSwitched={reloadPage} />
        </>
      )}

      {tab === 'pages' && <PagesTab page={page} dirty={dirty} />}
      {tab === 'settings' && <SettingsTab page={page} url={url} onChanged={(next) => setPage({ ...page, ...next })} />}

      {adding && (
        <Sheet title="Add a section" onClose={() => setAdding(false)}>
          {(Object.keys(SECTION_META) as SectionType[]).map((type) => (
            <View key={type}>
              {row(SECTION_META[type].label, SECTION_META[type].description, () => {
                const added = createSection(type);
                setSections([...sections, added]);
                setAdding(false);
                setTarget({ kind: 'section', id: added.id });
              })}
            </View>
          ))}
        </Sheet>
      )}

      {target && (
        <Sheet title={targetName} onClose={close}>
          {part !== 'nav' && part !== 'footer' && (
            <Card title="AI builder" icon="zap" tone="lime">
              <Input label="What should change?" placeholder="e.g. Make the headline about our festive offer" value={prompt} onChangeText={setPrompt} multiline maxLength={2000} />
              <Btn title={`Rewrite with AI (${AI_COST} credits)`} icon="zap" kind="primary" busy={busy === 'ai'} disabled={prompt.trim().length < 2 || locked || !!busy} onPress={askAi} />
              {aiNote && <Note tone={aiNote.error ? 'error' : 'info'}>{aiNote.text}</Note>}
              <Btn
                title="Buy credits"
                icon="database"
                onPress={() => {
                  close();
                  router.push('/business/credits');
                }}
              />
            </Card>
          )}

          {section && (
            <>
              <PropsForm
                key={section.id}
                value={section.props as unknown as Data}
                shape={defaultPropsFor(section.type) as unknown as Data}
                onChange={(props) => patchSection(section.id, props)}
              />
              <Body bold>Background</Body>
              <Row>
                {BACKGROUNDS.map((value) => (
                  <Chip key={value} label={value} selected={(section.props.bgStyle ?? 'default') === value} onPress={() => patchSection(section.id, { bgStyle: value })} />
                ))}
              </Row>
              <Body bold>Spacing</Body>
              <Row>
                {PADDINGS.map((value) => (
                  <Chip key={value} label={value} selected={(section.props.padding ?? 'normal') === value} onPress={() => patchSection(section.id, { padding: value })} />
                ))}
              </Row>
            </>
          )}
          {part === 'nav' && (
            <PropsForm value={(doc.nav ?? { links: [] }) as unknown as Data} shape={{ brandText: '', logoImage: '', links: [{ label: '', url: '' }], ctaText: '', ctaUrl: '' }} onChange={(nav) => change({ ...doc, nav: nav as unknown as BuilderDocument['nav'] })} />
          )}
          {part === 'footer' && (
            <PropsForm value={(doc.footer ?? {}) as unknown as Data} shape={{ brandText: '', tagline: '', copyrightText: '' }} onChange={(next) => change({ ...doc, footer: next as unknown as BuilderDocument['footer'] })} />
          )}
          {part === 'announcement' && (
            <PropsForm value={(doc.announcement ?? {}) as unknown as Data} shape={{ enabled: false, badge: '', text: '' }} onChange={(next) => change({ ...doc, announcement: next as unknown as BuilderDocument['announcement'] })} />
          )}
          <Btn title="Done" icon="check" kind="primary" onPress={close} />
        </Sheet>
      )}
    </Screen>
  );
}

function TemplateSwitch({ page, dirty, persist, onSwitched }: { page: SitePage; dirty: boolean; persist: () => Promise<void>; onSwitched: () => void }) {
  const { data } = useLoad(() => builderApi.templates());
  const { busy, run } = useAction();
  // only designs of this website's business category
  const category = data?.data.find((t) => t.id === page.template?.id)?.business_category_id ?? page.business_category?.id;
  const options = data?.data.filter((t) => t.business_category_id === category) ?? [];

  const pick = (id: number, name: string) =>
    showAlert(`Switch to ${name}?`, 'The design changes for every page of this website. Your changes are saved first.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Switch',
        onPress: () =>
          run(`switch-${id}`, async () => {
            if (dirty) await persist();
            await builderApi.switchTemplate(page.id, id);
            onSwitched();
          }),
      },
    ]);

  return (
    <Card title="Design template" icon="layout">
      {options.map((t) => (
        <Btn
          key={t.id}
          title={t.id === page.template?.id ? `${t.name} (current)` : t.name}
          icon={t.id === page.template?.id ? 'check' : undefined}
          busy={busy === `switch-${t.id}`}
          disabled={t.id === page.template?.id || !!busy || page.is_locked}
          onPress={() => pick(t.id, t.name)}
        />
      ))}
    </Card>
  );
}

function PagesTab({ page, dirty }: { page: SitePage; dirty: boolean }) {
  const { data, error, loading, reload } = useLoad(() => builderApi.sitePages(page.id), String(page.id));
  const { busy, run } = useAction(reload);
  const [name, setName] = useState('');
  // Follows the name until the owner types an address of their own
  const [address, setAddress] = useState<string | null>(null);
  const rootId = page.parent_id ?? page.id;
  const rootSlug = data?.pages.find((item) => item.id === rootId)?.slug ?? page.slug.split('/')[0];
  const toAddress = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 60);
  const slug = (address ?? toAddress(name)).replace(/-+$/, '');

  const open = (id: number) => {
    if (id === page.id) return;
    if (dirty) return showAlert('Save first', 'Save your changes before opening another page.');
    router.replace({ pathname: '/business/edit/[id]', params: { id: String(id) } });
  };

  return (
    <>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && (
        <>
          <Body small muted>
            {data.total_pages} of {data.page_allow} pages used.
          </Body>
          {data.pages.map((item) => (
            <Card key={item.id} title={item.title} icon="file-text">
              <Body small muted>
                /{item.slug} · {item.status}
              </Body>
              <Row>
                <Btn title={item.id === page.id ? 'Editing now' : 'Edit'} icon="edit-2" kind="primary" disabled={item.id === page.id} onPress={() => open(item.id)} />
                {item.parent_id !== null && item.id !== page.id && (
                  <Btn
                    icon="trash-2"
                    kind="danger"
                    label={`Delete ${item.title}`}
                    disabled={!!busy}
                    onPress={() =>
                      showAlert(`Delete ${item.title}?`, 'This cannot be undone.', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => run('delete', () => builderApi.deletePage(rootId, item.id)) },
                      ])
                    }
                  />
                )}
              </Row>
            </Card>
          ))}
          {data.can_create_page ? (
            <Card title="Add a page" icon="plus">
              <Input label="Page name" placeholder="About us" value={name} onChangeText={setName} maxLength={100} />
              <Input
                label="Page address"
                placeholder="about-us"
                value={address ?? toAddress(name)}
                // emptied, it follows the name again
                onChangeText={(text) => setAddress(text ? toAddress(text) : null)}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={60}
              />
              <Body small muted>
                {websiteUrl(rootSlug)}/{slug || 'page-address'}
              </Body>
              <Btn
                title="Add page"
                kind="primary"
                busy={busy === 'add'}
                disabled={!name.trim() || !!busy}
                onPress={() =>
                  run('add', async () => {
                    await builderApi.addPage(rootId, name.trim(), slug);
                    setName('');
                    setAddress(null);
                  })
                }
              />
            </Card>
          ) : (
            <>
              <Note tone="warn">Your plan has no more pages for this website.</Note>
              <Btn title="View plans" icon="zap" onPress={() => router.push('/business/billing')} />
            </>
          )}
        </>
      )}
    </>
  );
}

function SettingsTab({ page, url, onChanged }: { page: SitePage; url: string; onChanged: (next: Partial<SitePage>) => void }) {
  const [slug, setSlug] = useState(page.slug);
  const [phone, setPhone] = useState(page.own_contact?.phone ?? '');
  const [address, setAddress] = useState(page.own_contact?.address ?? '');
  const [city, setCity] = useState(page.own_contact?.city ?? '');
  const { busy, run } = useAction();

  return (
    <>
      <Card title="Website link" icon="link">
        <Body small bold>
          {url}
        </Body>
        <Row>
          <Btn title="Copy" icon="copy" onPress={() => Clipboard.setStringAsync(url).then(() => showAlert('Link copied', undefined, undefined, 'success'))} />
          <Btn title="Open live site" icon="external-link" disabled={page.status !== 'published'} onPress={() => Linking.openURL(url)} />
        </Row>
        <Input label="Address after pageengine.in/" value={slug} onChangeText={setSlug} autoCapitalize="none" autoCorrect={false} />
        <Btn
          title="Change address"
          busy={busy === 'slug'}
          disabled={!slug.trim() || slug === page.slug || !!busy}
          onPress={() =>
            showAlert('Change the address?', 'The old link will stop working.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Change',
                onPress: () =>
                  run('slug', async () => {
                    await builderApi.setSlug(page.id, slug.trim());
                    const fresh = await builderApi.page(page.id);
                    setSlug(fresh.slug);
                    onChanged({ slug: fresh.slug });
                  }),
              },
            ])
          }
        />
      </Card>
      <Card title="Contact details on this website" icon="phone">
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={30} />
        <Input label="Address" value={address} onChangeText={setAddress} maxLength={255} />
        <Input label="City" value={city} onChangeText={setCity} maxLength={100} />
        <Btn
          title="Save contact details"
          kind="primary"
          busy={busy === 'contact'}
          disabled={!!busy}
          onPress={() =>
            run('contact', async () => {
              await builderApi.setContact(page.id, { business_phone: phone.trim() || null, business_address: address.trim() || null, business_city: city.trim() || null });
              onChanged({ own_contact: { phone, address, city } });
              showAlert('Saved', undefined, undefined, 'success');
            })
          }
        />
      </Card>
    </>
  );
}

function Loader({ id, onSwitched }: { id: number; onSwitched: () => void }) {
  const [loaded, setLoaded] = useState<{ page: SitePage; catalog: CatalogContextData | null }>();
  // Loaded once: loading again on every visit would throw away what is being typed
  const { error, loading, reload } = useLoad(async () => {
    if (loaded) return;
    const page = await builderApi.page(id);
    const catalog = await catalogFor(page.template?.slug, page.parent_id ?? page.id);
    setLoaded({ page, catalog });
  });

  if (!loaded) {
    return (
      <Screen title="Edit website" back>
        <Gate loading={loading} error={error} retry={reload} ready={false} />
      </Screen>
    );
  }
  return <Editor initial={loaded.page} catalog={loaded.catalog} reloadPage={onSwitched} />;
}

export default function EditWebsite() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [version, setVersion] = useState(0);
  // a new design is loaded from scratch
  return <Loader key={`${id}-${version}`} id={id} onSwitched={() => setVersion((v) => v + 1)} />;
}
