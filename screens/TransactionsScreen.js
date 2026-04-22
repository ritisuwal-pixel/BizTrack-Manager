// screens/TransactionsScreen.js
// All transactions with filter tabs + Add Transaction modal

import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions, KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { addTransaction, deleteTransaction, listenTransactions } from '../firebase/config';

const SW = Dimensions.get('window').width;

// ── Colour Tokens --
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

// Config for each transaction type
const TYPE_CONFIG = {
  Sale:     { color: C.primary,     bg: C.primaryLight, icon: 'trending-up',   label: 'Cash In'  },
  Purchase: { color: C.purple,      bg: C.purpleLight,  icon: 'shopping-bag',  label: 'Cash Out' },
  Expense:  { color: C.amber,       bg: C.amberLight,   icon: 'file-text',     label: 'Expense'  },
  'Payment In':  { color: C.primaryDark, bg: C.primaryLight,  icon:'arrow-down-circle', label: 'Payment In'},
  'Payment Out': { color: C.red , bg: C.redLight,  icon:'arrow-up-circle', label: 'Payment Out'},
};

const FILTER_TABS = ['All', 'Sale', 'Purchase', 'Expense', 'Payment In', 'Payment Out'];
const PAYMENT_METHODS = ['Cash', 'Bank', 'Esewa', 'Cheque'];
const TRANSACTION_TYPES = ['Sale', 'Purchase', 'Expense', 'Payment In', 'Payment Out'];

// ── Single transaction row ────────────────────────────────────
function TxnRow({ item, onDelete }) {
  const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.Expense;

  // Format timestamp to readable date
  const dateStr = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : item.date || 'Today';

  return (
    <View style={s.txnRow}>
      <View style={[s.txnIconBox, { backgroundColor: cfg.bg }]}>
        <Feather name={cfg.icon} size={16} color={cfg.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.txnName, { fontFamily: F.bold }]} numberOfLines={1}>
          {item.party || item.type}
        </Text>
        <Text style={[s.txnMeta, { fontFamily: F.semibold }]}>
          {dateStr} · {item.paymentMethod || 'Cash'}
        </Text>
        {item.notes ? (
          <Text style={[s.txnNotes, { fontFamily: F.regular }]} numberOfLines={1}>
            {item.notes}
          </Text>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={[s.txnAmt, { color: cfg.color, fontFamily: F.extrabold }]}>
          Rs. {Number(item.amount || 0).toLocaleString('en-IN')}
        </Text>
        <View style={[s.typeBadge, { backgroundColor: cfg.bg }]}>
          <Text style={[s.typeBadgeTxt, { color: cfg.color, fontFamily: F.bold }]}>
            {cfg.label}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={s.deleteBtn}
        onPress={() =>
          Alert.alert('Delete', 'Delete this transaction?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
          ])
        }
      >
        <Feather name="trash-2" size={14} color={C.muted} />
      </TouchableOpacity>
    </View>
  );
}

