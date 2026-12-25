// Catalogue, profile, mantras, audio, images and yantras.
import React, { useEffect, useState } from 'react';
import { Alert, Image, TextInput, View, useWindowDimensions } from 'react-native';
import { Btn, Card, Chips, Empty, Heading, Screen, Section, T, SaveButtons, inputStyle, useNav, useVisit } from '../components/ui';
import { Yantra } from '../components/art';
import { fold, traditions } from '../database/core';
import { speak, stopSpeaking } from '../services/tts';
import { colors } from '../theme/theme';

const content = require('../assets/content.json');
export const photos: Record<string, number> = {
  ambika: require('../assets/photos/ambika.jpg'),
  hariti: require('../assets/photos/hariti.jpg'),
};
export const levelLabel = (n: number) => `స్థాయి ${n}` + (n >= 4 ? ' · గురుదీక్ష అవసరం' : n === 3 ? ' · గురు మార్గదర్శనం' : '');
const emblemShape = (id: string) => {
  const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return { petals: [8, 10, 12, 16][n % 4], triangles: 2 + (n % 3) };
};
const filterOptions: [string, string][] = [['all', 'అన్నీ'], ['uddamara', 'ఉడ్డామర 36'], ['bhutadamara', 'భూతడామర 8'], ['jain', 'జైన 24'], ['tree', 'వృక్ష 12'], ['kamaratna', 'సిద్ధి 23'], ['compiled', 'విశేష'], ['other', 'శిల్ప · పురాణ · ప్రాంతీయ']];

