// screens/InventoryScreen.js
// Product list with low-stock alerts, add/edit product modal

import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, TextInput, Alert, ActivityIndicator,
  Dimensions, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { addProduct, listenProducts, updateProduct, deleteProduct } from '../firebase/config';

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

const LOW_STOCK = 5; // threshold for "low stock" warning

const FILTER_TABS = ['All', 'Low Stock', 'Out of Stock'];

// ── Product card ──────────────────────────────────────────────
function ProductCard({ item, onEdit, onDelete }) {
  const stock  = Number(item.stock) || 0;
  const isOut  = stock === 0;
  const isLow  = stock > 0 && stock <= LOW_STOCK;

  const stockColor = isOut ? C.red : isLow ? C.amber : C.primaryDark;
  const stockBg    = isOut ? C.redLight : isLow ? C.amberLight : C.primaryLight;

  return (
    <TouchableOpacity style={s.productCard} activeOpacity={0.75} onPress={() => onEdit(item)}>
      {/* Color bar on left */}
      <View style={[s.productBar, { backgroundColor: stockColor }]} />

      <View style={[s.productIconBox, { backgroundColor: stockBg }]}>
        <Feather name="package" size={18} color={stockColor} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[s.productName, { fontFamily: F.bold }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[s.productMeta, { fontFamily: F.semibold }]}>
          Stock: {stock} {item.unit || 'pcs'}
        </Text>
        {item.category ? (
          <Text style={[s.productCat, { fontFamily: F.semibold }]}>{item.category}</Text>
        ) : null}
      </View>

      <View style={{ alignItems: 'flex-end', gap: 5 }}>
        <Text style={[s.productPrice, { fontFamily: F.extrabold }]}>
          Rs. {Number(item.price || 0).toLocaleString('en-IN')}
        </Text>
        <View style={[s.stockBadge, { backgroundColor: stockBg }]}>
          <Text style={[s.stockBadgeTxt, { color: stockColor, fontFamily: F.extrabold }]}>
            {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={s.deleteBtn}
        onPress={() =>
          Alert.alert('Delete', `Delete "${item.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
          ])
        }
      >
        <Feather name="trash-2" size={13} color={C.muted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// ── Add / Edit Product Modal ──────────────────────────────────
function ProductModal({ visible, onClose, editItem }) {
  const [name,     setName]     = useState('');
  const [stock,    setStock]    = useState('');
  const [price,    setPrice]    = useState('');
  const [unit,     setUnit]     = useState('pcs');
  const [category, setCategory] = useState('');
  const [saving,   setSaving]   = useState(false);

  // If editing, fill form with existing data
  useEffect(() => {
    if (editItem) {
      setName(editItem.name || '');
      setStock(String(editItem.stock || ''));
      setPrice(String(editItem.price || ''));
      setUnit(editItem.unit || 'pcs');
      setCategory(editItem.category || '');
    } else {
      setName(''); setStock(''); setPrice(''); setUnit('pcs'); setCategory('');
    }
  }, [editItem, visible]);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Error', 'Product name is required'); return; }
    if (!stock || isNaN(Number(stock))) { Alert.alert('Error', 'Enter valid stock quantity'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await updateProduct(editItem.id, { name, stock: Number(stock), price: Number(price), unit, category });
      } else {
        await addProduct({ name, stock: Number(stock), price: Number(price), unit, category });
      }
      onClose();
    } catch (e) {
      Alert.alert('Error', 'Could not save product. Check Firebase.');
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
            <Text style={[s.modalTitle, { fontFamily: F.extrabold }]}>
              {editItem ? 'Edit Product' : 'Add Product'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={20} color={C.mid} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {[
              { label: 'Product Name *', value: name, onChange: setName, placeholder: 'e.g. Rice Bag 25kg', keyboard: 'default' },
              { label: 'Stock Quantity *', value: stock, onChange: setStock, placeholder: 'e.g. 50', keyboard: 'numeric' },
              { label: 'Price (Rs.)', value: price, onChange: setPrice, placeholder: 'e.g. 1800', keyboard: 'numeric' },
              { label: 'Unit', value: unit, onChange: setUnit, placeholder: 'pcs / kg / ltr', keyboard: 'default' },
              { label: 'Category', value: category, onChange: setCategory, placeholder: 'e.g. Groceries', keyboard: 'default' },
            ].map((field) => (
              <View key={field.label}>
                <Text style={[s.fieldLbl, { fontFamily: F.bold }]}>{field.label}</Text>
                <TextInput
                  style={[s.inputFull, { fontFamily: F.semibold }]}
                  value={field.value}
                  onChangeText={field.onChange}
                  placeholder={field.placeholder}
                  placeholderTextColor={C.muted}
                  keyboardType={field.keyboard}
                />
              </View>
            ))}

            <TouchableOpacity
              style={[s.saveBtn, { backgroundColor: editItem ? C.amber : C.primaryDeep }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator color="#fff" />
                : <Text style={[s.saveBtnTxt, { fontFamily: F.extrabold }]}>
                    {editItem ? 'Update Product' : 'Add Product'}
                  </Text>
              }
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Main Inventory Screen ─────────────────────────────────────
export default function InventoryScreen() {
  const [products, setProducts] = useState([]);
  const [filter,   setFilter]   = useState('All');
  const [search,   setSearch]   = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem,  setEditItem]  = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const unsub = listenProducts((data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const lowCount = products.filter(p => Number(p.stock) > 0 && Number(p.stock) <= LOW_STOCK).length;
  const outCount = products.filter(p => Number(p.stock) === 0).length;

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
    if (filter === 'Low Stock')    return matchSearch && Number(p.stock) > 0 && Number(p.stock) <= LOW_STOCK;
    if (filter === 'Out of Stock') return matchSearch && Number(p.stock) === 0;
    return matchSearch;
  });

  function openAdd()       { setEditItem(null); setShowModal(true); }
  function openEdit(item)  { setEditItem(item); setShowModal(true); }
  function closeModal()    { setShowModal(false); setEditItem(null); }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>

      {/* ── Header ── */}
      <View style={s.hdr}>
        <View style={s.hdrTop}>
          <View>
            <Text style={[s.hdrTag, { fontFamily: F.extrabold }]}>STOCK</Text>
            <Text style={[s.hdrBiz, { fontFamily: F.extrabold }]}>Inventory</Text>
          </View>
          <TouchableOpacity style={s.addFab} onPress={openAdd}>
            <Feather name="plus" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Summary cards */}
        <View style={s.summaryRow}>
          {[
            { label: 'Total Items', val: products.length, color: '#fff',   icon: 'package'      },
            { label: 'Low Stock',   val: lowCount,        color: C.amber,  icon: 'alert-circle' },
            { label: 'Out of Stock',val: outCount,        color: C.red,    icon: 'x-circle'     },
          ].map((item) => (
            <View key={item.label} style={s.summaryCard}>
              <Feather name={item.icon} size={14} color={item.color === '#fff' ? 'rgba(255,255,255,0.6)' : item.color} />
              <Text style={[s.summaryNum, { fontFamily: F.extrabold, color: item.color }]}>
                {item.val}
              </Text>
              <Text style={[s.summaryLbl, { fontFamily: F.semibold }]}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Search ── */}
      <View style={s.searchWrap}>
        <Feather name="search" size={15} color={C.muted} />
        <TextInput
          style={[s.searchInput, { fontFamily: F.semibold }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Search products..."
          placeholderTextColor={C.muted}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Feather name="x" size={15} color={C.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* ── Filter tabs ── */}
      <View style={s.tabRow}>
        {FILTER_TABS.map((tab) => {
          const on = filter === tab;
          const tabColor = tab === 'Low Stock' ? C.amber : tab === 'Out of Stock' ? C.red : C.primaryDeep;
          return (
            <TouchableOpacity
              key={tab}
              style={[s.filterTab, on && { backgroundColor: tabColor, borderColor: tabColor }]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[s.filterTabTxt, { fontFamily: F.bold }, on && { color: '#fff' }]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Product list ── */}
      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 8, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={s.emptyState}>
              <View style={s.emptyIcon}>
                <Feather name="package" size={28} color={C.muted} />
              </View>
              <Text style={[s.emptyTxt, { fontFamily: F.extrabold }]}>No products found</Text>
              <Text style={[s.emptySub, { fontFamily: F.semibold }]}>
                {search ? 'Try a different search' : 'Tap + to add your first product'}
              </Text>
            </View>
          ) : (
            filtered.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                onEdit={openEdit}
                onDelete={deleteProduct}
              />
            ))
          )}
        </ScrollView>
      )}

      <ProductModal visible={showModal} onClose={closeModal} editItem={editItem} />
    </View>
  );
}

const s = StyleSheet.create({
  hdr:     { backgroundColor: C.primaryDeep, padding: 18, paddingBottom: 20 },
  hdrTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  hdrTag:  { color: 'rgba(255,255,255,0.38)', fontSize: 10, letterSpacing: 1.4, marginBottom: 3 },
  hdrBiz:  { color: '#fff', fontSize: 20, letterSpacing: -0.3 },
  addFab:  { width: 38, height: 38, borderRadius: 19, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },

  summaryRow:  { flexDirection: 'row', gap: 8 },
  summaryCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: 10, alignItems: 'center', gap: 3, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  summaryNum:  { fontSize: 20 },
  summaryLbl:  { color: 'rgba(255,255,255,0.42)', fontSize: 9, textAlign: 'center' },

  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, margin: 12, marginBottom: 0, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8, borderWidth: 0.5, borderColor: C.border },
  searchInput: { flex: 1, fontSize: 13, color: C.dark },

  tabRow:      { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 7 },
  filterTab:   { paddingVertical: 6, paddingHorizontal: 13, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  filterTabTxt:{ fontSize: 11, color: C.mid },

  productCard:    { backgroundColor: C.white, borderRadius: 14, borderWidth: 0.5, borderColor: C.border, flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 10, overflow: 'hidden' },
  productBar:     { width: 3, alignSelf: 'stretch' },
  productIconBox: { width: 40, height: 40, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginLeft: 10, flexShrink: 0 },
  productName:    { fontSize: 13, color: C.dark, paddingTop: 12 },
  productMeta:    { fontSize: 11, color: C.mid, marginTop: 2 },
  productCat:     { fontSize: 10, color: C.muted, marginTop: 1, paddingBottom: 12 },
  productPrice:   { fontSize: 14, color: C.dark },
  stockBadge:     { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  stockBadgeTxt:  { fontSize: 9 },
  deleteBtn:      { padding: 8 },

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
  fieldLbl:     { fontSize: 11, color: C.mid, marginBottom: 7, marginTop: 14, letterSpacing: 0.3 },
  inputFull:    { backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.dark, borderWidth: 1, borderColor: C.border },
  saveBtn:      { borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 20, marginBottom: 8 },
  saveBtnTxt:   { color: '#fff', fontSize: 15 },
});