// ── Add Transaction Modal ─────────────────────────────────────
function AddTxnModal({ visible, onClose }) {
  const [type, setType]     = useState('Sale');
  const [amount, setAmount] = useState('');
  const [party, setParty]   = useState('');
  const [method, setMethod] = useState('Cash');
  const [notes, setNotes]   = useState('');
  const [saving, setSaving] = useState(false);

  function reset() {
    setType('Sale'); setAmount(''); setParty('');
    setMethod('Cash'); setNotes(''); setSaving(false);
  }

  async function handleSave() {
    if (!amount || isNaN(Number(amount))) {
      Alert.alert('Error', 'Please enter a valid amount'); return;
    }
    setSaving(true);
    try {
      await addTransaction({
        type, amount: Number(amount), party, paymentMethod: method,
        notes, date: new Date().toLocaleDateString('en-IN'),
      });
      reset(); onClose();
    } catch (e) {
      Alert.alert('Error', 'Could not save. Check Firebase.');
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  const cfg = TYPE_CONFIG[type];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.modalOverlay}
      >
        <View style={s.modalSheet}>
          {/* Handle bar */}
          <View style={s.sheetHandle} />

          <View style={s.modalHdr}>
            <Text style={[s.modalTitle, { fontFamily: F.extrabold }]}>Add Transaction</Text>
            <TouchableOpacity onPress={() => { reset(); onClose(); }}>
              <Feather name="x" size={20} color={C.mid} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Type selector */}
            <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Type</Text>
            <View style={s.typeRow}>
              {TRANSACTION_TYPES.map((t) => {
                const c = TYPE_CONFIG[t];
                const on = type === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[s.typeBtn, on && { borderColor: c.color, backgroundColor: c.bg }]}
                    onPress={() => setType(t)}
                  >
                    <View style={[s.typeBtnIcon, { backgroundColor: on ? c.color : C.bg }]}>
                      <Feather name={c.icon} size={16} color={on ? '#fff' : C.muted} />
                    </View>
                    <Text style={[s.typeBtnTxt, { fontFamily: F.bold, color: on ? c.color : C.mid }]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Amount */}
            <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Amount *</Text>
            <View style={s.inputBox}>
              <Text style={[s.inputPrefix, { fontFamily: F.bold }]}>Rs.</Text>
              <TextInput
                style={[s.input, { fontFamily: F.extrabold }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="numeric"
                placeholderTextColor={C.muted}
              />
            </View>

            {/* Party */}
            <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Party Name</Text>
            <TextInput
              style={[s.inputFull, { fontFamily: F.semibold }]}
              value={party}
              onChangeText={setParty}
              placeholder="e.g. Ram Traders"
              placeholderTextColor={C.muted}
            />

            {/* Payment Method */}
            <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Payment Method</Text>
            <View style={s.methodRow}>
              {PAYMENT_METHODS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[s.methodBtn, method === m && { backgroundColor: C.primaryDeep, borderColor: C.primaryDeep }]}
                  onPress={() => setMethod(m)}
                >
                  <Text style={[s.methodTxt, { fontFamily: F.bold }, method === m && { color: '#fff' }]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Notes */}
            <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>Notes (Optional)</Text>
            <TextInput
              style={[s.inputFull, s.inputMulti, { fontFamily: F.semibold }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add a note..."
              placeholderTextColor={C.muted}
              multiline
              numberOfLines={3}
            />

            {/* Save button */}
            <TouchableOpacity
              style={[s.saveBtn, { backgroundColor: cfg.color }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator color="#fff" />
                : <Text style={[s.saveBtnTxt, { fontFamily: F.extrabold }]}>Save Transaction</Text>
              }
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Main Transactions Screen ──────────────────────────────────
export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter]   = useState('All');
  const [search, setSearch]   = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Listen to Firebase real-time
  useEffect(() => {
    const unsub = listenTransactions((data) => {
      setTransactions(data);
      setLoading(false);
    });
    return () => unsub(); // stop listening when screen unmounts
  }, []);

  // Filter by tab + search text
  const filtered = transactions.filter((t) => {
    const matchTab    = filter === 'All' || t.type === filter;
    const matchSearch = !search ||
      (t.party || '').toLowerCase().includes(search.toLowerCase()) ||
      String(t.amount).includes(search);
    return matchTab && matchSearch;
  });

  // Totals for the summary cards at the top
  const totals = transactions.reduce((acc, t) => {
    const amt = Number(t.amount) || 0;
    if (t.type === 'Sale')     acc.sales     += amt;
    if (t.type === 'Purchase') acc.purchases += amt;
    if (t.type === 'Expense')  acc.expenses  += amt;
   if (t.type === 'Payment In') acc.paymentIn += amt;
if (t.type === 'Payment Out') acc.paymentOut += amt;
    return acc;
  }, { sales: 0, purchases: 0, expenses: 0, paymentIn: 0, paymentOut:0 });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>

      {/* ── Header ── */}
      <View style={s.hdr}>
        <View style={s.hdrTop}>
          <View>
            <Text style={[s.hdrTag,  { fontFamily: F.extrabold }]}>RECORDS</Text>
            <Text style={[s.hdrBiz,  { fontFamily: F.extrabold }]}>Transactions</Text>
          </View>
          <TouchableOpacity style={s.addFab} onPress={() => setShowModal(true)}>
            <Feather name="plus" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Summary pills */}
        <View style={s.summaryRow}>
          {[
            { label: 'Sales',     val: totals.sales,     color: C.primary  },
            { label: 'Purchases', val: totals.purchases, color: C.purple   },
            { label: 'Expenses',  val: totals.expenses,  color: C.amber    },
          ].map((item) => (
            <View key={item.label} style={s.summaryPill}>
              <View style={[s.summaryDot, { backgroundColor: item.color }]} />
              <View>
                <Text style={[s.summaryLbl, { fontFamily: F.semibold }]}>{item.label}</Text>
                <Text style={[s.summaryAmt, { fontFamily: F.extrabold, color: item.color }]}>
                  Rs. {item.val.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* ── Search bar ── */}
      <View style={s.searchWrap}>
        <Feather name="search" size={15} color={C.muted} />
        <TextInput
          style={[s.searchInput, { fontFamily: F.semibold }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by party or amount..."
          placeholderTextColor={C.muted}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Feather name="x" size={15} color={C.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* ── Filter tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterScroll}
      >
        {FILTER_TABS.map((tab) => {
          const on = filter === tab;
          const cfg = tab !== 'All' ? TYPE_CONFIG[tab] : null;
          return (
            <TouchableOpacity
              key={tab}
              style={[s.filterTab, on && { backgroundColor: cfg?.color || C.primaryDeep, borderColor: cfg?.color || C.primaryDeep }]}
              onPress={() => setFilter(tab)}
            >
              {cfg && <Feather name={cfg.icon} size={11} color={on ? '#fff' : C.mid} style={{ marginRight: 4 }} />}
              <Text style={[s.filterTabTxt, { fontFamily: F.bold }, on && { color: '#fff' }]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Transaction list ── */}
      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={s.emptyState}>
              <View style={s.emptyIcon}>
                <Feather name="inbox" size={28} color={C.muted} />
              </View>
              <Text style={[s.emptyTxt, { fontFamily: F.extrabold }]}>No transactions found</Text>
              <Text style={[s.emptySub, { fontFamily: F.semibold }]}>
                {search ? 'Try a different search' : 'Tap + to add your first one'}
              </Text>
            </View>
          ) : (
            <View style={s.txnCard}>
              {filtered.map((item, i) => (
                <View key={item.id}>
                  {i > 0 && <View style={s.txnDivider} />}
                  <TxnRow item={item} onDelete={deleteTransaction} />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <AddTxnModal visible={showModal} onClose={() => setShowModal(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  // Header
  hdr:     { backgroundColor: C.primaryDeep, padding: 18, paddingBottom: 20 },
  hdrTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  hdrTag:  { color: 'rgba(255,255,255,0.38)', fontSize: 10, letterSpacing: 1.4, marginBottom: 3 },
  hdrBiz:  { color: '#fff', fontSize: 20, letterSpacing: -0.3 },
  addFab:  { width: 38, height: 38, borderRadius: 19, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },

  summaryRow:  { flexDirection: 'row', gap: 8 },
  summaryPill: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  summaryDot:  { width: 8, height: 8, borderRadius: 4 },
  summaryLbl:  { color: 'rgba(255,255,255,0.42)', fontSize: 9, letterSpacing: 0.3 },
  summaryAmt:  { fontSize: 12 },

  // Search
  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, margin: 12, marginBottom: 0, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8, borderWidth: 0.5, borderColor: C.border },
  searchInput: { flex: 1, fontSize: 13, color: C.dark },

  // Filter tabs
  filterScroll: { paddingHorizontal: 12, paddingVertical: 10, gap: 6 },
  filterTab:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  filterTabTxt: { fontSize: 11, color: C.mid },

  // Transaction list
  txnCard:    { marginHorizontal: 12, marginTop: 4, backgroundColor: C.white, borderRadius: 16, borderWidth: 0.5, borderColor: C.border, overflow: 'hidden' },
  txnRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  txnDivider: { height: 0.5, backgroundColor: '#F0F4F0', marginLeft: 58 },
  txnIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  txnName:    { fontSize: 13, color: C.dark },
  txnMeta:    { fontSize: 10, color: C.muted, marginTop: 2 },
  txnNotes:   { fontSize: 10, color: C.mid, marginTop: 1 },
  txnAmt:     { fontSize: 14 },
  typeBadge:  { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  typeBadgeTxt: { fontSize: 9 },
  deleteBtn:  { padding: 6 },

  // Empty state
  centered:   { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon:  { width: 56, height: 56, borderRadius: 18, backgroundColor: C.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  emptyTxt:   { fontSize: 15, color: C.dark },
  emptySub:   { fontSize: 12, color: C.muted },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet:   { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingTop: 12, maxHeight: '90%' },
  sheetHandle:  { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 16 },
  modalHdr:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  modalTitle:   { fontSize: 17, color: C.dark },

  fieldLbl: { fontSize: 11, color: C.mid, marginBottom: 7, marginTop: 14, letterSpacing: 0.3 },

  // Type selector
  typeRow:     { flexDirection: 'row', gap: 8 },
  typeBtn:     { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, gap: 5 },
  typeBtnIcon: { width: 32, height: 32, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  typeBtnTxt:  { fontSize: 10 },

  // Inputs
  inputBox:    { flexDirection: 'row', alignItems: 'center', backgroundColor: C.primaryFaint, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: C.border, gap: 6 },
  inputPrefix: { fontSize: 15, color: C.mid },
  input:       { flex: 1, fontSize: 20, color: C.dark },
  inputFull:   { backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.dark, borderWidth: 1, borderColor: C.border },
  inputMulti:  { height: 76, textAlignVertical: 'top' },

  // Payment method
  methodRow: { flexDirection: 'row', gap: 7 },
  methodBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: 'center', backgroundColor: C.white },
  methodTxt: { fontSize: 11, color: C.mid },

  // Save button
  saveBtn:    { borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 20, marginBottom: 8 },
  saveBtnTxt: { color: '#fff', fontSize: 15 },
});
