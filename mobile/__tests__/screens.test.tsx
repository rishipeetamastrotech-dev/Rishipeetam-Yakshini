/**
 * Renders every registered route against the real schema and seeded content (node:sqlite),
 * with native modules mocked. Catches blank or crashing screens and dead navigation targets.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockNavigate = jest.fn();
const mockOpen = jest.fn(async (_url: string) => {});
jest.mock('@react-navigation/native', () => ({
  DefaultTheme: { colors: {} },
  NavigationContainer: ({ children }: any) => children,
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ name: 'Home' }),
  useFocusEffect: (cb: any) => require('react').useEffect(cb, [cb]),
}));
jest.mock('@react-navigation/native-stack', () => ({ createNativeStackNavigator: () => ({}) }));
jest.mock('@op-engineering/op-sqlite', () => ({
  open: () => {
    const d = require('./nodeDb').nodeDriver();
    return { execute: async (sql: string, p: any[]) => ({ rows: await d.run(sql, p) }) };
  },
}));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-svg', () => {
  const R = require('react'); const C = (p: any) => R.createElement('svg', null, p.children);
  return { __esModule: true, default: C, Circle: C, G: C, Path: C, Rect: C, Text: C, Defs: C, LinearGradient: C, Stop: C };
});
jest.mock('react-native-reanimated', () => {
  const R = require('react');
  return { __esModule: true, default: { View: (p: any) => R.createElement('view', null, p.children) }, FadeIn: { duration: () => ({}) } };
});
jest.mock('react-native-keychain', () => ({ getGenericPassword: async () => false }));

import { Linking, Share } from 'react-native';
import { routes } from '../src/navigation';
import { Onboarding, Splash, tiles } from '../src/screens/main';
import { initDb } from '../src/database/db';

const content = require('../src/assets/content.json');
jest.spyOn(Linking, 'openURL').mockImplementation(mockOpen as any);
jest.spyOn(Share, 'share').mockImplementation(async () => ({ action: 'sharedAction' }) as any);

const params: Record<string, object> = { Profile: { id: 'u36' }, Article: { id: 'd-diksha' } };
beforeAll(() => initDb());
const ser = (x: any) => JSON.stringify(x, (k, v) => (k.startsWith('_') ? undefined : v));

async function render(name: string, C: React.ComponentType<any>, p?: object) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<C route={{ name, params: p ?? params[name] ?? {} }} />); });
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise<void>((res) => setTimeout(res, 10)); });
  return r;
}

const all: [string, React.ComponentType<any>][] = [
  ['Splash', Splash], ['Onboarding', Onboarding], ...routes.map(([n, , C]) => [n, C] as [string, React.ComponentType<any>]),
];

test('there are 8 to 10 home tiles and each leads to a screen', () => {
  expect(tiles.length).toBeGreaterThanOrEqual(8);
  expect(tiles.length).toBeLessThanOrEqual(10);
  const names = routes.map((x) => x[0]);
  for (const [, , route] of tiles) expect(names).toContain(route);
});

test.each(all)('%s renders with the brand and content', async (name, C) => {
  const r = await render(name, C);
  const out = ser(r.toJSON());
  expect(out).toContain('RISHIPEETAM');
  expect(out).toContain('ANCIENT WISDOM. MODERN GUIDANCE.');
  expect(out.length).toBeGreaterThan(500);
  await act(async () => r.unmount());
});

test('every yakshini profile renders every section group, without citations', async () => {
  const C = routes.find((x) => x[0] === 'Profile')![2];
  for (const e of content.entries) {
    let r!: ReactTestRenderer.ReactTestRenderer;
    for (const [group, titles] of content.groups) {
      await act(async () => { r = ReactTestRenderer.create(<C route={{ params: { id: e.id, group } }} />); });
      const out = ser(r.toJSON());
      expect(out).toContain(e.te);
      expect(out).toContain(titles.find((x: string) => e.sections.some(([s]: [string]) => s === x)));
      expect(out).not.toContain('undefined');
      await act(async () => r.unmount());
    }
  }
}, 180000);

test('every yakshini says what she grants and how she helps; shared text is not repeated on pages', () => {
  for (const e of content.entries) {
    const titles = e.sections.map(([s]: [string]) => s);
    expect(titles.slice(0, 2)).toEqual(['ఆమె ఇచ్చే వరాలు', 'సాధకునికి ఎలా సహాయపడుతుంది']);
    for (const shared of ['చారిత్రక నేపథ్యం', 'యక్షగణ సంబంధాలు', 'యక్షరాజు సంబంధిత సంప్రదాయాలు']) expect(titles).not.toContain(shared);
  }
  for (const id of ['c-parampara', 'c-niyama', 'c-puja', 'c-tattva']) expect(content.articles.some((a: any) => a.id === id)).toBe(true);
});

test('no book citations, links to sources or draft notes reach the app', () => {
  const text = JSON.stringify(content);
  for (const bad of ['దీక్షిత్', 'మేడవరపు', '84000', 'ఉటంక', 'సరిచూ', 'ముసాయిదా', 'AI ', 'http', 'undefined']) expect(text).not.toContain(bad);
});

test('contact buttons open exactly the official links', async () => {
  const r = await render('Follow', routes.find((x) => x[0] === 'Follow')![2]);
  const buttons = r.root.findAll((n) => typeof n.props.onPress === 'function');
  expect(buttons.length).toBeGreaterThan(8);
  for (const b of buttons) {
    await act(async () => { b.props.onPress(); });
  }
  const urls = mockOpen.mock.calls.map((c) => c[0]);
  for (const u of ['https://wa.me/919441949091', 'https://whatsapp.com/channel/0029Vb9MjLk0G0XgMgCly443',
    'https://www.instagram.com/rishipeetam?fqnt=MTQyOG91NTB0NjhqOA==', 'https://youtube.com/@rishipeetam?si=UYwfxbb-_6zdQycY',
    'mailto:support@rishipeetam.com', 'https://rishipeetam.com']) expect(urls).toContain(u);
  expect(urls.some((u) => u.startsWith('geo:0,0?q=Rishipeetam%2C%20Bliss%20Paradise'))).toBe(true);
  expect(urls.some((u) => u.includes('facebook') || u.includes('threads'))).toBe(false);
  expect(ser(r.toJSON())).not.toMatch(/Facebook|Threads/);
});
