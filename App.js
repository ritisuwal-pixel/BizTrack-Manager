// App.js
// Root file — paste your existing HomeScreen code here, then this file wires
// all screens together with the bottom nav (now includes Settings at the end).

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView, StatusBar,
  StyleSheet,
  Text, TouchableOpacity,
  View
} from 'react-native';

// ── Import all screens ────────────────────────────────────────
import HomeScreen from './screens/HomeScreen';
import InventoryScreen from './screens/InventoryScreen';
import PartiesScreen from './screens/PartiesScreen';
import ReportsScreen from './screens/ReportsScreen';
import SettingsScreen from './screens/SettingsScreen';
import TransactionsScreen from './screens/TransactionsScreen';

// ─── Colour tokens (same everywhere) ─────────────────────────
const C = {
  primary:     '#22C55E',
  primaryDark: '#16A34A',
  primaryDeep: '#15803D',
  primaryLight:'#DCFCE7',
  bg:          '#F4F7F4',
  white:       '#FFFFFF',
  dark:        '#1A2A1A',
  mid:         '#6B8F6B',
  muted:       '#A0B4A0',
  red:         '#E24B4A',
  border:      '#DDE8DD',
};

const F = {
  semibold:  'PlusJakartaSans_600SemiBold',
  bold:      'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

// ── Nav items ────────────────────
const NAV = [
  { key: 'home',         label: 'Home',         icon: 'home'        },
  { key: 'transactions', label: 'Transactions', icon: 'list'        },
  { key: 'inventory',    label: 'Inventory',    icon: 'package'     },
  { key: 'parties',      label: 'Parties',      icon: 'users'       },
  { key: 'reports',      label: 'Reports',      icon: 'bar-chart-2' },
  { key: 'settings',     label: 'Settings',     icon: 'settings'    }, // ← NEW
];

// ── Root App ──────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showNotif, setShowNotif] = useState(false);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  // Render the right screen for the active tab
  function renderScreen() {
    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen
            onBellPress={() => setShowNotif(v => !v)}
            showNotif={showNotif}
          />
        );
      case 'transactions': return <TransactionsScreen />;
      case 'inventory':    return <InventoryScreen />;
      case 'parties':      return <PartiesScreen />;
      case 'reports':      return <ReportsScreen />;
      case 'settings':     return <SettingsScreen />;
      default:             return null;
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.primaryDeep} />

      {/* Screen content */}
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {renderScreen()}
      </View>

      {/* ── Bottom Nav Bar (6 tabs, Settings at end) ── */}
      <View style={s.nav}>
        {NAV.map((item) => {
          const on = activeTab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={s.navItem}
              onPress={() => {
                setActiveTab(item.key);
                setShowNotif(false); // close notif panel when switching tabs
              }}
              activeOpacity={0.7}
            >
              <View style={[s.navIconBox, { backgroundColor: on ? C.primaryLight : C.bg }]}>
                <Feather name={item.icon} size={15} color={on ? C.primaryDeep : C.muted} />
              </View>
              <Text style={[
                s.navLabel,
                { fontFamily: on ? F.extrabold : F.bold },
                { color: on ? C.primaryDeep : C.muted },
              ]}>
                {item.label}
              </Text>
              {on && <View style={s.navDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primaryDeep },

  // Bottom nav — slightly smaller labels to fit 6 items
  nav:        { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 0.5, borderTopColor: C.border, paddingVertical: 7, paddingBottom: 12 },
  navItem:    { flex: 1, alignItems: 'center', gap: 3 },
  navIconBox: { width: 26, height: 26, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  navLabel:   { fontSize: 7.5, letterSpacing: 0.1 },
  navDot:     { width: 4, height: 4, borderRadius: 2, backgroundColor: C.primaryDeep },
});
