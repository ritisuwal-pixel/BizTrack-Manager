//Dashboard
import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const SW = Dimensions.get('window').width;

// ─── Colour tokens ────────────────────────────────────────────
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

// ─── Font helper ──────────────────────────────────────────────
const F = {
  regular:   'PlusJakartaSans_400Regular',
  semibold:  'PlusJakartaSans_600SemiBold',
  bold:      'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

// ─── Chart colours ────────────────────────────────────────────
const CHART_COLORS = {
  sales:     { color: C.primary,     label: 'Sales'       },
  purchases: { color: C.purple,      label: 'Purchases'   },
  expenses:  { color: C.amber,       label: 'Expenses'    },
  payin:     { color: C.primaryDark, label: 'Payment In'  },
  payout:    { color: C.red,         label: 'Payment Out' },
};

// ─── Period data ──────────────────────────────────────────────
const PERIOD_DATA = {
  D: {
    labels:    ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    sales:     [55,72,40,85,63,92,76],
    purchases: [30,44,20,52,38,57,45],
    expenses:  [18,28,10,28,16,30,22],
    payin:     [48,60,35,78,55,85,68],
    payout:    [42,55,25,62,48,72,58],
  },
  W: {
    labels:    ['Wk 1','Wk 2','Wk 3','Wk 4'],
    sales:     [60,75,55,80],
    purchases: [38,48,35,52],
    expenses:  [20,28,18,30],
    payin:     [52,68,48,72],
    payout:    [48,60,42,66],
  },
  M: {
    labels:    ['Jan','Feb','Mar','Apr','May','Jun'],
    sales:     [70,55,80,65,85,60],
    purchases: [42,35,52,40,55,38],
    expenses:  [24,18,30,22,32,20],
    payin:     [62,48,72,58,78,54],
    payout:    [54,42,64,50,70,46],
  },
  Q: {
    labels:    ['Q1','Q2','Q3','Q4'],
    sales:     [65,72,80,68],
    purchases: [40,45,52,43],
    expenses:  [22,26,30,24],
    payin:     [58,65,72,61],
    payout:    [52,58,65,54],
  },
};

// ─── Drill data ───────────────────────────────────────────────
const DRILL_DATA = {
  sales: {
    title:'Sales', color:C.primary, iconBg:C.primaryLight,
    amt:'Rs. 14,200', change:'+8%', up:true,
    bars:[40,55,35,70,50,80,62],
    labels:['10am','11am','12pm','1pm','2pm','3pm','4pm'],
    txns:[
      { name:'Retail Counter',           note:'Today 3:20pm · Cash',  amt:'Rs. 5,400', credit:true  },
      { name:'Online Order #512',        note:'Today 1:15pm · eSewa', amt:'Rs. 3,200', credit:true  },
      { name:'Wholesale — Gupta Traders',note:'Today 11am · Bank',    amt:'Rs. 4,800', credit:true  },
      { name:'Walk-in Customer',         note:'Today 10:30am · Cash', amt:'Rs. 800',   credit:true  },
    ],
  },
  purchases: {
    title:'Purchases', color:C.purple, iconBg:C.purpleLight,
    amt:'Rs. 6,800', change:'+3%', up:false,
    bars:[20,35,15,50,30,45,38],
    labels:['10am','11am','12pm','1pm','2pm','3pm','4pm'],
    txns:[
      { name:'Raw Material — Raj Suppliers', note:'Today 2pm · Bank', amt:'Rs. 4,200', credit:false },
      { name:'Packaging Stock',             note:'Today 10am · Cash', amt:'Rs. 2,600', credit:false },
    ],
  },
  expenses: {
    title:'Expenses', color:C.amber, iconBg:C.amberLight,
    amt:'Rs. 3,200', change:'↓5%', up:true,
    bars:[15,20,10,30,18,25,20],
    labels:['10am','11am','12pm','1pm','2pm','3pm','4pm'],
    txns:[
      { name:'Delivery Charges', note:'Today 3pm · Cash', amt:'Rs. 1,200', credit:false },
      { name:'Electricity Bill', note:'Today 10am · Bank',amt:'Rs. 2,000', credit:false },
    ],
  },
  profit: {
    title:'Net Profit', color:C.primaryDark, iconBg:C.primaryLight,
    amt:'Rs. 4,200', change:'+12%', up:true,
    bars:[5,10,10,20,14,24,17],
    labels:['10am','11am','12pm','1pm','2pm','3pm','4pm'],
    txns:[
      { name:'Net Profit — Afternoon', note:'2pm–4pm · Calculated',  amt:'Rs. 2,800', credit:true },
      { name:'Net Profit — Morning',   note:'10am–12pm · Calculated', amt:'Rs. 1,400', credit:true },
    ],
  },
};

// ─── Reminders ────────────────────────────────────────────────
const REMINDERS = [
  { id:1, icon:'alert-circle', iconColor:C.red,         iconBg:C.redLight,     
    title:'Advance Payment — Ram Stores',  sub:'Due tomorrow · Rs. 25,000',    badge:'Due!',   badgeBg:C.redLight,    badgeColor:'#A32D2D' },
  { id:2, icon:'calendar',     iconColor:C.amber,        iconBg:C.amberLight,   
    title:'Installment — Sita Devi',       sub:'Apr 10 · Rs. 8,500 (3/6)',      badge:'3 days', badgeBg:C.amberLight,  badgeColor:'#92400E' },
  { id:3, icon:'check-circle', iconColor:C.primaryDark,  iconBg:C.primaryLight, 
    title:'Sales Credit — Binod Traders',  sub:'Apr 12 · Rs. 42,000 received',  badge:'5 days', badgeBg:C.primaryLight,badgeColor:C.primaryDark },
  { id:4, icon:'dollar-sign',  iconColor:C.amber,        iconBg:C.amberLight,   
    title:'Loan EMI — NIC Asia Bank',      sub:'Apr 15 · Rs. 12,500',           badge:'9 days', badgeBg:C.amberLight,  badgeColor:'#92400E' },
];

// ─── Notifications ────────────────────────────────────────────
const NOTIFS = [
  { id:1, text:'Low stock: Cooking oil (12 units)',    color:C.red,         time:'5m ago' },
  { id:2, text:'NMB EMI due in 3 days — Rs. 8,500',   color:C.amber,       time:'1h ago' },
  { id:3, text:'Ram & Co. payment overdue by 2 days',  color:C.red,         time:'3h ago' },
  { id:4, text:'Monthly sales target 92% complete',    color:C.primaryDark, time:'Today'  },
];

// ─── Nav items ────────────────────────────────────────────────
const NAV = [
  { key:'home',         label:'Home',         icon:'home'       },
  { key:'transactions', label:'Transactions', icon:'list'       },
  { key:'inventory',    label:'Inventory',    icon:'package'    },
  { key:'parties',      label:'Parties',      icon:'users'      },
  { key:'reports',      label:'Reports',      icon:'bar-chart-2'},
];


//  ANIMATED BAR
function AnimBar({ pct, color, delay, maxH = 90 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: pct,
      duration: 550,
      delay: delay,
      useNativeDriver: false,
    }).start();
  }, [pct]);

  const h = anim.interpolate({ inputRange:[0,1], outputRange:[2, maxH] });

  return (
    <Animated.View
      style={{ width:'100%', height:h, backgroundColor:color, borderRadius:3 }}
    />
  );
}

