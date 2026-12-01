import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';

import { AlertHost } from '../../alert';
import { api } from '../../api';
import { generatePageContentFromBlueprint } from '../../builder/ai';
import { builderApi, catalogFor, type Template } from '../../builder/api';
import { builderToContent, getTemplateBlueprint } from '../../builder/migrate';
import { TemplateCard } from '../../builder/TemplateCard';
import { TemplatePreview } from '../../builder/TemplatePreview';
import { businessApi } from '../../business/data';
import { completion, profileApi, ProfileProgress, type Category, type Profile } from '../../business/profile';
import { chooseWebsite } from '../../business/websites';
import { billingApi, toHandle } from '../../common';
import { Body, Btn, Card, Chip, Gate, Input, Note, Row, S, Screen } from '../../ui';
import { useLoad } from '../../useLoad';

const TONES = ['Professional', 'Friendly', 'Bold', 'Elegant', 'Playful', 'Minimal'];
const AI_STEPS = ['Preparing your design', 'AI is writing your content', 'Putting it together', 'Creating your website'];

type Handle = { available: boolean; message: string; suggestions: string[] };

/** Asks the server, a moment after typing stops, whether the address is free. */
function useHandleCheck(handle: string) {
  const [result, setResult] = useState<{ handle: string; check: Handle } | null>(null);
  useEffect(() => {
    if (handle.length < 3) return;
    const timer = setTimeout(() => {
      api<Handle>(`/username/check?username=${encodeURIComponent(handle)}`).then((check) => setResult({ handle, check }), () => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [handle]);
  return result?.handle === handle ? result.check : null;
}

type FormProps = { user: Profile; templates: Template[]; categories: Category[]; paid: boolean; wanted: number; first: boolean };

function Form({ user, templates, categories, paid, wanted, first }: FormProps) {
  // As on the website: account details fill only the first website; later ones may be another business
  const [name, setName] = useState(first ? (user.business_name ?? '') : '');
  const [handle, setHandle] = useState('');
  const [description, setDescription] = useState(first ? (user.business_description ?? '') : '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [categoryId, setCategoryId] = useState(templates.find((t) => t.id === wanted)?.business_category_id ?? user.business_category_id);
  const [tone, setTone] = useState(TONES[0]);
  const [templateId, setTemplateId] = useState(wanted);
  const [preview, setPreview] = useState<Template | null>(null);
  const [step, setStep] = useState(-1);
  const [error, setError] = useState('');

  // Designs of the chosen business category only; all of them when it has none
  const usable = templates.filter((t) => t.slug !== 'minimal-saas');
  const own = usable.filter((t) => t.business_category_id === categoryId);
  const offered = own.length ? own : usable;
  const template = offered.find((t) => t.id === templateId) ?? offered[0];

  const webAddress = toHandle(handle || name);
  const check = useHandleCheck(webAddress);
  const busy = step >= 0;

  const create = async () => {
    if (!name.trim()) return setError('Enter your business name.');
    if (!description.trim()) return setError('Describe your business.');
    if (!template) return setError('Choose a design.');
    setError('');
    setStep(0);
    try {
      const category = categoryId ?? template.business_category_id;
      // Saved products or courses belong to the first website only, never copied from another one
      const catalog = first && category === user.business_category_id ? await catalogFor(template.slug, null) : null;
      let doc = getTemplateBlueprint(template.slug, name.trim(), null, catalog);
      if (paid) {
        setStep(1);
        doc = await generatePageContentFromBlueprint(doc, { business_name: name.trim(), business_description: description.trim(), tone });
        setStep(2);
      }
      setStep(3);
      const page = await builderApi.create({
        business_name: name.trim(),
        business_description: description.trim(),
        business_phone: phone.trim() || null,
        business_address: address.trim() || null,
        business_city: city.trim() || null,
        business_category_id: category ?? null,
        tone,
        template_id: template.id,
        username: webAddress,
        generated_content: builderToContent(doc),
      });
      chooseWebsite(page.id);
      router.replace({ pathname: '/business/edit/[id]', params: { id: String(page.id) } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the website.');
      setStep(-1);
    }
  };

  return (
    <>
      <Note tone={paid ? 'info' : 'warn'}>
        {paid
          ? 'AI will write your website from the details below. You can change everything afterwards.'
          : 'AI writing is part of the paid plan. Your website opens with the design’s sample content, ready to edit.'}
      </Note>
      {!paid && <Btn title="View plans" icon="zap" onPress={() => router.push('/business/billing')} />}

      <Card title="Business details" icon="briefcase">
        <Body small bold>
          Business category
        </Body>
        <Row>
          {categories.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={categoryId === item.id}
              onPress={() => {
                setCategoryId(item.id);
                setTemplateId(0);
              }}
            />
          ))}
        </Row>
        <Input label="Business name" value={name} onChangeText={setName} maxLength={255} />
        <Input label="Website address" value={handle} onChangeText={setHandle} placeholder={toHandle(name) || 'your-business'} autoCapitalize="none" autoCorrect={false} maxLength={50} />
        <Body small muted>
          pageengine.in/{webAddress || 'your-business'}
        </Body>
        {check && <Note tone={check.available ? 'info' : 'error'}>{check.message}</Note>}
        {check && !check.available && (
          <Row>
            {check.suggestions.map((s) => (
              <Chip key={s} label={s} onPress={() => setHandle(s)} />
            ))}
          </Row>
        )}
        <Input label="What does your business do?" value={description} onChangeText={setDescription} multiline maxLength={2000} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={30} />
        <Input label="Address" value={address} onChangeText={setAddress} maxLength={255} />
        <Input label="City" value={city} onChangeText={setCity} maxLength={100} />
        <Body small bold>
          Writing style
        </Body>
        <Row>
          {TONES.map((item) => (
            <Chip key={item} label={item} selected={tone === item} onPress={() => setTone(item)} />
          ))}
        </Row>
      </Card>

      <Body bold>Design</Body>
      {offered.map((t) => (
        <TemplateCard
          key={t.id}
          template={t}
          selected={t.id === template?.id}
          chooseLabel={t.id === template?.id ? 'Selected' : 'Select'}
          onPreview={() => setPreview(t)}
          onChoose={() => setTemplateId(t.id)}
        />
      ))}

      {!!error && <Note tone="error">{error}</Note>}
      <Btn title={paid ? 'Generate with AI' : 'Create website'} icon={paid ? 'zap' : 'plus'} kind="primary" disabled={busy || !check?.available} onPress={create} />

      <Modal visible={busy} transparent animationType="fade">
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(10,15,45,0.7)' }}>
          <Card>
            <ActivityIndicator size="large" color={S.green} />
            {AI_STEPS.filter((_, i) => paid || i === 3).map((label) => {
              const index = AI_STEPS.indexOf(label);
              return (
                <Body key={label} bold={index === step} muted={index !== step} center>
                  {index < step ? '✓ ' : ''}
                  {label}
                </Body>
              );
            })}
          </Card>
        </View>
        <AlertHost />
      </Modal>

      {preview && (
        <TemplatePreview
          template={preview}
          businessName={name.trim() || undefined}
          chooseLabel="Select"
          onClose={() => setPreview(null)}
          onChoose={() => {
            setTemplateId(preview.id);
            setPreview(null);
          }}
        />
      )}
    </>
  );
}

export default function CreateWebsite() {
  const wanted = Number(useLocalSearchParams<{ template?: string }>().template) || 0;
  const profile = useLoad(() => profileApi.get());
  const templates = useLoad(() => builderApi.templates());
  const billing = useLoad(() => billingApi());
  const dashboard = useLoad(() => businessApi.dashboard());
  const categories = useLoad(() => profileApi.categories());
  const user = profile.data?.user;
  const ready = Boolean(user && templates.data && billing.data && dashboard.data && categories.data);
  const error = profile.error || templates.error || billing.error || dashboard.error || categories.error;
  const reload = () => {
    profile.reload();
    templates.reload();
    billing.reload();
    dashboard.reload();
    categories.reload();
  };

  return (
    <Screen title="Create website" back>
      {!ready && <Gate loading={!error} error={error} retry={reload} ready={false} />}
      {ready &&
        // As on the website: the profile first, then the plan's website limit
        (completion(user!).done < completion(user!).total ? (
          <>
            <Note tone="warn">Complete your profile before creating a website.</Note>
            <ProfileProgress user={user!} />
          </>
        ) : !dashboard.data!.can_create_website ? (
          <>
            <Note tone="warn">Your plan has no website left. Upgrade to create more.</Note>
            <Btn title="View plans" icon="zap" kind="primary" onPress={() => router.push('/business/billing')} />
          </>
        ) : (
          <Form
            user={user!}
            templates={templates.data!.data}
            categories={categories.data!.data}
            paid={billing.data!.subscription.is_pro}
            wanted={wanted}
            first={dashboard.data!.websites_count === 0}
          />
        ))}
    </Screen>
  );
}
