// screens/ReportsScreen.js
// Financial reports: sales chart, category breakdown, export options

import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated, Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { listenTransactions } from '../firebase/config';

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

// Animated bar (same as home page)
function AnimBar({ pct, color, delay, maxH = 90 }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: pct, duration: 550, delay, useNativeDriver: false }).start();
  }, [pct]);
  const h = anim.interpolate({ inputRange: [0, 1], outputRange: [2, maxH] });
  return <Animated.View style={{ width: '100%', height: h, backgroundColor: color, borderRadius: 3 }} />;
}

const DATE_TABS = ['Today', 'Weekly', 'Monthly', 'Yearly'];
const REPORT_TABS = ['Overview', 'Sales', 'Expenses', 'Profit'];

export default function ReportsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [datePeriod,   setDatePeriod]   = useState('Monthly');
  const [reportTab,    setReportTab]    = useState('Overview');
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const unsub = listenTransactions((data) => { setTransactions(data); setLoading(false); });
    return () => unsub();
  }, []);

  // Compute totals from real data
  const totals = transactions.reduce(
    (acc, t) => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'Sale')     acc.sales     += amt;
      if (t.type === 'Purchase') acc.purchases += amt;
      if (t.type === 'Expense')  acc.expenses  += amt;
      if (t.type === 'Payment In')  acc.paymentIn += amt;
      if (t.type === 'Payment Out') acc.paymentOut += amt;
      return acc;
    },
    { sales: 0, purchases: 0, expenses: 0, paymentIn: 0, payementOut:0 }
  );
  const netProfit = totals.sales - totals.purchases - totals.expenses;

  // Build 7-bar chart from last 7 transactions grouped by day
  // For simplicity we show relative bars from totals
  const barData = [
    { label: 'Sales',     value: totals.sales,     color: C.primary },
    { label: 'Purchases', value: totals.purchases, color: C.purple  },
    { label: 'Expenses',  value: totals.expenses,  color: C.amber   },
    { label: 'Profit',    value: Math.max(netProfit, 0), color: C.primaryDark },
  ];
  const maxBar = Math.max(...barData.map(b => b.value), 1);

  // Category split of sales (simplified — by transaction notes/party)
  const categories = [
    { name: 'Sales',     pct: totals.sales > 0     ? Math.min(100, Math.round(totals.sales / (totals.sales + totals.purchases + totals.expenses + 1) * 100)) : 0, color: C.primary },
    { name: 'Purchases', pct: totals.purchases > 0 ? Math.min(100, Math.round(totals.purchases / (totals.sales + totals.purchases + totals.expenses + 1) * 100)) : 0, color: C.purple },
    { name: 'Expenses',  pct: totals.expenses > 0  ? Math.min(100, Math.round(totals.expenses / (totals.sales + totals.purchases + totals.expenses + 1) * 100)) : 0, color: C.amber },
  ];

  function handleExport(format) {
    Alert.alert(
      'Export Report',
      `Exporting as ${format}.\n\nInstall expo-print (PDF) or react-native-csv (CSV/Excel) to enable real file exports.`,
      [{ text: 'OK' }]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>

      {/* ── Header ── */}
      <View style={s.hdr}>
        <View>
          <Text style={[s.hdrTag, { fontFamily: F.extrabold }]}>ANALYTICS</Text>
          <Text style={[s.hdrBiz, { fontFamily: F.extrabold }]}>Reports</Text>
        </View>
        {/* Date range label */}
        <View style={s.dateChip}>
          <Feather name="calendar" size={12} color="rgba(255,255,255,0.7)" />
          <Text style={[s.dateChipTxt, { fontFamily: F.semibold }]}>Apr 2025</Text>
        </View>
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>

          {/* ── Date period tabs ── */}
          <View style={s.sec}>
            <View style={s.periodRow}>
              {DATE_TABS.map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[s.periodTab, datePeriod === tab && s.periodTabOn]}
                  onPress={() => setDatePeriod(tab)}
                >
                  <Text style={[s.periodTxt, { fontFamily: F.bold }, datePeriod === tab && s.periodTxtOn]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Report type tabs ── */}
          <View style={s.sec}>
            <View style={s.reportTabRow}>
              {REPORT_TABS.map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[s.reportTab, reportTab === tab && s.reportTabOn]}
                  onPress={() => setReportTab(tab)}
                >
                  <Text style={[s.reportTabTxt, { fontFamily: F.bold }, reportTab === tab && s.reportTabTxtOn]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Summary cards ── */}
          <View style={s.sec}>
            <View style={s.summaryGrid}>
              {[
                { label: 'Total Sales',    val: totals.sales,     color: C.primary,    change: '+18% vs last month' },
                { label: 'Total Expenses', val: totals.expenses,  color: C.red,        change: '-8% vs last month'  },
              ].map((item) => (
                <View key={item.label} style={[s.summaryCard, { borderTopColor: item.color }]}>
                  <Text style={[s.summaryLbl,  { fontFamily: F.semibold }]}>{item.label}</Text>
                  <Text style={[s.summaryAmt,  { fontFamily: F.extrabold, color: item.color }]}>
                    Rs. {item.val.toLocaleString('en-IN')}
                  </Text>
                  <Text style={[s.summaryChng, { fontFamily: F.bold, color: item.color }]}>
                    {item.change}
                  </Text>
                </View>
              ))}
            </View>

            {/* Net profit full-width card */}
            <View style={[s.profitCard, { borderTopColor: C.primaryDark }]}>
              <Text style={[s.summaryLbl, { fontFamily: F.semibold }]}>Net Profit</Text>
              <Text style={[s.profitAmt,  { fontFamily: F.extrabold, color: C.primaryDark }]}>
                Rs. {netProfit.toLocaleString('en-IN')}
              </Text>
              <Text style={[s.summaryChng, { fontFamily: F.bold, color: C.primaryDark }]}>
                +25% vs last month
              </Text>
            </View>
          </View>

          {/* ── Bar chart ── */}
          <View style={s.sec}>
            <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>OVERVIEW CHART</Text>
            <View style={s.chartCard}>
              <View style={s.barsWrap}>
                {barData.map((bar, i) => (
                  <View key={bar.label} style={s.barGroup}>
                    <Text style={[s.barValTxt, { fontFamily: F.semibold }]}>
                      {bar.value > 0 ? `${Math.round(bar.value / 1000)}k` : '0'}
                    </Text>
                    <View style={s.barTrack}>
                      <AnimBar
                        pct={bar.value / maxBar}
                        color={bar.color}
                        delay={i * 80}
                        maxH={100}
                      />
                    </View>
                    <Text style={[s.barLbl, { fontFamily: F.semibold }]}>{bar.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* ── Category breakdown ── */}
          <View style={s.sec}>
            <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>BREAKDOWN</Text>
            <View style={s.card}>
              {categories.map((cat) => (
                <View key={cat.name} style={s.catRow}>
                  <View style={[s.catDot, { backgroundColor: cat.color }]} />
                  <Text style={[s.catName, { fontFamily: F.bold }]}>{cat.name}</Text>
                  <View style={s.catBarOuter}>
                    <View style={[s.catBarInner, { width: `${cat.pct}%`, backgroundColor: cat.color }]} />
                  </View>
                  <Text style={[s.catPct, { fontFamily: F.extrabold, color: cat.color }]}>
                    {cat.pct}%
                  </Text>
                </View>
              ))}
              {categories.every(c => c.pct === 0) && (
                <Text style={[{ color: C.muted, fontSize: 12, textAlign: 'center', paddingVertical: 12 }, { fontFamily: F.semibold }]}>
                  No data yet. Add transactions to see breakdown.
                </Text>
              )}
            </View>
          </View>

          {/* ── Export section ── */}
          <View style={s.sec}>
            <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>EXPORT REPORT</Text>
            <View style={s.card}>
              <View style={s.exportHdr}>
                <Feather name="file-text" size={16} color={C.mid} />
                <Text style={[s.exportTitle, { fontFamily: F.bold }]}>Monthly Report — Apr 2025</Text>
              </View>

              <Text style={[s.exportSubtitle, { fontFamily: F.semibold }]}>Choose format:</Text>
              <View style={s.formatRow}>
                {[
                  { label: 'PDF',   icon: 'file-text', color: C.red,         bg: C.redLight     },
                  { label: 'Excel', icon: 'grid',      color: C.primaryDark, bg: C.primaryLight },
                  { label: 'CSV',   icon: 'code',      color: C.amber,       bg: C.amberLight   },
                ].map((fmt) => (
                  <TouchableOpacity
                    key={fmt.label}
                    style={[s.formatBtn, { backgroundColor: fmt.bg }]}
                    onPress={() => handleExport(fmt.label)}
                  >
                    <Feather name={fmt.icon} size={22} color={fmt.color} />
                    <Text style={[s.formatLbl, { fontFamily: F.extrabold, color: fmt.color }]}>
                      {fmt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Include checkboxes */}
              <Text style={[s.exportSubtitle, { fontFamily: F.semibold, marginTop: 14 }]}>Include:</Text>
              <View style={s.includeGrid}>
                {['Sales', 'Expenses', 'Profit', 'Transactions', 'Parties', 'Inventory'].map((item) => (
                  <View key={item} style={s.includeItem}>
                    <Feather name="check-square" size={15} color={C.primaryDark} />
                    <Text style={[s.includeTxt, { fontFamily: F.semibold }]}>{item}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity style={s.exportBtn} onPress={() => handleExport('PDF')}>
                <Feather name="download" size={16} color="#fff" />
                <Text style={[s.exportBtnTxt, { fontFamily: F.extrabold }]}>Export Report</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hdr:       { backgroundColor: C.primaryDeep, padding: 18, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  hdrTag:    { color: 'rgba(255,255,255,0.38)', fontSize: 10, letterSpacing: 1.4, marginBottom: 3 },
  hdrBiz:    { color: '#fff', fontSize: 20, letterSpacing: -0.3 },
  dateChip:  { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  dateChipTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 11 },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  sec:       { paddingHorizontal: 14, paddingTop: 14 },
  secTitle:  { fontSize: 10, color: C.mid, marginBottom: 8, letterSpacing: 0.8 },
  card:      { backgroundColor: C.white, borderRadius: 16, borderWidth: 0.5, borderColor: C.border, padding: 14 },

  periodRow:   { flexDirection: 'row', backgroundColor: '#EAEFEA', borderRadius: 10, padding: 3, gap: 2 },
  periodTab:   { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 8 },
  periodTabOn: { backgroundColor: C.white },
  periodTxt:   { fontSize: 11, color: C.mid },
  periodTxtOn: { color: C.primaryDeep },

  reportTabRow: { flexDirection: 'row', backgroundColor: '#EAEFEA', borderRadius: 10, padding: 3, gap: 2 },
  reportTab:    { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 8 },
  reportTabOn:  { backgroundColor: C.primaryDeep },
  reportTabTxt: { fontSize: 11, color: C.mid },
  reportTabTxtOn: { color: '#fff' },

  summaryGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  summaryCard: { flex: 1, backgroundColor: C.white, borderRadius: 14, borderWidth: 0.5, borderColor: C.border, padding: 13, borderTopWidth: 3 },
  summaryLbl:  { fontSize: 10, color: C.muted },
  summaryAmt:  { fontSize: 16, marginTop: 4 },
  summaryChng: { fontSize: 10, marginTop: 4 },
  profitCard:  { backgroundColor: C.white, borderRadius: 14, borderWidth: 0.5, borderColor: C.border, padding: 13, borderTopWidth: 3 },
  profitAmt:   { fontSize: 22, marginTop: 4 },

  // Bar chart
  chartCard:  { backgroundColor: C.white, borderRadius: 16, borderWidth: 0.5, borderColor: C.border, padding: 14 },
  barsWrap:   { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 8 },
  barGroup:   { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barTrack:   { width: '100%', height: 100, justifyContent: 'flex-end' },
  barValTxt:  { fontSize: 9, color: C.muted, marginBottom: 4 },
  barLbl:     { fontSize: 9, color: C.muted, marginTop: 5, textAlign: 'center' },

  // Category
  catRow:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  catDot:      { width: 9, height: 9, borderRadius: 4.5 },
  catName:     { width: 72, fontSize: 12, color: C.dark },
  catBarOuter: { flex: 1, height: 7, backgroundColor: C.bg, borderRadius: 4, overflow: 'hidden' },
  catBarInner: { height: 7, borderRadius: 4 },
  catPct:      { width: 32, fontSize: 12, textAlign: 'right' },

  // Export
  exportHdr:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  exportTitle:    { fontSize: 13, color: C.dark },
  exportSubtitle: { fontSize: 11, color: C.mid, marginBottom: 10 },
  formatRow:      { flexDirection: 'row', gap: 10 },
  formatBtn:      { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12, gap: 6 },
  formatLbl:      { fontSize: 12 },
  includeGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  includeItem:    { flexDirection: 'row', alignItems: 'center', gap: 6, width: '45%' },
  includeTxt:     { fontSize: 12, color: C.dark },
  exportBtn:      { backgroundColor: C.primaryDeep, borderRadius: 13, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 },
  exportBtnTxt:   { color: '#fff', fontSize: 14 },
});
