import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { builderApi, type Template } from '../../builder/api';
import { TemplateCard } from '../../builder/TemplateCard';
import { TemplatePreview } from '../../builder/TemplatePreview';
import { Body, Card, Chip, Gate, Input, Screen } from '../../ui';
import { useLoad } from '../../useLoad';

export default function Templates() {
  const { data, error, loading, reload } = useLoad(() => builderApi.templates());
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<Template | null>(null);

  const templates = data?.data ?? [];
  const categories = [...new Map(templates.filter((t) => t.business_category).map((t) => [t.business_category!.slug, t.business_category!.name]))];
  const words = search.trim().toLowerCase();
  const shown = templates.filter(
    (t) =>
      (category === 'all' || t.business_category?.slug === category) &&
      (!words || `${t.name} ${t.description ?? ''} ${t.business_category?.name ?? ''}`.toLowerCase().includes(words)),
  );
  const count = (slug: string) => templates.filter((t) => t.business_category?.slug === slug).length;

  const use = (t: Template) => {
    setPreview(null);
    router.push({ pathname: '/business/create', params: { template: String(t.id) } });
  };

  return (
    <Screen title="Templates" subtitle="Pick a design for your website" back onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />

      {data && (
        <>
          <Input label="Search templates" placeholder="Gym, store, coaching…" value={search} onChangeText={setSearch} autoCorrect={false} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label={`All (${templates.length})`} selected={category === 'all'} onPress={() => setCategory('all')} />
            {categories.map(([slug, name]) => (
              <Chip key={slug} label={`${name} (${count(slug)})`} selected={category === slug} onPress={() => setCategory(slug)} />
            ))}
          </ScrollView>
        </>
      )}

      {data && shown.length === 0 && (
        <Card>
          <Body muted center>
            No template matches. Try another word or category.
          </Body>
        </Card>
      )}
      {shown.map((t) => (
        <TemplateCard key={t.id} template={t} chooseLabel="Use template" onPreview={() => setPreview(t)} onChoose={() => use(t)} />
      ))}

      {preview && <TemplatePreview template={preview} chooseLabel="Use template" onClose={() => setPreview(null)} onChoose={() => use(preview)} />}
    </Screen>
  );
}