export function Catalogue() {
  const nav = useNav();
  const [f, setF] = useState('all');
  const [q, setQ] = useState('');
  const main = ['uddamara', 'bhutadamara', 'jain', 'tree', 'kamaratna', 'compiled'];
  const needle = fold(q.trim());
  const list = content.entries.filter((e: any) =>
    (f === 'all' || (f === 'other' ? !main.includes(e.tradition) : e.tradition === f)) &&
    (!needle || fold(`${e.te} ${e.sa} ${e.iast}`).includes(needle)));
  return (
    <Screen>
      <Heading>యక్షిణీ మహా సూచిక</Heading>
      <TextInput style={inputStyle} value={q} onChangeText={setQ} placeholder="నామం వెతకండి" placeholderTextColor={colors.muted} />
      <Chips options={filterOptions} value={f} onChange={setF} />
      <T size={12} color={colors.muted}>{`${list.length} యక్షిణులు`}</T>
      {list.length === 0 && <Empty text="ఫలితాలు లేవు" />}
      {list.map((e: any) => (
        <Card key={e.id} onPress={() => nav.navigate('Profile', { id: e.id })}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            {e.imageId ? <Image source={photos[e.imageId]} style={{ width: 56, height: 56, borderRadius: 8 }} /> : <Yantra size={56} {...emblemShape(e.id)} />}
            <View style={{ flex: 1 }}>
              <T size={17} color={colors.lightGold}>{`${e.n}. ${e.te}`}</T>
              <T size={12} color={colors.muted}>{traditions[e.tradition]}</T>
              {!!e.sa && <T kind="sa" size={13}>{e.sa}</T>}
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function MantraBlock({ e }: { e: any }) {
  const m = e.mantra;
  useEffect(() => stopSpeaking, []);
  const play = async () => {
    if (!(await speak(m.te, 'te', 0.8, 1))) Alert.alert('Voice లేదు', 'Settings → Text-to-speech లో తెలుగు voice data install చేయండి.');
  };
  if (!m.te) {
    return <T kind="en" size={15} selectable color={colors.lightGold}>{m.printed}</T>;
  }
  return (
    <>
      {[...(m.list ?? [m]), ...(m.variants ?? [])].map((x: any, i: number) => (
        <View key={x.te}>
          {i === (m.list?.length ?? 1) && <T size={12} color={colors.softGold}>మరో పాఠం</T>}
          <T kind="sa" size={18} selectable color={colors.lightGold}>{x.sa}</T>
          <T size={17} selectable>{x.te}</T>
        </View>
      ))}
      <Btn outline label="🔊 వినండి" onPress={() => { play(); }} />
    </>
  );
}

export function Profile({ route }: any) {
  const e = content.entries.find((x: any) => x.id === route.params.id);
  const { width } = useWindowDimensions();
  const nav = useNav();
  const [group, setGroup] = useState<string>(route.params.group ?? content.groups[0][0]);
  useVisit('yakshini', e?.id ?? '', e?.te);
  if (!e) return <Screen><Empty text="Entry దొరకలేదు" /></Screen>;
  const size = Math.min(width - 64, 220);
  const titles: string[] = content.groups.find((g: any) => g[0] === group)[1];
  return (
    <Screen>
      <Heading>{`${e.te} యక్షిణి`}</Heading>
      <View style={{ alignItems: 'center', marginBottom: 12 }}>
        {e.imageId ? <Image source={photos[e.imageId]} style={{ width: size, height: size * 1.3 }} resizeMode="contain" /> : <Yantra size={size} {...emblemShape(e.id)} />}
      </View>
      <SaveButtons kind="yakshini" refId={e.id} title={e.te} />
      <Card accent={colors.softGold}>
        <T size={13}>{traditions[e.tradition]}</T>
        <T size={13} color={e.level >= 4 ? colors.danger : colors.softGold}>{levelLabel(e.level)}</T>
      </Card>
      <Chips options={content.groups.map((g: any) => [g[0], g[0]] as [string, string])} value={group} onChange={setGroup} />
      {e.sections.filter(([title]: [string]) => titles.includes(title)).map(([title, body]: [string, string]) =>
        title === 'మూలమంత్రాలు' && e.mantra ? (
          <Card key={title} accent={colors.gold}>
            <T size={16} color={colors.gold}>{title}</T>
            <MantraBlock e={e} />
          </Card>
        ) : <Section key={title} title={title}>{body}</Section>)}
      {group === 'మంత్రం · విధి' && <Btn outline label="🪔 సామాన్య పూజా, జప విధి" onPress={() => nav.navigate('Article', { id: 'c-puja' })} />}
    </Screen>
  );
}

export function MantraLibrary() {
  const nav = useNav();
  const [f, setF] = useState('uddamara');
  return (
    <Screen>
      <Heading>మంత్ర భాండారం</Heading>
      <Section title="ముందుగా చదవండి">{'మూలమంత్ర జపం గురుదీక్షతో మాత్రమే (స్థాయి 4–5). ఫలితాలకు హామీ లేదు.'}</Section>
      <Chips options={[['uddamara', 'ఉడ్డామర'], ['bhutadamara', 'భూతడామర'], ['tree', 'వృక్ష'], ['kamaratna', 'సిద్ధి'], ['compiled', 'విశేష']]} value={f} onChange={setF} />
      {content.entries.filter((e: any) => e.mantra && e.tradition === f).map((e: any) => (
        <Card key={e.id} onPress={() => nav.navigate('Profile', { id: e.id })}>
          <T size={15} color={colors.gold}>{`${e.n}. ${e.te}`}</T>
          <MantraBlock e={e} />
        </Card>
      ))}
    </Screen>
  );
}

const yantras = [
  { title: 'అష్టదళ పద్మ మండలం', petals: 8, triangles: 2, note: 'ఎనిమిది దళాలు ఎనిమిది యక్షిణుల భావనకు ప్రతీకగా గీసినది. మధ్యలో బిందువు దేవతా తత్త్వం, షట్కోణం శివశక్తి సమ్మేళనం, బయటి చతురస్రం భూపురం.' },
  { title: 'షోడశదళ రక్షా మండలం', petals: 16, triangles: 3, note: 'పదహారు దళాలు చంద్రకళల ప్రతీక. వృత్తం పరిపూర్ణతకు, భూపురం రక్షణకు ప్రతీక.' },
  { title: 'ద్వాదశదళ ధ్యాన మండలం', petals: 12, triangles: 2, note: 'ఏకాగ్రత అభ్యాసానికి: బయటి నుంచి బిందువు వైపు దృష్టిని క్రమంగా తీసుకురండి.' },
];
export function YantraGallery() {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 64, 340);
  return (
    <Screen>
      <Heading>యంత్ర, మండల చిత్రాలు</Heading>
      <Section title="గమనిక">{'యంత్ర పూజ గురు మార్గదర్శనంతో చేయాలి.'}</Section>
      <Card>
        <View style={{ alignItems: 'center' }}><Yantra size={size} petals={8} triangles={0} letters="क्रीं" /></View>
        <T size={17} color={colors.gold}>చించిపిశాచీ యంత్రం</T>
        <T size={14}>అష్టదళ పద్మంలో ప్రతి దళంపై క్రీం బీజం. గురుదీక్ష లేకుండా ప్రయోగించరాదు.</T>
      </Card>
      {yantras.map((y) => (
        <Card key={y.title}>
          <View style={{ alignItems: 'center' }}><Yantra size={size} petals={y.petals} triangles={y.triangles} /></View>
          <T size={17} color={colors.gold}>{y.title}</T>
          <T size={14}>{y.note}</T>
        </Card>
      ))}
    </Screen>
  );
}
