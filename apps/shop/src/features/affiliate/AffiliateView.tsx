'use client';
import { useState } from 'react';
import { Tabs } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import s from './affiliate.module.css';
import { Dashboard } from './Dashboard';
import { DetailsTab } from './DetailsTab';
import { JoinCard } from './JoinCard';
import { LinksTab } from './LinksTab';
import { PayoutsTab } from './PayoutsTab';
import type { AffiliateMe, TabId } from './types';

const TABS: TabId[] = ['dash', 'links', 'pay', 'details'];

/** /account/affiliate body: join card until joined, then the four tabs from the portal mockup. */
export function AffiliateView({ lang, initial }: { lang: Lang; initial: AffiliateMe }) {
  const t = dict(lang).affiliate;
  const [me, setMe] = useState(initial);
  const [tab, setTab] = useState<TabId>('dash');

  if (!me.joined) return <JoinCard lang={lang} info={me} onJoined={setMe} />;

  return (
    <div className={s.wrap}>
      {me.status === 'suspended' ? (
        <p className={`${s.note} ${s.noteWarn}`} role="alert">
          {t.suspended}
        </p>
      ) : me.programEnabled === false ? (
        <p className={`${s.note} ${s.noteWarn}`}>{t.programOff}</p>
      ) : null}
      <Tabs
        className={s.tabsWrap}
        variant="line"
        label={t.tabsLabel}
        value={tab}
        onChange={(id) => setTab(id as TabId)}
        items={TABS.map((id) => ({
          id,
          label: t.tabs[id],
          panel:
            id === 'dash' ? (
              <Dashboard lang={lang} me={me} />
            ) : id === 'links' ? (
              <LinksTab lang={lang} me={me} />
            ) : id === 'pay' ? (
              <PayoutsTab lang={lang} me={me} />
            ) : (
              <DetailsTab lang={lang} me={me} onChange={setMe} />
            ),
        }))}
      />
    </div>
  );
}
