// Home, articles, stotras, search, the user's own items and the Follow tab.
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Share, Switch, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Brand, Btn, Card, Chips, Empty, Heading, Screen, Section, T, SaveButtons, inputStyle, openLink, openMap, useLoad, useNav, useVisit } from '../components/ui';
import { MandalaBg } from '../components/art';
import { db } from '../database/db';
import { search } from '../database/core';
import { clearPin, getPin, setPin } from '../services/pin';
import { useSettings } from '../store/settings';
import { contact } from '../config/links';
import { colors } from '../theme/theme';

const content = require('../assets/content.json');
const APP = 'సమగ్ర యక్షిణీ తంత్ర సాధన';

export function openItem(nav: any, kind: string, ref: string) {
  if (kind === 'yakshini') nav.navigate('Profile', { id: ref });
  else if (kind === 'article') nav.navigate('Article', { id: ref });
  else nav.navigate('Stotra');
}
function ItemRow({ kind, refId, title, subtitle }: { kind: string; refId: string; title: string; subtitle?: string }) {
  const nav = useNav();
  return (
    <Card onPress={() => openItem(nav, kind, refId)}>
      <T size={16}>{title}</T>
      {!!subtitle && <T size={12} color={colors.muted}>{subtitle}</T>}
    </Card>
  );
}

export function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.midnight, justifyContent: 'center', alignItems: 'center', gap: 20, overflow: 'hidden', padding: 24 }}>
      <MandalaBg size={520} opacity={0.12} />
      <Animated.View entering={FadeIn.duration(700)} style={{ alignSelf: 'stretch' }}><Brand /></Animated.View>
      <T size={19} color={colors.lightGold} style={{ textAlign: 'center' }}>{APP}</T>
    </View>
  );
}

const slides = [
  ['యక్షిణీ విజ్ఞాన భాండారం', 'యక్షిణుల పరిచయం, ధ్యానం, పూజా విధి, మంత్ర జపం, స్తోత్రం, కవచం, నియమాలు ఒకేచోట.'],
  ['గురువే మార్గం', 'మంత్ర, ఉగ్ర సాధనలు గురుదీక్షతో మాత్రమే. ఇది వైద్యానికి ప్రత్యామ్నాయం కాదు.'],
  ['పూర్తిగా Offline', 'Login లేదు, tracking లేదు. మీ గమనికలు మీ phone లోనే ఉంటాయి.'],
];
export function Onboarding() {
  const [i, setI] = useState(0);
  const set = useSettings((s) => s.set);
  const last = i === slides.length - 1;
  return (
    <View style={{ flex: 1, backgroundColor: colors.midnight, justifyContent: 'center', padding: 24, gap: 16, overflow: 'hidden' }}>
      <MandalaBg size={480} opacity={0.1} />
      <Brand />
      <Card>
        <T size={22} color={colors.lightGold} style={{ textAlign: 'center' }}>{slides[i][0]}</T>
        <T size={15} style={{ textAlign: 'center' }}>{slides[i][1]}</T>
      </Card>
      <T kind="en" color={colors.gold} style={{ textAlign: 'center' }}>{`${i + 1} / ${slides.length}`}</T>
      <Btn label={last ? 'ప్రారంభించండి' : 'తదుపరి'} onPress={() => (last ? set({ onboarded: true }) : setI(i + 1))} />
    </View>
  );
}

export const tiles: [string, string, string][] = [
  ['☸', 'యక్షిణీ సూచిక', 'Catalogue'], ['📿', 'మంత్ర భాండారం', 'MantraLibrary'], ['🪔', 'సాధనా విధి', 'Sadhana'],
  ['🕉', 'తంత్ర జ్ఞానం', 'Tantra'], ['🙏', 'గురుదీక్ష', 'GuruDiksha'], ['🎼', 'స్తోత్ర · కవచం', 'Stotra'],
  ['🔯', 'యంత్రాలు', 'YantraGallery'], ['🔍', 'శోధన', 'Search'], ['🔖', 'నా సంగ్రహం', 'MySpace'],
];

