import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as M from '../screens/main';
import * as Y from '../screens/yakshini';
import { useSettings } from '../store/settings';
import { colors } from '../theme/theme';

export const routes: [string, string, React.ComponentType<any>][] = [
  ['Home', 'రిషిపీఠం', M.Home],
  ['Catalogue', 'యక్షిణీ సూచిక', Y.Catalogue],
  ['Profile', 'యక్షిణి', Y.Profile],
  ['MantraLibrary', 'మంత్రాలు', Y.MantraLibrary],
  ['Sadhana', 'సాధనా విధి', M.Articles],
  ['Tantra', 'తంత్ర జ్ఞానం', M.Articles],
  ['GuruDiksha', 'గురుదీక్ష', M.Articles],
  ['Article', 'వ్యాసం', M.Article],
  ['Stotra', 'స్తోత్ర · కవచం', M.Stotra],
  ['YantraGallery', 'యంత్రాలు', Y.YantraGallery],
  ['Search', 'శోధన', M.Search],
  ['MySpace', 'నా సంగ్రహం', M.MySpace],
  ['Notes', 'గమనికలు', M.Notes],
  ['Settings', 'Settings', M.Settings],
  ['Follow', 'Follow', M.Follow],
];

const Stack = createNativeStackNavigator();
const theme = { ...DefaultTheme, dark: true, colors: { ...DefaultTheme.colors, primary: colors.gold, background: colors.midnight, card: colors.royal, text: colors.lightGold, border: colors.deep } };

export function AppNavigator() {
  const onboarded = useSettings((s) => s.onboarded);
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ animation: 'fade_from_bottom' }}>
        {onboarded
          ? routes.map(([name, title, C]) => <Stack.Screen key={name} name={name} component={C} options={{ title }} />)
          : <Stack.Screen name="Onboarding" component={M.Onboarding} options={{ headerShown: false }} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
