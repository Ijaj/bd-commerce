'use client';
import { useState } from 'react';
import { Img } from '~/components/Img';
import { cx } from '~/components/ui/cx';
import { Icon } from '~/components/ui/Icon';
import { dict, fmt, type Lang } from '~/i18n';
import s from './DrawerTree.module.css';
import type { DrawerNode } from './drawer-nodes';

const TINTS = ['indigo', 'slate', 'violet', 'teal', 'amber', 'rose'] as const;

/** Category tree inside the mobile drawer: roots expand in place (accordion), levels 2-4 are plain links. */
export function DrawerTree({ nodes, lang }: { nodes: DrawerNode[]; lang: Lang }) {
  const d = dict(lang);
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <ul className={s.tree}>
      {nodes.map((n, i) => {
        const tint = TINTS[i % TINTS.length];
        const icon = (
          <span className={cx(s.icon, s[`t_${tint}`])} aria-hidden="true">
            {n.icon ? (
              <Img className={s.img} image={n.icon} alt="" sizes="32px" />
            ) : (
              <span>{n.name.slice(0, 1)}</span>
            )}
          </span>
        );
        if (n.children.length === 0) {
          return (
            <li key={n.id}>
              <a href={n.href}>
                {icon}
                <span className={s.label}>{n.name}</span>
                <Icon name="chevR" size={16} />
              </a>
            </li>
          );
        }
        const expanded = openId === n.id;
        return (
          <li key={n.id} className={cx(expanded && s.expanded)}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={fmt(d.shell.expand, { name: n.name })}
              onClick={() => setOpenId(expanded ? null : n.id)}
            >
              {icon}
              <span className={s.label}>{n.name}</span>
              <Icon name="chevR" size={16} />
            </button>
            {expanded ? <SubList node={n} viewAll={d.common.viewAll} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

function SubList({ node, viewAll }: { node: DrawerNode; viewAll: string }) {
  return (
    <ul className={s.sub}>
      <li>
        <a href={node.href}>{viewAll}</a>
      </li>
      {node.children.map((c) => (
        <Branch key={c.id} node={c} />
      ))}
    </ul>
  );
}

function Branch({ node }: { node: DrawerNode }) {
  return (
    <li>
      <a href={node.href}>{node.name}</a>
      {node.children.length > 0 ? (
        <ul className={s.sub}>
          {node.children.map((c) => (
            <Branch key={c.id} node={c} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