export function Home() {
  const nav = useNav();
  const { width } = useWindowDimensions();
  const cols = width >= 700 ? 5 : 3;
  const recent = useSettings((s) => s.recents[0]);
  return (
    <Screen brand={false}>
      <Brand />
      <T size={17} color={colors.lightGold} style={{ textAlign: 'center', marginBottom: 12 }}>{APP}</T>
      {recent && <ItemRow kind={recent.kind} refId={recent.ref} title={recent.title} subtitle="చదవడం కొనసాగించండి" />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {tiles.map(([icon, label, route]) => (
          <View key={route} style={{ width: `${100 / cols}%`, padding: 4 }}>
            <Pressable onPress={() => nav.navigate(route)} android_ripple={{ color: colors.deep }}
              style={{ backgroundColor: colors.royal, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.35)', paddingVertical: 10, paddingHorizontal: 3, alignItems: 'center', minHeight: 100 }}>
              <T size={22} color={colors.gold}>{icon}</T>
              <T size={11} style={{ textAlign: 'center' }}>{label}</T>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const sectionScreens: Record<string, [string, string[]]> = {
  Sadhana: ['యక్షిణీ సాధనా విధి', ['sadhana', 'nigudha', 'ugra']],
  Tantra: ['తంత్ర జ్ఞాన భాండారం', ['tantra', 'rahasya', 'history']],
  GuruDiksha: ['గురుదీక్ష, సాధనా నియమాలు', ['diksha']],
};
export function Articles({ route }: any) {
  const nav = useNav();
  const [title, sections] = sectionScreens[route.name];
  return (
    <Screen>
      <Heading>{title}</Heading>
      {content.articles.filter((a: any) => sections.includes(a.section)).map((a: any) => (
        <Card key={a.id} onPress={() => nav.navigate('Article', { id: a.id })}>
          <T size={17} color={colors.lightGold}>{a.title}</T>
          <T size={13} color={colors.muted} numberOfLines={3}>{a.body}</T>
        </Card>
      ))}
    </Screen>
  );
}

export function Article({ route }: any) {
  const a = content.articles.find((x: any) => x.id === route.params.id);
  useVisit('article', a?.id ?? '', a?.title);
  if (!a) return <Screen><Empty text="వ్యాసం దొరకలేదు" /></Screen>;
  return (
    <Screen>
      <Heading>{a.title}</Heading>
      <SaveButtons kind="article" refId={a.id} title={a.title} />
      <Card><T size={16} selectable>{a.body}</T></Card>
      <Section title="స్థాయి">{`స్థాయి ${a.level}`}</Section>
    </Screen>
  );
}

export function Stotra() {
  const nav = useNav();
  return (
    <Screen>
      <Heading>స్తోత్ర · కవచ భాండారం</Heading>
      {content.shlokas.map((s: any) => (
        <Card key={s.id}>
          <T size={17} color={colors.gold}>{s.te}</T>
          <T kind="sa" size={17} selectable>{s.sa}</T>
          <T size={16} selectable>{s.teLines}</T>
          <T size={14} color={colors.softGold}>{s.meaning}</T>
        </Card>
      ))}
      <T size={14} color={colors.softGold} style={{ marginBottom: 8 }}>యక్షిణిని ఎంచుకోండి: స్తుతి, కవచం, నామావళి, హృదయ మంత్రం</T>
      {content.entries.map((e: any) => (
        <Card key={e.id} onPress={() => nav.navigate('Profile', { id: e.id, group: 'స్తోత్ర · కవచం' })}>
          <T size={15}>{e.te}</T>
        </Card>
      ))}
    </Screen>
  );
}

export function Search() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Awaited<ReturnType<typeof search>>>([]);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      search(db(), q).then((r) => { if (live) setRes(r); }).catch((e) => Alert.alert('Search error', String(e?.message ?? e)));
    }, 180);
    return () => { live = false; clearTimeout(t); };
  }, [q]);
  return (
    <Screen>
      <TextInput testID="search-input" style={inputStyle} value={q} onChangeText={setQ} autoFocus autoCorrect={false} placeholder="తెలుగు, संस्कृत లేదా English లో వెతకండి" placeholderTextColor={colors.muted} />
      {q.trim() !== '' && res.length === 0 && <Empty text="ఫలితాలు లేవు" />}
      {res.map((r) => <ItemRow key={`${r.kind}:${r.ref}`} kind={r.kind} refId={r.ref} title={r.title} subtitle={r.subtitle} />)}
    </Screen>
  );
}

export function MySpace() {
  const nav = useNav();
  const [tab, setTab] = useState('bookmarks');
  const recents = useSettings((s) => s.recents);
  const set = useSettings((s) => s.set);
  const [saved] = useLoad(
    () => (tab === 'recent' ? Promise.resolve([]) : db().run(`SELECT kind, ref, title FROM ${tab === 'favourites' ? 'favourites' : 'bookmarks'} ORDER BY created_at DESC`)),
    [tab],
  );
  const list: any[] = tab === 'recent' ? recents : saved ?? [];
  return (
    <Screen>
      <Heading>నా సంగ్రహం</Heading>
      <Btn label="✍ నా గమనికలు" onPress={() => nav.navigate('Notes')} />
      <Btn outline label="⚙ Settings" onPress={() => nav.navigate('Settings')} />
      <Chips options={[['bookmarks', 'Bookmarks'], ['favourites', 'Favourites'], ['recent', 'ఇటీవల']]} value={tab} onChange={setTab} />
      {list.length === 0 && <Empty text="ఇంకా ఏమీ లేదు" />}
      {list.map((r) => <ItemRow key={`${r.kind}:${r.ref}`} kind={r.kind} refId={r.ref} title={r.title} />)}
      {tab === 'recent' && list.length > 0 && <Btn outline danger label="చరిత్ర తొలగించండి" onPress={() => set({ recents: [] })} />}
    </Screen>
  );
}

export function Notes() {
  const [locked, setLocked] = useState<boolean>();
  const [pin, setPinText] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [list, reload] = useLoad(() => db().run('SELECT * FROM user_notes ORDER BY created_at DESC'), []);
  useEffect(() => { getPin().then((p) => setLocked(p !== null)).catch(() => setLocked(false)); }, []);
  const unlock = async () => {
    if ((await getPin()) === pin) { setLocked(false); setPinText(''); } else Alert.alert('PIN తప్పు');
  };
  const save = async () => {
    if (!body.trim()) return Alert.alert('గమనిక ఖాళీగా ఉంది');
    if (editing === null) await db().run('INSERT INTO user_notes (title, body, created_at) VALUES (?,?,?)', [title.trim() || 'గమనిక', body, Date.now()]);
    else await db().run('UPDATE user_notes SET title = ?, body = ? WHERE id = ?', [title.trim() || 'గమనిక', body, editing]);
    setTitle(''); setBody(''); setEditing(null); reload();
  };
  const remove = (id: number) => Alert.alert('తొలగించాలా?', 'ఈ గమనిక శాశ్వతంగా పోతుంది.', [
    { text: 'వద్దు', style: 'cancel' },
    { text: 'తొలగించు', style: 'destructive', onPress: () => { db().run('DELETE FROM user_notes WHERE id = ?', [id]).then(reload); } },
  ]);
  if (locked === undefined) return <Screen><Empty text="…" /></Screen>;
  if (locked) return (
    <Screen>
      <Heading>గమనికలు lock లో ఉన్నాయి</Heading>
      <TextInput style={inputStyle} value={pin} onChangeText={setPinText} secureTextEntry keyboardType="number-pad" maxLength={8} placeholder="PIN" placeholderTextColor={colors.muted} />
      <Btn label="తెరవండి" onPress={() => { unlock(); }} />
    </Screen>
  );
  return (
    <Screen>
      <Heading>నా గమనికలు</Heading>
      <TextInput style={inputStyle} value={title} onChangeText={setTitle} placeholder="శీర్షిక" placeholderTextColor={colors.muted} />
      <TextInput style={[inputStyle, { minHeight: 110, textAlignVertical: 'top' }]} multiline value={body} onChangeText={setBody} placeholder="మీ గమనిక" placeholderTextColor={colors.muted} />
      <Btn label={editing === null ? 'Save' : 'Update'} onPress={() => { save(); }} />
      {list?.map((n) => (
        <Card key={n.id}>
          <T size={16} color={colors.lightGold}>{n.title}</T>
          <T size={14} selectable>{n.body}</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><Btn outline label="మార్చు" onPress={() => { setEditing(n.id); setTitle(n.title); setBody(n.body); }} /></View>
            <View style={{ flex: 1 }}><Btn outline danger label="తొలగించు" onPress={() => remove(n.id)} /></View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const shareMessage = () => Share.share({ message: `రిషిపీఠం – ${APP}\nANCIENT WISDOM. MODERN GUIDANCE.\n${contact.website}\n${contact.whatsapp}` });
export function Follow() {
  return (
    <Screen brand={false}>
      <Brand />
      <Section title="రిషిపీఠం">{'భారతీయ ఋషి పరంపర జ్ఞానాన్ని ఆధునిక మార్గదర్శకత్వంతో అందించే వేదిక.'}</Section>
      <Btn logo="whatsapp" outline label={`WhatsApp ${contact.phoneDisplay}`} onPress={() => openLink(contact.whatsapp)} />
      <Btn outline logo="whatsapp" label="WhatsApp Channel" onPress={() => openLink(contact.whatsappChannel)} />
      <Btn outline logo="instagram" label="Instagram" onPress={() => openLink(contact.instagram)} />
      <Btn outline logo="youtube" label="YouTube" onPress={() => openLink(contact.youtube)} />
      <Btn outline label="✉ Email" onPress={() => openLink(`mailto:${contact.email}`)} />
      <Btn outline label="🌐 Website" onPress={() => openLink(contact.website)} />
      <Btn outline label="📤 Share Application" onPress={() => { shareMessage(); }} />
      <Card accent={colors.gold} onPress={openMap}>
        <T size={15} color={colors.gold}>📍 చిరునామా</T>
        <T kind="en" size={14}>{contact.address}</T>
        <T size={12} color={colors.softGold}>Google Maps లో చూడండి ↗</T>
      </Card>
    </Screen>
  );
}

export function Settings() {
  const { textScale, night, set } = useSettings();
  const [hasPin, reload] = useLoad(async () => (await getPin()) !== null, []);
  const [pin, setPinText] = useState('');
  const [current, setCurrent] = useState('');
  const save = async () => {
    if (!/^\d{4,8}$/.test(pin)) return Alert.alert('PIN 4 నుండి 8 అంకెలు ఉండాలి');
    if (hasPin && (await getPin()) !== current) return Alert.alert('ప్రస్తుత PIN తప్పు');
    await setPin(pin);
    setPinText(''); setCurrent(''); reload();
    Alert.alert('PIN save అయింది', 'PIN మర్చిపోతే recover చేయలేము.');
  };
  const remove = async () => {
    if ((await getPin()) !== current) return Alert.alert('ప్రస్తుత PIN తప్పు');
    await clearPin();
    setCurrent(''); reload();
  };
  return (
    <Screen>
      <Card>
        <T size={16} color={colors.lightGold}>{`అక్షర పరిమాణం: ${Math.round(textScale * 100)}%`}</T>
        <Chips options={[[0.9, 'A−'], [1, 'A'], [1.2, 'A+'], [1.4, 'A++']]} value={textScale} onChange={(v) => set({ textScale: v })} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T size={14}>Night reading mode</T>
          <Switch value={night} onValueChange={(v) => set({ night: v })} trackColor={{ true: colors.gold }} />
        </View>
      </Card>
      <Card>
        <T size={16} color={colors.lightGold}>{`గమనికల PIN ${hasPin ? '(on)' : '(off)'}`}</T>
        {hasPin && <TextInput style={inputStyle} value={current} onChangeText={setCurrent} secureTextEntry keyboardType="number-pad" maxLength={8} placeholder="ప్రస్తుత PIN" placeholderTextColor={colors.muted} />}
        <TextInput style={inputStyle} value={pin} onChangeText={setPinText} secureTextEntry keyboardType="number-pad" maxLength={8} placeholder="కొత్త PIN (4–8 అంకెలు)" placeholderTextColor={colors.muted} />
        <Btn label={hasPin ? 'PIN మార్చు' : 'PIN పెట్టు'} onPress={() => { save(); }} />
        {hasPin && <Btn outline danger label="PIN తొలగించు" onPress={() => { remove(); }} />}
      </Card>
      <Section title="గోప్యత">{'ఈ app లో login, analytics, ads, tracking లేవు. గమనికలు, bookmarks మీ phone లోనే ఉంటాయి.'}</Section>
      <Section title="బాధ్యతా ప్రకటన">{'విద్య, ఆధ్యాత్మిక అధ్యయనం కోసం. ఫలితాల హామీ లేదు. వైద్య సలహా కాదు. హానికర, బలవంతపు, చట్టవిరుద్ధ కర్మలను సమర్థించము.'}</Section>
    </Screen>
  );
}
