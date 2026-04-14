import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { inventoryAPI } from '../services/api';

export default function InventoryScreen() {
  const [products, setProducts] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [adjustModalVisible, setAdjustModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    adjustment: '',
    type: 'addition',
    reason: '',
  });

  const fetchInventory = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (showLowStock) params.low_stock = true;

      const response = await inventoryAPI.getAll(params);
      setProducts(response.data.data || []);
    } catch (error) {
      console.log('Error fetching inventory:', error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInventory();
    }, [showLowStock])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInventory();
    setRefreshing(false);
  };

  const openAdjustModal = (product) => {
    setSelectedProduct(product);
    setAdjustForm({ adjustment: '', type: 'addition', reason: '' });
    setAdjustModalVisible(true);
  };

  const openHistoryModal = async (product) => {
    setSelectedProduct(product);
    try {
      const response = await inventoryAPI.adjustments({ product_id: product.id });
      setAdjustments(response.data.data || []);
      setHistoryModalVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch adjustment history');
    }
  };

  const handleAdjust = async () => {
    if (!adjustForm.adjustment || parseInt(adjustForm.adjustment) === 0) {
      Alert.alert('Error', 'Please enter a valid adjustment quantity');
      return;
    }

    try {
      await inventoryAPI.adjust({
        product_id: selectedProduct.id,
        adjustment: parseInt(adjustForm.adjustment),
        type: adjustForm.type,
        reason: adjustForm.reason || null,
      });

      Alert.alert('Success', 'Inventory adjusted successfully');
      setAdjustModalVisible(false);
      fetchInventory();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to adjust inventory';
      Alert.alert('Error', message);
    }
  };

  const getStockStatusColor = (product) => {
    if (product.stock_quantity === 0) return '#e74c3c';
    if (product.stock_quantity <= product.reorder_level) return '#f39c12';
    return '#27ae60';
  };

  const getStockStatusText = (product) => {
    if (product.stock_quantity === 0) return 'Out of Stock';
    if (product.stock_quantity <= product.reorder_level) return 'Low Stock';
    return 'In Stock';
  };

  const renderProduct = ({ item }) => (
    <View style={styles.productCard}>
      <View style={styles.productHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productSku}>SKU: {item.sku}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStockStatusColor(item) }]}>
          <Text style={styles.statusText}>{getStockStatusText(item)}</Text>
        </View>
      </View>

      <View style={styles.stockInfo}>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Current Stock</Text>
          <Text style={[styles.stockValue, { color: getStockStatusColor(item) }]}>
            {item.stock_quantity} {item.unit}
          </Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Reorder Level</Text>
          <Text style={styles.stockValue}>{item.reorder_level} {item.unit}</Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Category</Text>
          <Text style={styles.stockValue}>{item.category?.name || '-'}</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => openAdjustModal(item)}>
          <Ionicons name="swap-vertical" size={16} color="#2196F3" />
          <Text style={styles.actionText}>Adjust</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => openHistoryModal(item)}>
          <Ionicons name="time" size={16} color="#9b59b6" />
          <Text style={[styles.actionText, { color: '#9b59b6' }]}>History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search inventory..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={fetchInventory}
        />
        <TouchableOpacity
          style={[styles.filterBtn, showLowStock && styles.filterBtnActive]}
          onPress={() => setShowLowStock(!showLowStock)}
        >
          <Ionicons
            name="warning"
            size={18}
            color={showLowStock ? '#fff' : '#e74c3c'}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.searchBtn} onPress={fetchInventory}>
          <Ionicons name="search" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No inventory items found</Text>}
      />

      {/* Adjust Inventory Modal */}
      <Modal visible={adjustModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adjust Inventory</Text>
              <TouchableOpacity onPress={() => setAdjustModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.selectedProductName}>{selectedProduct?.name}</Text>
              <Text style={styles.currentStock}>
                Current Stock: {selectedProduct?.stock_quantity} {selectedProduct?.unit}
              </Text>

              <Text style={styles.inputLabel}>Adjustment Type</Text>
              <View style={styles.typeSelector}>
                {['addition', 'subtraction', 'correction'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeBtn,
                      adjustForm.type === type && styles.typeBtnActive,
                    ]}
                    onPress={() => setAdjustForm({ ...adjustForm, type })}
                  >
                    <Text
                      style={[
                        styles.typeBtnText,
                        adjustForm.type === type && styles.typeBtnTextActive,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Quantity</Text>
              <TextInput
                style={styles.modalInput}
                value={adjustForm.adjustment}
                onChangeText={(v) => setAdjustForm({ ...adjustForm, adjustment: v })}
                keyboardType="numeric"
                placeholder="Enter quantity"
              />

              <Text style={styles.inputLabel}>Reason</Text>
              <TextInput
                style={[styles.modalInput, { height: 80 }]}
                value={adjustForm.reason}
                onChangeText={(v) => setAdjustForm({ ...adjustForm, reason: v })}
                placeholder="Enter reason for adjustment"
                multiline
              />
            </ScrollView>

            <TouchableOpacity style={styles.saveBtn} onPress={handleAdjust}>
              <Text style={styles.saveBtnText}>Apply Adjustment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* History Modal */}
      <Modal visible={historyModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adjustment History</Text>
              <TouchableOpacity onPress={() => setHistoryModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <Text style={styles.historyProductName}>{selectedProduct?.name}</Text>

            <FlatList
              data={adjustments}
              keyExtractor={(item) => item.id.toString()}
              style={styles.historyList}
              renderItem={({ item }) => (
                <View style={styles.historyItem}>
                  <View style={styles.historyHeader}>
                    <View
                      style={[
                        styles.typeBadge,
                        {
                          backgroundColor:
                            item.type === 'addition'
                              ? '#27ae60'
                              : item.type === 'subtraction'
                              ? '#e74c3c'
                              : '#f39c12',
                        },
                      ]}
                    >
                      <Text style={styles.typeBadgeText}>{item.type}</Text>
                    </View>
                    <Text style={styles.historyDate}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={styles.historyDetail}>
                    {item.quantity_before} → {item.quantity_after} (
                    {item.adjustment > 0 ? '+' : ''}
                    {item.adjustment})
                  </Text>
                  {item.reason && <Text style={styles.historyReason}>{item.reason}</Text>}
                  <Text style={styles.historyUser}>By: {item.user?.name || 'Unknown'}</Text>
                </View>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No adjustment history</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchBar: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginRight: 8,
  },
  filterBtn: {
    borderWidth: 1,
    borderColor: '#e74c3c',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: '#e74c3c',
  },
  searchBtn: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 10,
  },
  list: { padding: 10 },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  productSku: { fontSize: 12, color: '#888', marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  stockItem: { alignItems: 'center', flex: 1 },
  stockLabel: { fontSize: 11, color: '#888' },
  stockValue: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 4 },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 15,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  actionText: { marginLeft: 4, color: '#2196F3', fontSize: 13, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  modalBody: { padding: 20 },
  selectedProductName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  currentStock: { fontSize: 14, color: '#888', marginTop: 4, marginBottom: 15 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4, marginTop: 10 },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  typeSelector: { flexDirection: 'row', gap: 8, marginVertical: 5 },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeBtnActive: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  typeBtnText: { fontSize: 13, color: '#666', textTransform: 'capitalize' },
  typeBtnTextActive: { color: '#fff' },
  saveBtn: {
    backgroundColor: '#2196F3',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  historyProductName: { fontSize: 16, fontWeight: 'bold', paddingHorizontal: 20, marginTop: 10 },
  historyList: { padding: 10 },
  historyItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    marginHorizontal: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  historyDate: { fontSize: 12, color: '#888' },
  historyDetail: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 8 },
  historyReason: { fontSize: 12, color: '#666', marginTop: 4, fontStyle: 'italic' },
  historyUser: { fontSize: 12, color: '#888', marginTop: 4 },
});
