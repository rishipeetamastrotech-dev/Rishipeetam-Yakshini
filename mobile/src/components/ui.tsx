import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextProps, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme/theme';
import { contact } from '../config/links';
import { db } from '../database/db';
import { useSettings } from '../store/settings';
import { MandalaBg } from './art';
import { Logo, LogoName } from './logos';

type Kind = keyof typeof fonts;
export function T({ kind = 'te', size = 16, color = colors.white, style, ...p }: TextProps & { kind?: Kind; size?: number; color?: string }) {
  const fs = size * useSettings((s) => s.textScale);
  return <Text {...p} style={[{ fontSize: fs, color, lineHeight: fs * 1.75, fontFamily: fonts[kind] }, style]} />;
}

/** Official header: emblem, name, tagline, centred as one composition (as in the Dashamahavidya app). */
export function Brand({ compact }: { compact?: boolean }) {
  const h = compact ? 56 : 120;
  return (
    <View style={{ alignItems: 'center', alignSelf: 'stretch', paddingVertical: compact ? 4 : 16, paddingHorizontal: 8 }}>
      <Image source={require('../assets/emblem.png')} style={{ width: h, height: h }} resizeMode="contain" accessibilityLabel="Rishipeetam logo" />
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: compact ? 4 : 12, fontFamily: fonts.display, fontSize: compact ? 18 : 34, color: colors.softGold, textAlign: 'center', alignSelf: 'stretch' }}>RISHIPEETAM</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: compact ? 2 : 6, fontFamily: fonts.en, fontSize: compact ? 9 : 13, letterSpacing: 1, color: colors.softGold, textAlign: 'center', alignSelf: 'stretch' }}>ANCIENT WISDOM. MODERN GUIDANCE.</Text>
    </View>
  );
}

export function openLink(url: string) {
  Linking.openURL(url).catch(() => Alert.alert('లింక్ తెరవలేకపోయాం', `Internet connection, సంబంధిత app ఉన్నాయేమో చూడండి.\n\n${url}`));
}
/** Opens the address in the phone's maps app; falls back to Google Maps on the web. */
export function openMap() {
  Linking.openURL(contact.mapApp).catch(() => openLink(contact.addressMap));
}
export function Footer() {
  const link = (label: string, onPress: () => void, logo?: LogoName) => (
    <Pressable key={label} accessibilityRole="link" onPress={onPress} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {logo && <Logo name={logo} size={18} />}
      <T size={13} color={colors.softGold}>{label}</T>
    </Pressable>
  );
  return (
    <View style={{ alignItems: 'center', paddingVertical: 24, gap: 6, borderTopWidth: 1, borderColor: colors.deep, marginTop: 16 }}>
      <T kind="display" size={20} color={colors.softGold}>RISHIPEETAM</T>
      <T kind="en" size={10} color={colors.softGold}>ANCIENT WISDOM. MODERN GUIDANCE.</T>
      {link(`WhatsApp: ${contact.phoneDisplay}`, () => openLink(contact.whatsapp), 'whatsapp')}
      {link('WhatsApp Channel', () => openLink(contact.whatsappChannel), 'whatsapp')}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
        {link('Instagram', () => openLink(contact.instagram), 'instagram')}
        {link('YouTube', () => openLink(contact.youtube), 'youtube')}
      </View>
      {link(`✉ ${contact.email}`, () => openLink(`mailto:${contact.email}`))}
      {link(`🌐 ${contact.websiteLabel}`, () => openLink(contact.website))}
    </View>
  );
}

