import { useState } from 'react';
import { Image, StyleSheet, Switch, View } from 'react-native';

import { showAlert } from '../alert';
import { pickAndUpload } from '../common';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Sheet } from '../ui';
import { useLoad } from '../useLoad';
import { businessApi, type Field, type Item, type Section, type Website } from './data';
import { useAction } from './parts';

const valueOf = (item: Item, field: Field) => (field.meta ? item.metadata?.[field.key] : item[field.key]);

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [busy, setBusy] = useState(false);
  const upload = async () => {
    setBusy(true);
    try {
      const url = await pickAndUpload();
      if (url) onChange(url);
    } catch (e) {
      showAlert('Could not upload', e instanceof Error ? e.message : '', undefined, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Row>
      {!!value && <Image source={{ uri: value }} style={styles.thumb} />}
      <Btn title={value ? `Change ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`} icon="image" busy={busy} onPress={upload} />
      {!!value && <Btn title="Remove" onPress={() => onChange('')} />}
    </Row>
  );
}

function ItemForm({ section, website, item, onClose, reload }: {
  section: Section;
  website: Website;
  /** Null for a new one. */
  item: Item | null;
  onClose: () => void;
  reload: () => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(
      section.fields.map((field) => {
        const value = item ? valueOf(item, field) : undefined;
        return [field.key, field.kind === 'checkbox' ? Boolean(value) : value == null ? '' : String(value)];
      }),
    ),
  );
  const [shown, setShown] = useState(item ? item.is_active !== false : true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key: string, value: string | boolean) => setValues((v) => ({ ...v, [key]: value }));

  const save = async () => {
    const missing = section.fields.find((field) => field.required && !String(values[field.key]).trim());
    if (missing) return setError(`Enter ${missing.label.toLowerCase()}.`);

    // Only the fields of this form are sent; anything else saved on the item stays
    const body: Record<string, unknown> = { is_active: shown, website_id: website.id };
    const metadata: Record<string, unknown> = { ...(item?.metadata ?? {}) };
    for (const field of section.fields) {
      const raw = values[field.key];
      const value = typeof raw === 'string' ? raw.trim() : raw;
      if (field.meta) metadata[field.key] = value;
      else body[field.key] = value === '' ? null : field.kind === 'number' ? Number(value) : value;
    }
    if (section.fields.some((field) => field.meta)) body.metadata = metadata;
    if (section.type) {
      body.type = section.type;
      body.business_category_id = website.business_category?.id ?? null;
    }

    setBusy(true);
    setError('');
    try {
      await businessApi.saveItem(section, body, item?.id);
      await reload();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
      setBusy(false);
    }
  };

  return (
    <Sheet title={`${item ? 'Edit' : 'Add'} ${section.singular.toLowerCase()}`} onClose={onClose}>
      {section.fields.map((field) => {
        if (field.kind === 'image') {
          return <ImageField key={field.key} label={field.label} value={String(values[field.key])} onChange={(v) => set(field.key, v)} />;
        }
        if (field.kind === 'checkbox') {
          return (
            <Row key={field.key} style={styles.between}>
              <Body>{field.label}</Body>
              <Switch value={!!values[field.key]} onValueChange={(v) => set(field.key, v)} trackColor={{ true: S.green }} accessibilityLabel={field.label} />
            </Row>
          );
        }
        if (field.kind === 'select') {
          return (
            <View key={field.key} style={{ gap: 6 }}>
              <Body small bold>
                {field.label}
              </Body>
              <Row>
                {field.options?.map((option) => (
                  <Chip key={option.value} label={option.label} selected={values[field.key] === option.value} onPress={() => set(field.key, option.value)} />
                ))}
              </Row>
            </View>
          );
        }
        return (
          <Input
            key={field.key}
            label={field.label}
            placeholder={field.placeholder}
            value={String(values[field.key])}
            onChangeText={(v) => set(field.key, v)}
            maxLength={field.max ?? 255}
            multiline={field.kind === 'textarea'}
            keyboardType={field.kind === 'number' ? 'decimal-pad' : 'default'}
          />
        );
      })}
      <Row style={styles.between}>
        <Body>Show on website</Body>
        <Switch value={shown} onValueChange={setShown} trackColor={{ true: S.green }} accessibilityLabel="Show on website" />
      </Row>
      {!!error && <Note tone="error">{error}</Note>}
      <Btn title="Save" kind="primary" busy={busy} onPress={save} />
    </Sheet>
  );
}

/** The products, courses, menu items and so on of one website. */
export function SectionList({ section, website }: { section: Section; website: Website }) {
  const { data, error, loading, reload } = useLoad(() => businessApi.items(section, website), `${section.key}-${website.id}`);
  const [editing, setEditing] = useState<{ item: Item | null } | null>(null);
  const { busy, run } = useAction(reload);
  const items = data?.data ?? [];

  const remove = (item: Item) =>
    showAlert(`Delete "${String(item[section.title])}"?`, 'It will be removed from your website.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(`delete-${item.id}`, () => businessApi.removeItem(section, item.id)) },
    ]);

  return (
    <>
      <Body small muted>
        {section.help}
      </Body>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && <Btn title={`Add ${section.singular.toLowerCase()}`} icon="plus" kind="primary" onPress={() => setEditing({ item: null })} />}
      {data && items.length === 0 && (
        <Card>
          <Body muted center>
            Nothing added yet.
          </Body>
        </Card>
      )}
      {items.map((item) => {
        const picture = String(item.image_url ?? item.avatar_url ?? '');
        const price = item.price != null && item.price !== '' ? `₹${Number(item.price).toLocaleString('en-IN')} ` : '';
        const detail = `${price}${String(item.price_label ?? item.role ?? item.course_name ?? '')}`.trim();
        return (
          <Card key={item.id}>
            <Row style={{ flexWrap: 'nowrap' }}>
              {!!picture && <Image source={{ uri: picture }} style={styles.thumb} />}
              <View style={{ flex: 1 }}>
                <Body bold>{String(item[section.title] ?? '')}</Body>
                {!!detail && (
                  <Body small muted>
                    {detail}
                  </Body>
                )}
                {item.is_active === false && (
                  <Body small muted>
                    Hidden from the website
                  </Body>
                )}
              </View>
            </Row>
            <Row>
              <Btn title="Edit" icon="edit-2" onPress={() => setEditing({ item })} />
              <Btn icon="trash-2" kind="danger" label={`Delete ${String(item[section.title])}`} busy={busy === `delete-${item.id}`} disabled={!!busy} onPress={() => remove(item)} />
            </Row>
          </Card>
        );
      })}
      {editing && <ItemForm section={section} website={website} item={editing.item} reload={reload} onClose={() => setEditing(null)} />}
    </>
  );
}

const styles = StyleSheet.create({
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: S.soft },
  between: { flexWrap: 'nowrap', justifyContent: 'space-between' },
});
