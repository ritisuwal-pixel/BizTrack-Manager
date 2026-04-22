// screens/PartiesScreen.js
// Customers & Suppliers with balances + Party Detail drill screen

import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, TextInput, Alert, ActivityIndicator,
  Dimensions, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { addParty, listenParties, updateParty, listenTransactions } from '../firebase/config';

const SW = Dimensions.get('window').width;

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
  purple:       '#7F77DD',
  purpleLight:  '#EEEDFE',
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

// Avatar initials from name
function getInitials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase()).join('');
}

// Pick a color based on the first letter
const AVATAR_COLORS = [C.primaryDeep, C.purple, C.amber, C.red, '#0891B2'];
function avatarColor(name = '') {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

// ── Party Detail Screen (full screen overlay) ─────────────────
function PartyDetail({ party, transactions, onClose }) {
  const [tab, setTab] = useState('Overview');

  // Transactions that belong to this party
  const partyTxns = transactions.filter(
    t => (t.party || '').toLowerCase() === (party.name || '').toLowerCase()
  );

  const totalBilled = partyTxns
    .filter(t => t.type === 'Sale' || t.type === 'Purchase')
    .reduce((a, t) => a + Number(t.amount || 0), 0);

  const totalPaid = partyTxns
    .filter(t => t.type === 'Payment')
    .reduce((a, t) => a + Number(t.amount || 0), 0);

  const balance = totalBilled - totalPaid;

  return (
    <View style={ps.screen}>
      {/* Header */}
      <View style={ps.hdr}>
        <TouchableOpacity style={ps.backBtn} onPress={onClose}>
          <Feather name="arrow-left" size={18} color="#fff" />
        </TouchableOpacity>
        <Text style={[ps.hdrTitle, { fontFamily: F.extrabold }]}>Party Details</Text>
        <View style={{ width: 34 }} />
      </View>

      {/* Party card */}
      <View style={ps.partyCard}>
        <View style={[ps.avatar, { backgroundColor: avatarColor(party.name) }]}>
          <Text style={[ps.avatarTxt, { fontFamily: F.extrabold }]}>
            {getInitials(party.name)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[ps.partyName, { fontFamily: F.extrabold }]}>{party.name}</Text>
          <Text style={[ps.partyType, { fontFamily: F.semibold }]}>{party.type || 'Customer'}</Text>
          {party.phone ? (
            <Text style={[ps.partyPhone, { fontFamily: F.semibold }]}>{party.phone}</Text>
          ) : null}
        </View>
        <View style={ps.contactBtns}>
          {party.phone ? (
            <TouchableOpacity style={ps.contactBtn}>
              <Feather name="phone" size={15} color={C.primaryDark} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={[ps.contactBtn, { backgroundColor: '#E7FFF0' }]}>
            <Feather name="message-circle" size={15} color={C.primaryDark} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Balance row */}
      <View style={ps.balRow}>
        {[
          { label: 'Total Billed', val: totalBilled,    color: C.dark        },
          { label: 'Total Paid',   val: totalPaid,      color: C.primaryDark },
          { label: balance >= 0 ? 'Receivable' : 'Payable',
            val: Math.abs(balance),
            color: balance > 0 ? C.red : C.primaryDark },
        ].map((item) => (
          <View key={item.label} style={ps.balCard}>
            <Text style={[ps.balLbl, { fontFamily: F.semibold }]}>{item.label}</Text>
            <Text style={[ps.balAmt, { fontFamily: F.extrabold, color: item.color }]}>
              Rs. {item.val.toLocaleString('en-IN')}
            </Text>
          </View>
        ))}
      </View>

      {/* Tabs */}
      <View style={ps.tabBar}>
        {['Overview', 'Transactions'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[ps.tab, tab === t && ps.tabOn]}
            onPress={() => setTab(t)}
          >
            <Text style={[ps.tabTxt, { fontFamily: F.bold }, tab === t && ps.tabTxtOn]}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {tab === 'Overview' ? (
          <View style={{ gap: 10 }}>
            {[
              { label: 'Party Type',          val: party.type || 'Customer'  },
              { label: 'Phone',               val: party.phone || 'Not added' },
              { label: 'Total Transactions',  val: partyTxns.length           },
              { label: 'Notes',               val: party.notes || 'None'      },
              { label: 'Added',               val: party.createdAt ? new Date(party.createdAt).toLocaleDateString('en-IN') : 'Unknown' },
            ].map((row) => (
              <View key={row.label} style={ps.infoRow}>
                <Text style={[ps.infoLbl, { fontFamily: F.semibold }]}>{row.label}</Text>
                <Text style={[ps.infoVal, { fontFamily: F.bold }]}>{row.val}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View>
            {partyTxns.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 40, gap: 8 }}>
                <Feather name="inbox" size={28} color={C.muted} />
                <Text style={[{ color: C.muted, fontSize: 13 }, { fontFamily: F.semibold }]}>
                  No transactions with this party
                </Text>
              </View>
            ) : (
              <View style={ps.txnCard}>
                {partyTxns.map((t, i) => {
                  const isCredit = t.type === 'Sale' || t.type === 'Payment';
                  return (
                    <View key={t.id} style={[ps.txnRow, i > 0 && ps.txnBorder]}>
                      <View style={[ps.txnIcon, { backgroundColor: isCredit ? C.primaryLight : C.redLight }]}>
                        <Feather name={isCredit ? 'arrow-up' : 'arrow-down'} size={14} color={isCredit ? C.primaryDark : C.red} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[ps.txnName, { fontFamily: F.bold }]}>{t.type}</Text>
                        <Text style={[ps.txnMeta, { fontFamily: F.semibold }]}>
                          {t.date || 'Today'} · {t.paymentMethod || 'Cash'}
                        </Text>
                      </View>
                      <Text style={[ps.txnAmt, { color: isCredit ? C.primaryDark : C.red, fontFamily: F.extrabold }]}>
                        Rs. {Number(t.amount || 0).toLocaleString('en-IN')}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ── Add Party Modal ───────────────────────────────────────────
function AddPartyModal({ visible, onClose }) {
  const [name,  setName]  = useState('');
  const [phone, setPhone] = useState('');
  const [type,  setType]  = useState('Customer');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  function reset() { setName(''); setPhone(''); setType('Customer'); setNotes(''); }

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Error', 'Party name is required'); return; }
    setSaving(true);
    try {
      await addParty({ name, phone, type, notes });
      reset(); onClose();
    } catch (e) {
      Alert.alert('Error', 'Could not save. Check Firebase.');
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.modalOverlay}
      >
        <View style={s.modalSheet}>
          <View style={s.sheetHandle} />
          <View style={s.modalHdr}>
            <Text style={[s.modalTitle, { fontFamily: F.extrabold }]}>Add Party</Text>
            <TouchableOpacity onPress={() => { reset(); onClose(); }}>
              <Feather name="x" size={20} color={C.mid} />
            </TouchableOpacity>
          </View>

          {/* Customer / Supplier toggle */}
          <View style={s.typeToggle}>
            {['Customer', 'Supplier'].map((t) => (
              <TouchableOpacity
                key={t}
                style={[s.toggleBtn, type === t && s.toggleBtnOn]}
                onPress={() => setType(t)}
              >
                <Feather
                  name={t === 'Customer' ? 'user' : 'truck'}
                  size={14}
                  color={type === t ? '#fff' : C.mid}
                />
                <Text style={[s.toggleTxt, { fontFamily: F.bold }, type === t && { color: '#fff' }]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Name *</Text>
          <TextInput
            style={[s.inputFull, { fontFamily: F.semibold }]}
            value={name} onChangeText={setName}
            placeholder="e.g. Ram Traders"
            placeholderTextColor={C.muted}
          />

          <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Phone</Text>
          <TextInput
            style={[s.inputFull, { fontFamily: F.semibold }]}
            value={phone} onChangeText={setPhone}
            placeholder="+977 98765 43210"
            placeholderTextColor={C.muted}
            keyboardType="phone-pad"
          />

          <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Notes</Text>
          <TextInput
            style={[s.inputFull, s.inputMulti, { fontFamily: F.semibold }]}
            value={notes} onChangeText={setNotes}
            placeholder="e.g. Regular customer"
            placeholderTextColor={C.muted}
            multiline numberOfLines={3}
          />

          <TouchableOpacity style={s.saveBtn} onPress={handleSave} disabled={saving}>
            {saving
              ? <ActivityIndicator color="#fff" />
              : <Text style={[s.saveBtnTxt, { fontFamily: F.extrabold }]}>Add Party</Text>
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Party row card ────────────────────────────────────────────
function PartyRow({ party, onPress }) {
  const bal = Number(party.balance || 0);
  return (
    <TouchableOpacity style={s.partyRow} onPress={onPress} activeOpacity={0.75}>
      <View style={[s.avatar, { backgroundColor: avatarColor(party.name) }]}>
        <Text style={[s.avatarTxt, { fontFamily: F.extrabold }]}>{getInitials(party.name)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.partyName, { fontFamily: F.bold }]} numberOfLines={1}>{party.name}</Text>
        {party.phone ? (
          <Text style={[s.partyPhone, { fontFamily: F.semibold }]}>{party.phone}</Text>
        ) : null}
      </View>
      {bal !== 0 ? (
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[s.partyBalLbl, { fontFamily: F.semibold }]}>
            {bal > 0 ? 'Receivable' : 'Payable'}
          </Text>
          <Text style={[s.partyBal, { fontFamily: F.extrabold, color: bal > 0 ? C.red : C.primaryDark }]}>
            Rs. {Math.abs(bal).toLocaleString('en-IN')}
          </Text>
        </View>
      ) : null}
      <Feather name="chevron-right" size={14} color={C.muted} style={{ marginLeft: 6 }} />
    </TouchableOpacity>
  );
}

// ── Main Parties Screen ───────────────────────────────────────
export default function PartiesScreen() {
  const [parties,      setParties]      = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab,    setActiveTab]    = useState('Customers');
  const [search,       setSearch]       = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [detailParty,  setDetailParty]  = useState(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const unsubParties = listenParties((data) => { setParties(data); setLoading(false); });
    const unsubTxns    = listenTransactions((data) => setTransactions(data));
    return () => { unsubParties(); unsubTxns(); };
  }, []);

  const filtered = parties.filter((p) => {
    const matchType = (p.type || 'Customer') === activeTab.slice(0, -1); // "Customers" → "Customer"
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  if (detailParty) {
    return (
      <PartyDetail
        party={detailParty}
        transactions={transactions}
        onClose={() => setDetailParty(null)}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>

      {/* ── Header ── */}
      <View style={s.hdr}>
        <View style={s.hdrTop}>
          <View>
            <Text style={[s.hdrTag, { fontFamily: F.extrabold }]}>DIRECTORY</Text>
            <Text style={[s.hdrBiz, { fontFamily: F.extrabold }]}>Parties</Text>
          </View>
          <TouchableOpacity style={s.addFab} onPress={() => setShowModal(true)}>
            <Feather name="user-plus" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Count pills */}
        <View style={s.countRow}>
          {[
            { label: 'Customers', icon: 'user',  count: parties.filter(p => (p.type || 'Customer') === 'Customer').length },
            { label: 'Suppliers', icon: 'truck', count: parties.filter(p => p.type === 'Supplier').length },
          ].map((item) => (
            <View key={item.label} style={s.countPill}>
              <Feather name={item.icon} size={12} color="rgba(255,255,255,0.6)" />
              <Text style={[s.countNum, { fontFamily: F.extrabold }]}>{item.count}</Text>
              <Text style={[s.countLbl, { fontFamily: F.semibold }]}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Customer / Supplier tabs ── */}
      <View style={s.mainTabBar}>
        {['Customers', 'Suppliers'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.mainTab, activeTab === tab && s.mainTabOn]}
            onPress={() => setActiveTab(tab)}
          >
            <Feather
              name={tab === 'Customers' ? 'user' : 'truck'}
              size={13}
              color={activeTab === tab ? C.primaryDeep : C.muted}
            />
            <Text style={[s.mainTabTxt, { fontFamily: F.bold }, activeTab === tab && s.mainTabTxtOn]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Search ── */}
      <View style={s.searchWrap}>
        <Feather name="search" size={15} color={C.muted} />
        <TextInput
          style={[s.searchInput, { fontFamily: F.semibold }]}
          value={search} onChangeText={setSearch}
          placeholder={`Search ${activeTab.toLowerCase()}...`}
          placeholderTextColor={C.muted}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Feather name="x" size={15} color={C.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* ── Party list ── */}
      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={s.emptyState}>
              <View style={s.emptyIcon}>
                <Feather name="users" size={28} color={C.muted} />
              </View>
              <Text style={[s.emptyTxt, { fontFamily: F.extrabold }]}>
                No {activeTab.toLowerCase()} yet
              </Text>
              <Text style={[s.emptySub, { fontFamily: F.semibold }]}>
                Tap + to add your first {activeTab.slice(0, -1).toLowerCase()}
              </Text>
            </View>
          ) : (
            <View style={s.listCard}>
              {filtered.map((party, i) => (
                <View key={party.id}>
                  {i > 0 && <View style={s.divider} />}
                  <PartyRow party={party} onPress={() => setDetailParty(party)} />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <AddPartyModal visible={showModal} onClose={() => setShowModal(false)} />
    </View>
  );
}

// ── Party Detail sub-styles ───────────────────────────────────
const ps = StyleSheet.create({
  screen:   { flex: 1, backgroundColor: C.bg },
  hdr:      { backgroundColor: C.primaryDeep, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16 },
  backBtn:  { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  hdrTitle: { color: '#fff', fontSize: 17 },
  partyCard:{ backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12, borderBottomWidth: 0.5, borderBottomColor: C.border },
  avatar:   { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  avatarTxt:{ color: '#fff', fontSize: 18 },
  partyName:{ fontSize: 16, color: C.dark },
  partyType:{ fontSize: 12, color: C.mid, marginTop: 2 },
  partyPhone:{ fontSize: 12, color: C.muted, marginTop: 1 },
  contactBtns: { gap: 7 },
  contactBtn:  { width: 32, height: 32, borderRadius: 16, backgroundColor: C.primaryLight, justifyContent: 'center', alignItems: 'center' },
  balRow:   { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: C.white, borderBottomWidth: 0.5, borderBottomColor: C.border },
  balCard:  { flex: 1, backgroundColor: C.bg, borderRadius: 10, padding: 10, alignItems: 'center' },
  balLbl:   { fontSize: 9, color: C.muted, textAlign: 'center' },
  balAmt:   { fontSize: 13, marginTop: 3, textAlign: 'center' },
  tabBar:   { flexDirection: 'row', backgroundColor: C.white, borderBottomWidth: 0.5, borderBottomColor: C.border },
  tab:      { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn:    { borderBottomColor: C.primaryDeep },
  tabTxt:   { fontSize: 13, color: C.muted },
  tabTxtOn: { color: C.primaryDeep },
  infoRow:  { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.white, padding: 13, borderRadius: 12, borderWidth: 0.5, borderColor: C.border },
  infoLbl:  { fontSize: 12, color: C.mid },
  infoVal:  { fontSize: 13, color: C.dark },
  txnCard:  { backgroundColor: C.white, borderRadius: 14, borderWidth: 0.5, borderColor: C.border, overflow: 'hidden' },
  txnRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  txnBorder:{ borderTopWidth: 0.5, borderTopColor: '#F0F4F0' },
  txnIcon:  { width: 32, height: 32, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  txnName:  { fontSize: 13, color: C.dark },
  txnMeta:  { fontSize: 10, color: C.muted, marginTop: 2 },
  txnAmt:   { fontSize: 13, marginLeft: 'auto' },
});

const s = StyleSheet.create({
  hdr:     { backgroundColor: C.primaryDeep, padding: 18, paddingBottom: 20 },
  hdrTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  hdrTag:  { color: 'rgba(255,255,255,0.38)', fontSize: 10, letterSpacing: 1.4, marginBottom: 3 },
  hdrBiz:  { color: '#fff', fontSize: 20, letterSpacing: -0.3 },
  addFab:  { width: 38, height: 38, borderRadius: 19, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },
  countRow:  { flexDirection: 'row', gap: 8 },
  countPill: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: 10, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  countNum:  { color: '#fff', fontSize: 16 },
  countLbl:  { color: 'rgba(255,255,255,0.42)', fontSize: 10 },
  mainTabBar:{ flexDirection: 'row', backgroundColor: C.white, borderBottomWidth: 0.5, borderBottomColor: C.border },
  mainTab:   { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  mainTabOn: { borderBottomColor: C.primaryDeep },
  mainTabTxt:{ fontSize: 13, color: C.muted },
  mainTabTxtOn: { color: C.primaryDeep },
  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, margin: 12, marginBottom: 8, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8, borderWidth: 0.5, borderColor: C.border },
  searchInput: { flex: 1, fontSize: 13, color: C.dark },
  listCard:  { marginHorizontal: 12, backgroundColor: C.white, borderRadius: 16, borderWidth: 0.5, borderColor: C.border, overflow: 'hidden' },
  partyRow:  { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 11 },
  divider:   { height: 0.5, backgroundColor: '#F0F4F0', marginLeft: 62 },
  avatar:    { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarTxt: { color: '#fff', fontSize: 14 },
  partyName: { fontSize: 13, color: C.dark },
  partyPhone:{ fontSize: 11, color: C.muted, marginTop: 2 },
  partyBalLbl: { fontSize: 9, color: C.muted },
  partyBal:    { fontSize: 12 },
  centered:   { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon:  { width: 56, height: 56, borderRadius: 18, backgroundColor: C.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  emptyTxt:   { fontSize: 15, color: C.dark },
  emptySub:   { fontSize: 12, color: C.muted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet:   { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingTop: 12, maxHeight: '90%' },
  sheetHandle:  { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 16 },
  modalHdr:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  modalTitle:   { fontSize: 17, color: C.dark },
  typeToggle:   { flexDirection: 'row', backgroundColor: C.bg, borderRadius: 12, padding: 4, marginBottom: 4 },
  toggleBtn:    { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 9 },
  toggleBtnOn:  { backgroundColor: C.primaryDeep },
  toggleTxt:    { fontSize: 13, color: C.mid },
  fieldLbl:     { fontSize: 11, color: C.mid, marginBottom: 7, marginTop: 14, letterSpacing: 0.3 },
  inputFull:    { backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.dark, borderWidth: 1, borderColor: C.border },
  inputMulti:   { height: 76, textAlignVertical: 'top' },
  saveBtn:      { backgroundColor: C.primaryDeep, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 20, marginBottom: 8 },
  saveBtnTxt:   { color: '#fff', fontSize: 15 },
});
