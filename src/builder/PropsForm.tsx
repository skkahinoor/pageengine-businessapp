import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, Switch, View } from 'react-native';

import { showAlert } from '../alert';
import { pickAndUpload } from '../common';
import { Body, Btn, Chip, Input, Row, S, type IconName } from '../ui';
import { imageUrl } from './api';

export type Data = Record<string, unknown>;

// Set by the layout controls or used only for bookkeeping
const SKIP = new Set(['id', 'hidden', 'bgStyle', 'padding', 'customBgColor', 'customTextColor', 'lineHeight', 'letterSpacing', 'fontSize', 'variant', 'isSubpage', 'layout']);
const IMAGE = /image|avatar|photo|^src$/i;
const LONG = /body|description|subheadline|subheading|text$|quote|answer|features|bio|tagline|col3Text/i;

const label = (key: string) =>
  key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bCta\b/g, 'Button')
    .replace(/\bUrl\b/g, 'Link');

/** An empty copy of a list item, so "Add" gives the same boxes. */
const blank = (value: unknown): unknown => {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blank(v)]));
  return typeof value === 'boolean' ? false : typeof value === 'number' ? 0 : '';
};

function ImageInput({ name, value, onChange }: { name: string; value: string; onChange: (value: string) => void }) {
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
    <View style={{ gap: 8 }}>
      <Input label={label(name)} value={value} onChangeText={onChange} autoCapitalize="none" placeholder="Image link" />
      <Row>
        {!!value && <Image source={{ uri: imageUrl(value) }} style={{ width: 72, height: 52, borderRadius: 8, backgroundColor: S.soft }} />}
        <Btn title="Upload from phone" icon="upload" busy={busy} onPress={upload} />
      </Row>
    </View>
  );
}

function IconButton({ icon, name, onPress, disabled }: { icon: IconName; name: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}>
      <Feather name={icon} size={18} color={icon === 'trash-2' ? S.danger : S.ink} />
    </Pressable>
  );
}

function ObjectList({ name, items, template, onChange }: { name: string; items: unknown[]; template: unknown; onChange: (items: unknown[]) => void }) {
  const [open, setOpen] = useState(-1);
  const strings = typeof (items[0] ?? template) !== 'object';
  const set = (index: number, value: unknown) => onChange(items.map((item, i) => (i === index ? value : item)));
  const move = (index: number, step: number) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
    setOpen(-1);
  };

  return (
    <View style={{ gap: 8 }}>
      <Body bold>
        {label(name)} ({items.length})
      </Body>
      {items.map((item, index) => {
        const data = item as Data;
        const title = strings ? String(item) : String(data.title ?? data.name ?? data.question ?? data.author ?? data.label ?? data.value ?? `Item ${index + 1}`);
        return (
          <View key={index} style={{ borderWidth: 1, borderColor: S.border, borderRadius: 14, padding: 10, gap: 8 }}>
            {strings ? (
              <Input label={`${label(name)} ${index + 1}`} value={String(item ?? '')} onChangeText={(v) => set(index, v)} />
            ) : (
              <Pressable onPress={() => setOpen(open === index ? -1 : index)} accessibilityRole="button" accessibilityState={{ expanded: open === index }}>
                <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between', minHeight: 32 }}>
                  <View style={{ flex: 1 }}>
                    <Body bold>{title || `Item ${index + 1}`}</Body>
                  </View>
                  <Feather name={open === index ? 'chevron-up' : 'chevron-down'} size={18} color={S.ink} />
                </Row>
              </Pressable>
            )}
            {!strings && open === index && <PropsForm value={data} onChange={(v) => set(index, v)} />}
            <Row style={{ justifyContent: 'flex-end' }}>
              <IconButton icon="arrow-up" name="Move up" disabled={index === 0} onPress={() => move(index, -1)} />
              <IconButton icon="arrow-down" name="Move down" disabled={index === items.length - 1} onPress={() => move(index, 1)} />
              <IconButton
                icon="trash-2"
                name="Remove"
                onPress={() => {
                  onChange(items.filter((_, i) => i !== index));
                  setOpen(-1);
                }}
              />
            </Row>
          </View>
        );
      })}
      <Btn
        title={`Add to ${label(name).toLowerCase()}`}
        icon="plus"
        onPress={() => {
          onChange([...items, strings ? '' : blank(items[0] ?? template)]);
          setOpen(items.length);
        }}
      />
    </View>
  );
}

/**
 * Boxes for every field of a section, header or footer, built from the data itself, so nothing
 * the website can hold is left out. `shape` adds fields that are still empty.
 */
export function PropsForm({ value, onChange, shape }: { value: Data; onChange: (value: Data) => void; shape?: Data }) {
  const keys = [...new Set([...Object.keys(shape ?? {}), ...Object.keys(value)])].filter((key) => !SKIP.has(key) && !key.startsWith('_'));
  const set = (key: string, next: unknown) => onChange({ ...value, [key]: next });

  return (
    <View style={{ gap: 12 }}>
      {keys.map((key) => {
        const current = value[key] ?? blank(shape?.[key]);

        if (Array.isArray(current)) {
          const sample = current[0] ?? (shape?.[key] as unknown[] | undefined)?.[0] ?? '';
          return <ObjectList key={key} name={key} items={current} template={sample} onChange={(items) => set(key, items)} />;
        }
        if (current && typeof current === 'object') {
          return (
            <View key={key} style={{ gap: 8 }}>
              <Body bold>{label(key)}</Body>
              <PropsForm value={current as Data} onChange={(v) => set(key, v)} />
            </View>
          );
        }
        if (typeof current === 'boolean') {
          return (
            <Row key={key} style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
              <Body>{label(key)}</Body>
              <Switch value={current} onValueChange={(v) => set(key, v)} trackColor={{ true: S.green }} accessibilityLabel={label(key)} />
            </Row>
          );
        }
        if (key === 'align') {
          return (
            <Row key={key}>
              <Chip label="Left" selected={current === 'left'} onPress={() => set(key, 'left')} />
              <Chip label="Centre" selected={current === 'center'} onPress={() => set(key, 'center')} />
            </Row>
          );
        }
        if (IMAGE.test(key) && !/alt|caption/i.test(key)) {
          return <ImageInput key={key} name={key} value={String(current ?? '')} onChange={(v) => set(key, v)} />;
        }
        const number = typeof current === 'number';
        return (
          <Input
            key={key}
            label={label(key)}
            value={String(current ?? '')}
            onChangeText={(v) => set(key, number ? Number(v.replace(/[^0-9]/g, '')) || 0 : v)}
            keyboardType={number ? 'number-pad' : 'default'}
            autoCapitalize={/url|link/i.test(key) ? 'none' : 'sentences'}
            multiline={!number && (LONG.test(key) || String(current).length > 60)}
          />
        );
      })}
    </View>
  );
}
