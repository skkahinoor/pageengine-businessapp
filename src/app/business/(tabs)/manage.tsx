import { useState } from 'react';

import { showAlert } from '../../../alert';
import { businessApi, sectionsFor, type OrderSettings, type Website } from '../../../business/data';
import { useAction, WebsiteScreen } from '../../../business/parts';
import { SectionList } from '../../../business/SectionList';
import { Body, Btn, Card, Chip, Gate, Input, Row } from '../../../ui';
import { useLoad } from '../../../useLoad';

function ButtonForm({ settings }: { settings: OrderSettings }) {
  const [label, setLabel] = useState(settings.order_button_label ?? 'Order Now');
  const [url, setUrl] = useState(settings.order_button_url ?? '');
  const { busy, run } = useAction();

  return (
    <Card title="WhatsApp or action button" icon="message-circle">
      <Body small muted>
        Used by the order, join and enquiry buttons on your websites.
      </Body>
      <Input label="Button text" value={label} onChangeText={setLabel} maxLength={80} />
      <Input label="WhatsApp number or link" placeholder="919876543210" value={url} onChangeText={setUrl} autoCapitalize="none" maxLength={500} />
      <Btn
        title="Save"
        kind="primary"
        busy={busy === 'save'}
        onPress={() =>
          run('save', async () => {
            await businessApi.saveOrderSettings({ order_button_label: label.trim(), order_button_url: url.trim() || null });
            showAlert('Saved', undefined, undefined, 'success');
          })
        }
      />
    </Card>
  );
}

function OrderButton() {
  const { data, error, loading, reload } = useLoad(() => businessApi.orderSettings());
  return data ? <ButtonForm settings={data.settings} /> : <Gate loading={loading} error={error} retry={reload} ready={false} />;
}

function Content({ website }: { website: Website }) {
  const sections = sectionsFor(website.business_category?.slug);
  const [tab, setTab] = useState(sections[0].key);
  const section = sections.find((item) => item.key === tab);

  return (
    <>
      <Row>
        {sections.map((item) => (
          <Chip key={item.key} label={item.label} selected={tab === item.key} onPress={() => setTab(item.key)} />
        ))}
        <Chip label="Button" selected={tab === 'button'} onPress={() => setTab('button')} />
      </Row>
      {section ? <SectionList key={section.key} section={section} website={website} /> : <OrderButton />}
    </>
  );
}

export default function Manage() {
  return (
    <WebsiteScreen title="Manage" subtitle="What your website shows">
      {/* restarts on the first section when another website is picked */}
      {(website) => <Content key={website.id} website={website} />}
    </WebsiteScreen>
  );
}
