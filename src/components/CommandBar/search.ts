import { createElement } from 'react';
import { Ellipsis } from 'lucide-react';
import { fold, matchItem, type Range } from '@/lib/fuzzy';
import { GROUPS, SUGGESTED, type Command, type GroupId, type GroupMeta } from './commands';

export interface Row {
  cmd: Command;
  /** Matched letters in the title, for highlighting. */
  ranges: Range[];
}

export interface Section {
  id: GroupId;
  label: string;
  rows: Row[];
}

/** Below this, nothing in the title matched: only keywords or scattered letters. */
const WEAK = 50;

const META = new Map(GROUPS.map((g, order) => [g.id, { ...g, order }]));
const ALIAS = new Map<string, GroupId>(GROUPS.flatMap((g) => (g.aliases ?? []).map((a) => [a, g.id] as const)));

const plain = (cmd: Command): Row => ({ cmd, ranges: [] });
const section = (id: GroupId, rows: Row[]): Section => ({ id, label: META.get(id)!.label, rows });

/** Best matches first; an empty query keeps the original order. */
function rank(cmds: Command[], query: string): (Row & { score: number })[] {
  if (!query.trim()) return cmds.map((cmd) => ({ ...plain(cmd), score: 0 }));
  const rows: (Row & { score: number; i: number })[] = [];
  cmds.forEach((cmd, i) => {
    const m = matchItem(query, cmd.title, `${cmd.keywords ?? ''} ${cmd.subtitle ?? ''} ${META.get(cmd.group)!.label}`);
    if (m) rows.push({ cmd, ranges: m.ranges, score: m.score + (cmd.boost ?? 0), i });
  });
  return rows.sort((a, b) => b.score - a.score || a.i - b.i);
}

/** "Show all 20 themes": types the group's name so the whole group is listed. */
function showAll(meta: GroupMeta, total: number, query: string): Row {
  const alias = meta.aliases![0];
  const rest = meta.aliases!.includes(fold(query.trim())) ? '' : query.trim();
  return plain({
    id: `more:${meta.id}`,
    group: meta.id,
    title: `Show all ${total} ${meta.noun ?? meta.label.toLowerCase()}`,
    icon: createElement(Ellipsis, { size: 16 }),
    fill: `${alias} ${rest}`,
    transient: true,
  });
}

/**
 * What the command bar lists for a query, in sections. Empty: Recent and Suggestions.
 * "todo …" / "note …": just that. "theme …": the whole Themes group, filtered by the rest.
 * Otherwise every group that matches, best group first, with typed actions on top and web search last.
 */
export function searchCommands(query: string, all: Command[], typed: Command[], recent: string[]): Section[] {
  const q = query.trim();
  if (!q) {
    const byId = new Map(all.map((c) => [c.id, c]));
    const recentCmds = recent.flatMap((id) => byId.get(id) ?? []).slice(0, META.get('recent')!.cap);
    const suggested = SUGGESTED.flatMap((id) => byId.get(id) ?? []).filter((c) => !recentCmds.includes(c));
    return [section('recent', recentCmds.map(plain)), section('suggested', suggested.map(plain))].filter((s) => s.rows.length);
  }

  const exclusive = typed.filter((c) => c.exclusive);
  if (exclusive.length) return [section('quick', exclusive.map(plain))];

  const alias = /^(\S+)\s+(.*)$/.exec(query.trimStart());
  const aliasGroup = alias && ALIAS.get(fold(alias[1]));
  if (aliasGroup) {
    const rows = rank(
      all.filter((c) => c.group === aliasGroup),
      alias[2],
    );
    // "theme park" with no theme called "park": fall through to a normal search.
    if (rows.length) return [section(aliasGroup, rows)];
  }

  const byGroup = new Map<GroupId, (Row & { score: number })[]>();
  for (const row of rank(all, q)) byGroup.set(row.cmd.group, [...(byGroup.get(row.cmd.group) ?? []), row]);
  const groups = [...byGroup].map(([id, rows]) => {
    const meta = META.get(id)!;
    // A group found only through its keywords ("dark" → dark wallpapers) stays short.
    const cap = rows[0].score < WEAK ? Math.min(meta.cap, 3) : meta.cap;
    const shown: Row[] = rows.slice(0, cap);
    if (rows.length > cap && meta.aliases) shown.push(showAll(meta, rows.length, q));
    return { ...section(id, shown), best: Math.round(rows[0].score), order: meta.order };
  });
  // Near-equal groups keep their usual order (the fractions only come from title lengths).
  groups.sort((a, b) => b.best - a.best || a.order - b.order);

  const quick = typed.filter((c) => c.group === 'quick');
  const web = typed.filter((c) => c.group === 'web');
  return [
    ...(quick.length ? [section('quick', quick.map(plain))] : []),
    ...groups.map(({ id, label, rows }) => ({ id, label, rows })),
    ...(web.length ? [section('web', web.map(plain))] : []),
  ];
}
