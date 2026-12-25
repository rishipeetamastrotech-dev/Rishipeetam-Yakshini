import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Recent = { kind: string; ref: string; title: string };
type State = {
  onboarded: boolean; textScale: number; night: boolean; recents: Recent[];
  set: (p: Partial<State>) => void; visit: (r: Recent) => void;
};

export const useSettings = create<State>()(persist(
  (set) => ({
    onboarded: false, textScale: 1, night: false, recents: [],
    set: (p) => set(p),
    visit: (r) => set((s) => ({ recents: [r, ...s.recents.filter((x) => x.kind !== r.kind || x.ref !== r.ref)].slice(0, 20) })),
  }),
  { name: 'yakshini-settings', storage: createJSONStorage(() => AsyncStorage) },
));