//  NOTIFICATION PANEL
function NotifPanel({ onClose }) {
  return (
    <View style={s.notifPanel}>
      <View style={s.notifPanelTop}>
        <Text style={[s.notifPanelTitle, { fontFamily: F.extrabold }]}>Notifications</Text>
        <TouchableOpacity onPress={onClose}>
          <Feather name="x" size={18} color={C.mid} />
        </TouchableOpacity>
      </View>
      {NOTIFS.map(n => (
        <View key={n.id} style={s.notifRow}>
          <View style={[s.notifDot, { backgroundColor: n.color }]} />
          <Text style={[s.notifText, { fontFamily: F.semibold }]} numberOfLines={2}>
            {n.text}
          </Text>
          <Text style={[s.notifTime, { fontFamily: F.semibold }]}>{n.time}</Text>
        </View>
      ))}
    </View>
  );
}

//  DRILL SCREEN
function DrillScreen({ type, onClose }) {
  const d = DRILL_DATA[type];
  const max = Math.max(...d.bars);

  return (
    <View style={s.drill}>
      <SafeAreaView style={{ backgroundColor: C.primaryDeep }}>
        <View style={s.drillHdr}>
          <View style={s.drillHdrTop}>
            <TouchableOpacity style={s.backBtn} onPress={onClose}>
              <Feather name="arrow-left" size={18} color="#fff" />
            </TouchableOpacity>
            <View>
              <Text style={[s.drillTitle, { fontFamily: F.extrabold }]}>{d.title}</Text>
              <Text style={[s.drillSub,   { fontFamily: F.semibold  }]}>Today</Text>
            </View>
          </View>
          <View style={[s.drillTbar, { backgroundColor: d.color }]} />
          <Text style={[s.drillAmt, { fontFamily: F.extrabold }]}>{d.amt}</Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ padding:14 }} showsVerticalScrollIndicator={false}>
        //Mini chart 
        <View style={[s.card, { marginBottom:14 }]}>
          <View style={s.drillBarsWrap}>
            {d.bars.map((v, i) => (
              <View key={i} style={s.drillBarCol}>
                <AnimBar pct={v / max} color={d.color} delay={i * 40} maxH={70} />
                <Text style={[s.drillBarLabel, { fontFamily: F.semibold }]}>
                  {d.labels[i]}
                </Text>
              </View>
            ))}
          </View>
        </View>

        //Transactions 
        <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>TRANSACTIONS</Text>
        <View style={s.txnCard}>
          {d.txns.map((t, i) => (
            <View key={i} style={[s.txnRow, i > 0 && s.txnBorder]}>
              <View style={[s.txnIconBox, { backgroundColor: d.iconBg }]}>
                <Feather
                  name={t.credit ? 'arrow-up' : 'arrow-down'}
                  size={15}
                  color={d.color}
                />
              </View>
              <View style={{ flex:1 }}>
                <Text style={[s.txnName, { fontFamily: F.bold    }]}>{t.name}</Text>
                <Text style={[s.txnNote, { fontFamily: F.semibold}]}>{t.note}</Text>
              </View>
              <Text style={[s.txnAmt, { color: d.color, fontFamily: F.extrabold }]}>
                {t.amt}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}


//  FINANCIAL OVERVIEW CHART
function FinancialOverview() {
  const [period, setPeriod] = useState('D');
  const [active, setActive] = useState({
    sales:true, purchases:true, expenses:true, payin:false, payout:false,
  });

  const pd   = PERIOD_DATA[period];
  const keys = Object.keys(active).filter(k => active[k]);
  const max  = keys.length ? Math.max(...keys.flatMap(k => pd[k])) : 1;

  function toggle(k) {
    setActive(prev => ({ ...prev, [k]: !prev[k] }));
  }

  return (
    <View style={s.card}>

      //Cash In / Cash Out
      <View style={s.cashRow}>
        <View style={[s.cashPill, { backgroundColor: C.primaryLight }]}>
          <View style={s.cashPillTop}>
            <View style={[s.cashPillIcon, { backgroundColor: C.primary }]}>
              <Feather name="arrow-up" size={12} color="#fff" />
            </View>
            <Text style={[s.cashPillLabel, { color: C.primaryDark, fontFamily: F.extrabold }]}>
              CASH IN
            </Text>
          </View>
          <Text style={[s.cashPillAmt, { color: C.primaryDeep, fontFamily: F.extrabold }]}>
            Rs. 1,24,000
          </Text>
          <Text style={[s.cashPillSub, { color: C.primaryDark, fontFamily: F.semibold }]}>
            Sales this month
          </Text>
        </View>

        <View style={[s.cashPill, { backgroundColor: C.redLight }]}>
          <View style={s.cashPillTop}>
            <View style={[s.cashPillIcon, { backgroundColor: C.red }]}>
              <Feather name="arrow-down" size={12} color="#fff" />
            </View>
            <Text style={[s.cashPillLabel, { color:'#991B1B', fontFamily: F.extrabold }]}>
              CASH OUT
            </Text>
          </View>
          <Text style={[s.cashPillAmt, { color:'#B91C1C', fontFamily: F.extrabold }]}>
            Rs. 95,700
          </Text>
          <Text style={[s.cashPillSub, { color:'#9b1a1a', fontFamily: F.semibold }]}>
            Purchases + Expenses
          </Text>
        </View>
      </View>

      <View style={s.divider} />

      //Period tabs 
      <View style={s.periodRow}>
        {[['D','Daily'],['W','Weekly'],['M','Monthly'],['Q','Quarterly']].map(([k, lbl]) => (
          <TouchableOpacity
            key={k}
            style={[s.periodTab, period === k && s.periodTabOn]}
            onPress={() => setPeriod(k)}
          >
            <Text style={[
              s.periodTabTxt,
              { fontFamily: F.bold },
              period === k && s.periodTabTxtOn,
            ]}>
              {lbl}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      //Metric chips 
      <View style={s.chipRow}>
        {Object.entries(CHART_COLORS).map(([k, v]) => {
          const on = active[k];
          return (
            <TouchableOpacity
              key={k}
              style={[s.chip, on && { backgroundColor: v.color, borderColor: v.color }]}
              onPress={() => toggle(k)}
            >
              <Text style={[
                s.chipTxt,
                { fontFamily: F.bold },
                on && { color: '#fff' },
              ]}>
                {v.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      //Legend 
      {keys.length > 0 && (
        <View style={s.legendRow}>
          {keys.map(k => (
            <View key={k} style={s.legendItem}>
              <View style={[s.legendSq, { backgroundColor: CHART_COLORS[k].color }]} />
              <Text style={[s.legendTxt, { fontFamily: F.semibold }]}>
                {CHART_COLORS[k].label}
              </Text>
            </View>
          ))}
        </View>
      )}

      //Bar chart 
      {keys.length > 0 ? (
        <View style={s.barsWrap}>
          {pd.labels.map((lbl, i) => (
            <View key={i} style={s.barGroup}>
              <View style={s.barGroupBars}>
                {keys.map((k, ki) => (
                  <View
                    key={k}
                    style={{ flex:1, justifyContent:'flex-end', height:90, paddingHorizontal:1 }}
                  >
                    <AnimBar
                      pct={pd[k][i] / max}
                      color={CHART_COLORS[k].color}
                      delay={i * 30 + ki * 15}
                      maxH={90}
                    />
                  </View>
                ))}
              </View>
              <Text style={[s.barLbl, { fontFamily: F.semibold }]}>{lbl}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ height:80, justifyContent:'center', alignItems:'center' }}>
          <Text style={[{ color: C.muted, fontSize:12 }, { fontFamily: F.semibold }]}>
            Select a metric above
          </Text>
        </View>
      )}
    </View>
  );
}

//  HOME SCREEN
function HomeScreen({ onBellPress, showNotif }) {
  const [drillType, setDrillType] = useState(null);

  return (
    <View style={{ flex:1 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom:20 }}
      >

        //── HEADER ── 
        <View style={s.hdr}>
          <View style={s.hdrTop}>
            <View style={{ flex:1 }}>
              <Text style={[s.hdrTag,  { fontFamily: F.extrabold }]}>BUSINESS</Text>
              <Text style={[s.hdrBiz,  { fontFamily: F.extrabold }]}>Sharma Traders</Text>
              <Text style={[s.hdrRole, { fontFamily: F.semibold  }]}>Owner · Rajesh Sharma</Text>
            </View>
            <TouchableOpacity style={s.bellBtn} onPress={onBellPress} activeOpacity={0.8}>
              <Feather name="bell" size={17} color="rgba(255,255,255,0.9)" />
              <View style={s.bellDot} />
            </TouchableOpacity>
          </View>

          //Balance card 
          <View style={s.balCard}>
            <Text style={[s.balLbl, { fontFamily: F.extrabold }]}>TOTAL BALANCE</Text>
            <Text style={[s.balAmt, { fontFamily: F.extrabold }]}>Rs. 4,82,350</Text>
            <View style={s.balPills}>
              {[
                { label:'Cash',  value:'Rs. 82,350',   color:'#fff'    },
                { label:'Bank',  value:'Rs. 4,00,000', color:'#fff'    },
                { label:'Today', value:'+Rs. 4,200',   color:'#86EFAC' },
              ].map((p, i) => (
                <View key={i} style={s.balPill}>
                  <Text style={[s.balPillLbl, { fontFamily: F.semibold  }]}>{p.label}</Text>
                  <Text style={[s.balPillVal, { fontFamily: F.bold, color: p.color }]}>
                    {p.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        //Notif panel 
        {showNotif && (
          <View style={{ paddingHorizontal:14 }}>
            <NotifPanel onClose={onBellPress} />
          </View>
        )}

        //── TODAY'S OVERVIEW ── 
        <View style={s.sec}>
          <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>TODAY'S OVERVIEW</Text>
          <View style={s.todayGrid}>
            {[
              { key:'sales',     label:'SALES',      val:'Rs. 14,200', delta:'+8% vs yesterday',  deltaColor:C.primaryDark, barColor:C.primary     },
              { key:'purchases', label:'PURCHASES',   val:'Rs. 6,800',  delta:'+3% vs yesterday',  deltaColor:C.red,         barColor:C.purple      },
              { key:'expenses',  label:'EXPENSES',    val:'Rs. 3,200',  delta:'↓5% vs yesterday',  deltaColor:C.primaryDark, barColor:C.amber       },
              { key:'profit',    label:'NET PROFIT',  val:'Rs. 4,200',  delta:'+12% vs yesterday', deltaColor:C.primaryDark, barColor:C.primaryDark, valColor:C.primaryDark },
            ].map(card => (
              <TouchableOpacity
                key={card.key}
                style={s.tcard}
                activeOpacity={0.75}
                onPress={() => setDrillType(card.key)}
              >
                <View style={[s.tbar, { backgroundColor: card.barColor }]} />
                <Text style={[s.tcName,  { fontFamily: F.extrabold }]}>{card.label}</Text>
                <Text style={[s.tcVal,   { fontFamily: F.extrabold, color: card.valColor || C.dark }]}>
                  {card.val}
                </Text>
                <Text style={[s.tcDelta, { fontFamily: F.bold, color: card.deltaColor }]}>
                  {card.delta}
                </Text>
                <Text style={[s.tcHint,  { fontFamily: F.semibold }]}>Tap to view →</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        //── QUICK ACTIONS ── 
        <View style={s.sec}>
          <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>QUICK ACTIONS</Text>
          <View style={s.qaRow}>
            {[
              { label:'Quick\nEntry',   icon:'plus',              bg:C.primaryLight, ic:C.primaryDark },
              { label:'Quick\nPOS',     icon:'monitor',           bg:C.primaryLight, ic:C.primaryDark },
              { label:'Add\nReminder',  icon:'bell',              bg:C.primaryLight, ic:C.primaryDark },
              { label:'Add\nParty',     icon:'user-plus',         bg:C.primaryLight, ic:C.primaryDark },
              { label:'Payment\nIn',    icon:'arrow-down-circle', bg:C.primaryLight, ic:C.primary     },
              { label:'Payment\nOut',   icon:'arrow-up-circle',   bg:C.redLight,     ic:C.red         },
            ].map((a, i) => (
              <TouchableOpacity key={i} style={s.qaItem} activeOpacity={0.75}>
                <View style={[s.qaIconBox, { backgroundColor: a.bg }]}>
                  <Feather name={a.icon} size={18} color={a.ic} />
                </View>
                <Text style={[s.qaLabel, { fontFamily: F.bold }]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        // ── FINANCIAL OVERVIEW ── 
        <View style={s.sec}>
          <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>FINANCIAL OVERVIEW</Text>
          <FinancialOverview />
        </View>

        //── REMINDERS ──
        <View style={[s.sec, { paddingBottom:10 }]}>
          <Text style={[s.secTitle, { fontFamily: F.extrabold }]}>REMINDERS & DUE DATES</Text>
          <View style={{ gap:8 }}>
            {REMINDERS.map(r => (
              <View key={r.id} style={s.remCard}>
                <View style={[s.remIconBox, { backgroundColor: r.iconBg }]}>
                  <Feather name={r.icon} size={16} color={r.iconColor} />
                </View>
                <View style={{ flex:1 }}>
                  <Text style={[s.remTitle, { fontFamily: F.bold    }]}>{r.title}</Text>
                  <Text style={[s.remSub,   { fontFamily: F.semibold}]}>{r.sub}</Text>
                </View>
                <View style={[s.remBadge, { backgroundColor: r.badgeBg }]}>
                  <Text style={[s.remBadgeTxt, { color: r.badgeColor, fontFamily: F.extrabold }]}>
                    {r.badge}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>

      //Drill screen slides on top 
      {drillType && (
        <View style={StyleSheet.absoluteFill}>
          <DrillScreen type={drillType} onClose={() => setDrillType(null)} />
        </View>
      )}
    </View>
  );
}


//  ROOT APP 
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showNotif, setShowNotif] = useState(false);

  // Load Plus Jakarta Sans font
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Show spinner while fonts load
  if (!fontsLoaded) {
    return (
      <View style={{ flex:1, justifyContent:'center', alignItems:'center', backgroundColor:C.bg }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  const activeNav = NAV.find(n => n.key === activeTab);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.primaryDeep} />

      <View style={{ flex:1, backgroundColor: C.bg }}>
        {activeTab === 'home'
          ? <HomeScreen
              onBellPress={() => setShowNotif(v => !v)}
              showNotif={showNotif}
            />
          : <OtherScreen label={activeNav?.label} />
        }
      </View>
    </SafeAreaView>
  );
}

//  STYLES
const s = StyleSheet.create({

  safe: { flex:1, backgroundColor: C.primaryDeep },

  // Header
  hdr:     { backgroundColor:C.primaryDeep, padding:18, paddingBottom:22 },
  hdrTop:  { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:18 },
  hdrTag:  { color:'rgba(255,255,255,0.38)', fontSize:10, letterSpacing:1.4, marginBottom:3 },
  hdrBiz:  { color:'#fff', fontSize:20, letterSpacing:-0.3, marginBottom:2 },
  hdrRole: { color:'rgba(255,255,255,0.42)', fontSize:11 },
  bellBtn: { width:38, height:38, borderRadius:19, backgroundColor:'rgba(255,255,255,0.08)', borderWidth:0.5, borderColor:'rgba(255,255,255,0.14)', justifyContent:'center', alignItems:'center' },
  bellDot: { position:'absolute', top:7, right:7, width:7, height:7, borderRadius:4, backgroundColor:C.red, borderWidth:1.5, borderColor:C.primaryDeep },

  // Balance card
  balCard:    { backgroundColor:'rgba(255,255,255,0.07)', borderRadius:16, padding:16, borderWidth:0.5, borderColor:'rgba(255,255,255,0.12)' },
  balLbl:     { color:'rgba(255,255,255,0.42)', fontSize:10, letterSpacing:0.5, marginBottom:5 },
  balAmt:     { color:'#fff', fontSize:32, letterSpacing:-1, marginBottom:14 },
  balPills:   { flexDirection:'row', gap:8 },
  balPill:    { flex:1, backgroundColor:'rgba(255,255,255,0.07)', borderRadius:10, padding:9, borderWidth:0.5, borderColor:'rgba(255,255,255,0.08)' },
  balPillLbl: { color:'rgba(255,255,255,0.4)', fontSize:10, marginBottom:3 },
  balPillVal: { fontSize:13 },

  // Notification panel
  notifPanel:     { backgroundColor:C.white, borderRadius:14, padding:14, marginBottom:12, borderWidth:1, borderColor:C.border },
  notifPanelTop:  { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:10 },
  notifPanelTitle:{ fontSize:14, color:C.dark },
  notifRow:       { flexDirection:'row', alignItems:'flex-start', paddingVertical:8, borderTopWidth:1, borderTopColor:'#F0F4F0', gap:10 },
  notifDot:       { width:8, height:8, borderRadius:4, marginTop:4 },
  notifText:      { flex:1, fontSize:13, color:C.dark, lineHeight:18 },
  notifTime:      { fontSize:10, color:C.muted },

  // Section
  sec:      { paddingHorizontal:14, paddingTop:16 },
  secTitle: { fontSize:10, color:C.mid, marginBottom:10, letterSpacing:0.8 },

  // Today grid
  todayGrid: { flexDirection:'row', flexWrap:'wrap', gap:8 },
  tcard:     { width:(SW - 36) / 2, backgroundColor:C.white, borderRadius:14, padding:13, borderWidth:0.5, borderColor:C.border },
  tbar:      { height:3, borderRadius:2, marginBottom:11 },
  tcName:    { fontSize:10, color:C.mid, letterSpacing:0.4 },
  tcVal:     { fontSize:16, color:C.dark, marginTop:3, letterSpacing:-0.3 },
  tcDelta:   { fontSize:10, marginTop:3 },
  tcHint:    { fontSize:9, color:C.muted, marginTop:5 },

  // Quick actions
  qaRow:    { flexDirection:'row', flexWrap:'wrap', gap:8 },
  qaItem:   { width:(SW - 28 - 40) / 3, backgroundColor:C.white, borderRadius:14, borderWidth:0.5, borderColor:C.border, padding:13, alignItems:'center', gap:7 },
  qaIconBox:{ width:38, height:38, borderRadius:10, justifyContent:'center', alignItems:'center' },
  qaLabel:  { fontSize:10, color:C.mid, textAlign:'center', lineHeight:14 },

  // Chart card
  card:          { backgroundColor:C.white, borderRadius:16, borderWidth:0.5, borderColor:C.border, padding:14 },
  cashRow:       { flexDirection:'row', gap:8, marginBottom:14 },
  cashPill:      { flex:1, borderRadius:12, padding:12 },
  cashPillTop:   { flexDirection:'row', alignItems:'center', gap:7, marginBottom:6 },
  cashPillIcon:  { width:28, height:28, borderRadius:8, justifyContent:'center', alignItems:'center' },
  cashPillLabel: { fontSize:10, letterSpacing:0.4 },
  cashPillAmt:   { fontSize:17, letterSpacing:-0.3 },
  cashPillSub:   { fontSize:10, marginTop:2 },
  divider:       { height:0.5, backgroundColor:'#F0F4F0', marginVertical:12 },

  periodRow:      { flexDirection:'row', backgroundColor:'#F0F4F0', borderRadius:10, padding:3, marginBottom:12, gap:2 },
  periodTab:      { flex:1, paddingVertical:6, alignItems:'center', borderRadius:8 },
  periodTabOn:    { backgroundColor:C.white },
  periodTabTxt:   { fontSize:11, color:C.mid },
  periodTabTxtOn: { color:C.primaryDeep },

  chipRow: { flexDirection:'row', flexWrap:'wrap', gap:6, marginBottom:12 },
  chip:    { paddingVertical:5, paddingHorizontal:10, borderRadius:20, borderWidth:1, borderColor:C.border, backgroundColor:C.white },
  chipTxt: { fontSize:10, color:C.mid },

  legendRow:  { flexDirection:'row', flexWrap:'wrap', gap:10, marginBottom:10 },
  legendItem: { flexDirection:'row', alignItems:'center', gap:4 },
  legendSq:   { width:8, height:8, borderRadius:2 },
  legendTxt:  { fontSize:10, color:C.mid },

  barsWrap:    { flexDirection:'row', alignItems:'flex-end', gap:3, height:100 },
  barGroup:    { flex:1, alignItems:'center', justifyContent:'flex-end' },
  barGroupBars:{ flexDirection:'row', width:'100%', alignItems:'flex-end', height:90 },
  barLbl:      { fontSize:9, color:C.muted, marginTop:5, textAlign:'center' },

  // Reminders
  remCard:    { backgroundColor:C.white, borderRadius:14, borderWidth:0.5, borderColor:C.border, padding:13, flexDirection:'row', alignItems:'center', gap:11 },
  remIconBox: { width:38, height:38, borderRadius:11, justifyContent:'center', alignItems:'center', flexShrink:0 },
  remTitle:   { fontSize:13, color:C.dark, marginBottom:2 },
  remSub:     { fontSize:11, color:C.mid },
  remBadge:   { paddingHorizontal:9, paddingVertical:4, borderRadius:20 },
  remBadgeTxt:{ fontSize:10 },

  // Drill screen
  drill:        { ...StyleSheet.absoluteFillObject, backgroundColor:C.bg, zIndex:10 },
  drillHdr:     { backgroundColor:C.primaryDeep, padding:16, paddingBottom:0 },
  drillHdrTop:  { flexDirection:'row', alignItems:'center', gap:12, marginBottom:14 },
  backBtn:      { width:34, height:34, borderRadius:17, backgroundColor:'rgba(255,255,255,0.1)', justifyContent:'center', alignItems:'center' },
  drillTitle:   { color:'#fff', fontSize:17 },
  drillSub:     { color:'rgba(255,255,255,0.42)', fontSize:11, marginTop:2 },
  drillTbar:    { height:3, borderRadius:2, marginBottom:14 },
  drillAmt:     { color:'#fff', fontSize:30, paddingBottom:18, letterSpacing:-0.5 },
  drillBarsWrap:{ flexDirection:'row', alignItems:'flex-end', gap:4, height:80 },
  drillBarCol:  { flex:1, alignItems:'center', justifyContent:'flex-end', gap:4 },
  drillBarLabel:{ fontSize:9, color:C.muted },

  txnCard:    { backgroundColor:C.white, borderRadius:14, borderWidth:0.5, borderColor:C.border, overflow:'hidden' },
  txnRow:     { flexDirection:'row', alignItems:'center', gap:12, padding:12 },
  txnBorder:  { borderTopWidth:0.5, borderTopColor:'#F0F4F0' },
  txnIconBox: { width:36, height:36, borderRadius:10, justifyContent:'center', alignItems:'center', flexShrink:0 },
  txnName:    { fontSize:13, color:C.dark },
  txnNote:    { fontSize:11, color:C.mid, marginTop:2 },
  txnAmt:     { marginLeft:'auto', fontSize:14 },

});