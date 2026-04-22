// screens/SettingsScreen.js
// Profile, business settings, preferences, support, logout

import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const C = {
  primary:      '#22C55E',
  primaryDark:  '#16A34A',
  primaryDeep:  '#15803D',
  primaryLight: '#DCFCE7',
  primaryFaint: '#F0FDF4',
  bg:           '#F4F7F4',
  white:        '#FFFFFF',
  dark:         '#1A2A1A',
  mid:          '#6B8F6B',
  muted:        '#A0B4A0',
  amber:        '#D97706',
  amberLight:   '#FEF3C7',
  red:          '#E24B4A',
  redLight:     '#FEF2F2',
  border:       '#DDE8DD',
};

const F = {
  regular:   'PlusJakartaSans_400Regular',
  semibold:  'PlusJakartaSans_600SemiBold',
  bold:      'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

// Single settings row
function SettingsRow({ icon, iconBg, iconColor, label, sub, rightElement, onPress, danger }) {
  return (
    <TouchableOpacity
      style={s.row}
      onPress={onPress || (() => Alert.alert(label, `${label} coming soon!`))}
      activeOpacity={0.7}
    >
      <View style={[s.rowIcon, { backgroundColor: iconBg || C.primaryLight }]}>
        <Feather name={icon} size={16} color={iconColor || C.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.rowLabel, { fontFamily: F.bold }, danger && { color: C.red }]}>
          {label}
        </Text>
        {sub ? (
          <Text style={[s.rowSub, { fontFamily: F.semibold }]}>{sub}</Text>
        ) : null}
      </View>
      {rightElement || (
        <Feather name="chevron-right" size={14} color={C.muted} />
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const [notifOn,  setNotifOn]  = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  function handleLogout() {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            // Add: auth.signOut() here when you add authentication
            Alert.alert('Logged Out', 'You have been logged out.');
          },
        },
      ]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>

      {/* ── Header ── */}
      <View style={s.hdr}>
        <Text style={[s.hdrTag, { fontFamily: F.extrabold }]}>PREFERENCES</Text>
        <Text style={[s.hdrBiz, { fontFamily: F.extrabold }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* ── Profile card ── */}
        <TouchableOpacity
          style={s.profileCard}
          activeOpacity={0.8}
          onPress={() => Alert.alert('Edit Profile', 'Profile editing coming soon!')}
        >
          <View style={s.profileAvatar}>
            <Text style={[s.profileAvatarTxt, { fontFamily: F.extrabold }]}>RS</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.profileName,  { fontFamily: F.extrabold }]}>Rajesh Sharma</Text>
            <Text style={[s.profileRole,  { fontFamily: F.bold      }]}>Owner · Sharma Traders</Text>
            <Text style={[s.profileEmail, { fontFamily: F.semibold  }]}>sharma.traders@gmail.com</Text>
          </View>
          <View style={s.editBadge}>
            <Feather name="edit-2" size={13} color={C.primaryDark} />
          </View>
        </TouchableOpacity>

        {/* ── Business section ── */}
        <View style={s.sec}>
          <Text style={[s.secLabel, { fontFamily: F.extrabold }]}>BUSINESS</Text>
          <View style={s.group}>
            <SettingsRow icon="briefcase" label="Business Profile"    sub="Name, address, logo"           />
            <View style={s.rowDivider} />
            <SettingsRow icon="users"     label="Users & Permissions" sub="Manage staff access"            />
            <View style={s.rowDivider} />
            <SettingsRow icon="dollar-sign" label="Tax"    sub="Rs. · VAT / TAX settings"       />
          </View>
        </View>

        {/* ── Data section ── */}
        <View style={s.sec}>
          <Text style={[s.secLabel, { fontFamily: F.extrabold }]}>DATA</Text>
          <View style={s.group}>
            <SettingsRow
              icon="upload-cloud"
              iconBg={C.primaryLight}
              label="Backup & Restore"
              sub="Last backup: Today 10:00 AM"
            />
            <View style={s.rowDivider} />
            <SettingsRow
              icon="download"
              label="Export All Data"
              sub="Download all records"
            />
          </View>
        </View>

        {/* ── Preferences section ── */}
        <View style={s.sec}>
          <Text style={[s.secLabel, { fontFamily: F.extrabold }]}>PREFERENCES</Text>
          <View style={s.group}>
            <SettingsRow
              icon="bell"
              label="Notifications"
              sub="Due dates, low stock alerts"
              onPress={() => {}}
              rightElement={
                <Switch
                  value={notifOn}
                  onValueChange={setNotifOn}
                  trackColor={{ false: C.border, true: C.primary }}
                  thumbColor={C.white}
                  ios_backgroundColor={C.border}
                />
              }
            />
            <View style={s.rowDivider} />
            <SettingsRow
              icon="moon"
              label="Dark Mode"
              sub="Coming soon"
              onPress={() => {}}
              rightElement={
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: C.border, true: C.primary }}
                  thumbColor={C.white}
                  ios_backgroundColor={C.border}
                />
              }
            />
            <View style={s.rowDivider} />
            <SettingsRow
              icon="shield"
              iconBg={C.amberLight}
              iconColor={C.amber}
              label="Security & PIN"
              sub="App lock, fingerprint"
            />
          </View>
        </View>

        {/* ── Support section ── */}
        <View style={s.sec}>
          <Text style={[s.secLabel, { fontFamily: F.extrabold }]}>SUPPORT</Text>
          <View style={s.group}>
            <SettingsRow icon="help-circle"          label="Help & Support"  sub="FAQs, contact us"     />
            <View style={s.rowDivider} />
            <SettingsRow icon="star"                 label="Rate the App"    sub="Leave a review"       />
            <View style={s.rowDivider} />
            <SettingsRow icon="info"                 label="About"           sub="Version 1.0.0"        />
          </View>
        </View>

        {/* ── App info strip ── */}
        <View style={s.appInfo}>
          <Text style={[s.appInfoTxt, { fontFamily: F.semibold }]}>
            BizTrack Manager · v1.0.0
          </Text>
        </View>

        {/* ── Logout button ── */}
        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Feather name="log-out" size={16} color={C.red} />
          <Text style={[s.logoutTxt, { fontFamily: F.extrabold }]}>Logout</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  hdr:     { backgroundColor: C.primaryDeep, padding: 18, paddingBottom: 22 },
  hdrTag:  { color: 'rgba(255,255,255,0.38)', fontSize: 10, letterSpacing: 1.4, marginBottom: 3 },
  hdrBiz:  { color: '#fff', fontSize: 20, letterSpacing: -0.3 },

  profileCard:      { backgroundColor: C.white, margin: 14, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 0.5, borderColor: C.border },
  profileAvatar:    { width: 56, height: 56, borderRadius: 28, backgroundColor: C.primaryDeep, justifyContent: 'center', alignItems: 'center' },
  profileAvatarTxt: { color: '#fff', fontSize: 20 },
  profileName:      { fontSize: 15, color: C.dark },
  profileRole:      { fontSize: 12, color: C.mid, marginTop: 2 },
  profileEmail:     { fontSize: 11, color: C.muted, marginTop: 1 },
  editBadge:        { width: 30, height: 30, borderRadius: 15, backgroundColor: C.primaryLight, justifyContent: 'center', alignItems: 'center' },

  sec:      { paddingHorizontal: 14, paddingBottom: 6 },
  secLabel: { fontSize: 10, color: C.muted, letterSpacing: 0.8, marginBottom: 8, marginTop: 8, paddingLeft: 4 },
  group:    { backgroundColor: C.white, borderRadius: 16, borderWidth: 0.5, borderColor: C.border, overflow: 'hidden' },

  row:         { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 11 },
  rowIcon:     { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  rowLabel:    { fontSize: 13, color: C.dark },
  rowSub:      { fontSize: 10, color: C.muted, marginTop: 1 },
  rowDivider:  { height: 0.5, backgroundColor: '#F0F4F0', marginLeft: 60 },

  appInfo:    { alignItems: 'center', paddingVertical: 16 },
  appInfoTxt: { fontSize: 12, color: C.muted },
  appInfoSub: { fontSize: 10, color: C.muted, marginTop: 3 },

  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 14, backgroundColor: C.redLight, borderRadius: 16, paddingVertical: 15, borderWidth: 1, borderColor: '#FECACA', marginBottom: 10 },
  logoutTxt: { fontSize: 15, color: C.red },
});