const TABS: [string, string, string][] = [['Home', '🏠', 'హోమ్'], ['Catalogue', '☸', 'యక్షిణులు'], ['MantraLibrary', '📿', 'మంత్రాలు'], ['Sadhana', '🪔', 'సాధన'], ['Follow', '➕', 'Follow']];
function TabBar() {
  const nav = useNavigation<any>();
  const current = useRoute().name;
  const go = (name: string) => {
    if (name === current) return;
    if (name === 'Home') nav.popToTop?.();
    else if (current !== 'Home' && TABS.some(([n]) => n === current)) nav.replace(name);
    else nav.navigate(name);
  };
  return (
    <View style={s.bar}>
      {TABS.map(([name, icon, label]) => (
        <Pressable key={name} accessibilityRole="tab" accessibilityLabel={label} onPress={() => go(name)} style={s.tab}>
          <Text style={{ fontSize: 18, lineHeight: 24, height: 24, includeFontPadding: false, color: colors.gold }}>{icon}</Text>
          <Text numberOfLines={1} style={{ fontSize: 11, fontFamily: fonts.te, color: name === current ? colors.lightGold : colors.muted }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Screen({ children, brand = true }: { children: React.ReactNode; brand?: boolean }) {
  const night = useSettings((s) => s.night);
  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: night ? colors.night : colors.midnight }}>
      {!night && <MandalaBg />}
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {brand && <Brand compact />}
        {children}
        <Footer />
      </ScrollView>
      <TabBar />
    </SafeAreaView>
  );
}

export function Card({ children, onPress, accent }: { children: React.ReactNode; onPress?: () => void; accent?: string }) {
  const style = [s.card, accent ? { borderColor: accent } : null];
  return onPress
    ? <Pressable onPress={onPress} android_ripple={{ color: colors.deep }} style={style}>{children}</Pressable>
    : <View style={style}>{children}</View>;
}

export function Btn({ label, onPress, outline, danger, logo }: { label: string; onPress: () => void; outline?: boolean; danger?: boolean; logo?: LogoName }) {
  const c = danger ? colors.danger : colors.gold;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [s.btn, { borderColor: c, backgroundColor: outline ? 'transparent' : c, opacity: pressed ? 0.7 : 1 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {logo && <Logo name={logo} />}
        <T size={14} color={outline ? c : colors.midnight} style={{ textAlign: 'center' }}>{label}</T>
      </View>
    </Pressable>
  );
}

export function Section({ title, children }: { title: string; children: string }) {
  return (
    <Card>
      <T size={16} color={colors.gold}>{title}</T>
      <T size={15} selectable>{children}</T>
    </Card>
  );
}

export function Chips<V extends string | number>({ options, value, onChange }: { options: [V, string][]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={s.chips}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[s.chip, v === value && s.chipOn]}>
          <T size={12} color={v === value ? colors.midnight : colors.softGold}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Heading({ children }: { children: string }) {
  return <T size={21} color={colors.lightGold} style={{ textAlign: 'center', marginBottom: 12 }}>{children}</T>;
}
export function Empty({ text }: { text: string }) {
  return <T color={colors.muted} style={{ textAlign: 'center', marginVertical: 28 }}>{text}</T>;
}
export const useNav = () => useNavigation<any>();

/** Runs an async loader whenever the screen gains focus or deps change. */
export function useLoad<V>(fn: () => Promise<V>, deps: unknown[]): [V | undefined, () => void] {
  const [value, setValue] = useState<V>();
  const [tick, setTick] = useState(0);
  useFocusEffect(useCallback(() => {
    let live = true;
    fn().then((v) => { if (live) setValue(v); }).catch((e) => Alert.alert('Error', String(e?.message ?? e)));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]));
  return [value, useCallback(() => setTick((t) => t + 1), [])];
}

export function useVisit(kind: string, ref: string, title?: string) {
  const visit = useSettings((st) => st.visit);
  useEffect(() => { if (title) visit({ kind, ref, title }); }, [kind, ref, title, visit]);
}

export function SaveButtons({ kind, refId, title }: { kind: string; refId: string; title: string }) {
  const [state, reload] = useLoad(async () => {
    const has = async (t: string) => (await db().run(`SELECT 1 FROM ${t} WHERE kind = ? AND ref = ?`, [kind, refId])).length > 0;
    return { bookmarks: await has('bookmarks'), favourites: await has('favourites') };
  }, [kind, refId]);
  const toggle = async (t: 'bookmarks' | 'favourites') => {
    if (state?.[t]) await db().run(`DELETE FROM ${t} WHERE kind = ? AND ref = ?`, [kind, refId]);
    else await db().run(`INSERT OR REPLACE INTO ${t} (kind, ref, title, created_at) VALUES (?,?,?,?)`, [kind, refId, title, Date.now()]);
    reload();
  };
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
      <View style={{ flex: 1 }}><Btn outline={!state?.bookmarks} label={state?.bookmarks ? '🔖 Bookmarked' : '🔖 Bookmark'} onPress={() => { toggle('bookmarks'); }} /></View>
      <View style={{ flex: 1 }}><Btn outline={!state?.favourites} label={state?.favourites ? '★ Favourite' : '☆ Favourite'} onPress={() => { toggle('favourites'); }} /></View>
    </View>
  );
}

export const inputStyle = {
  borderWidth: 1, borderColor: colors.gold, borderRadius: 12, padding: 12, color: colors.white, marginBottom: 12, fontSize: 16,
};

const s = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, width: '100%', maxWidth: 760, alignSelf: 'center' },
  card: { backgroundColor: colors.royal, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.35)', padding: 14, marginBottom: 12, gap: 4 },
  btn: { borderRadius: 24, borderWidth: 1, paddingVertical: 9, paddingHorizontal: 14, marginVertical: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { borderRadius: 20, borderWidth: 1, borderColor: colors.gold, paddingHorizontal: 11, paddingVertical: 4 },
  chipOn: { backgroundColor: colors.gold },
  bar: { flexDirection: 'row', backgroundColor: colors.royal, borderTopWidth: 1, borderColor: colors.gold },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6 },
});
