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
import { salesAPI, productsAPI, customersAPI } from '../services/api';

export default function SalesScreen() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showProductPicker, setShowProductPicker] = useState(false);

  const fetchSales = async () => {
    try {
      const response = await salesAPI.getAll();
      setSales(response.data.data || []);
    } catch (error) {
      console.log('Error fetching sales:', error.message);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll({ per_page: 100, is_active: true });
      setProducts(response.data.data || []);
    } catch (error) {
      console.log('Error fetching products:', error.message);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customersAPI.getAll({ per_page: 100 });
      setCustomers(response.data.data || []);
    } catch (error) {
      console.log('Error fetching customers:', error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSales();
      fetchProducts();
      fetchCustomers();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSales();
    setRefreshing(false);
  };

  const openNewSale = () => {
    setCartItems([]);
    setSelectedCustomer(null);
    setPaymentMethod('cash');
    setModalVisible(true);
  };

  const addToCart = (product) => {
    const existing = cartItems.find((item) => item.product_id === product.id);
    if (existing) {
      setCartItems(
        cartItems.map((item) =>
          item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCartItems([
        ...cartItems,
        {
          product_id: product.id,
          product_name: product.name,
          unit_price: parseFloat(product.selling_price),
          quantity: 1,
          discount: 0,
        },
      ]);
    }
    setShowProductPicker(false);
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCartItems(cartItems.filter((item) => item.product_id !== productId));
    } else {
      setCartItems(
        cartItems.map((item) =>
          item.product_id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = (productId) => {
    setCartItems(cartItems.filter((item) => item.product_id !== productId));
  };

  const getCartTotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.unit_price * item.quantity - item.discount,
      0
    );
  };

  const handleSubmitSale = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Error', 'Please add at least one product');
      return;
    }

    try {
      const data = {
        customer_id: selectedCustomer?.id || null,
        payment_method: paymentMethod,
        tax_amount: 0,
        discount_amount: 0,
        items: cartItems.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          discount: item.discount,
        })),
      };

      await salesAPI.create(data);
      Alert.alert('Success', 'Sale completed successfully');
      setModalVisible(false);
      fetchSales();
      fetchProducts();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create sale';
      Alert.alert('Error', message);
    }
  };

  const handleCancelSale = (sale) => {
    if (sale.status === 'cancelled') return;

    Alert.alert('Cancel Sale', 'Are you sure you want to cancel this sale?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await salesAPI.cancel(sale.id);
            fetchSales();
          } catch (error) {
            Alert.alert('Error', 'Failed to cancel sale');
          }
        },
      },
    ]);
  };

  const formatCurrency = (amount) => {
    return '₱' + Number(amount || 0).toFixed(2);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#27ae60';
      case 'pending': return '#f39c12';
      case 'cancelled': return '#e74c3c';
      default: return '#888';
    }
  };

  const renderSale = ({ item }) => (
    <TouchableOpacity style={styles.saleCard} onLongPress={() => handleCancelSale(item)}>
      <View style={styles.saleHeader}>
        <View>
          <Text style={styles.invoiceNumber}>{item.invoice_number}</Text>
          <Text style={styles.saleDate}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.saleDetails}>
        <Text style={styles.customerName}>
          <Ionicons name="person-outline" size={12} /> {item.customer?.name || 'Walk-in'}
        </Text>
        <Text style={styles.paymentMethodText}>
          <Ionicons name="card-outline" size={12} /> {item.payment_method}
        </Text>
      </View>

      <View style={styles.saleFooter}>
        <Text style={styles.itemCount}>
          {item.items?.length || 0} item(s)
        </Text>
        <Text style={styles.totalAmount}>{formatCurrency(item.total_amount)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={sales}
        renderItem={renderSale}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No sales recorded yet</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={openNewSale}>
        <Ionicons name="cart" size={28} color="#fff" />
      </TouchableOpacity>

      {/* New Sale Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Sale</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Customer Selection */}
              <Text style={styles.inputLabel}>Customer (Optional)</Text>
              <ScrollView horizontal style={styles.chipContainer}>
                <TouchableOpacity
                  style={[
                    styles.chip,
                    !selectedCustomer && styles.chipActive,
                  ]}
                  onPress={() => setSelectedCustomer(null)}
                >
                  <Text style={[styles.chipText, !selectedCustomer && styles.chipTextActive]}>
                    Walk-in
                  </Text>
                </TouchableOpacity>
                {customers.map((cust) => (
                  <TouchableOpacity
                    key={cust.id}
                    style={[
                      styles.chip,
                      selectedCustomer?.id === cust.id && styles.chipActive,
                    ]}
                    onPress={() => setSelectedCustomer(cust)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCustomer?.id === cust.id && styles.chipTextActive,
                      ]}
                    >
                      {cust.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Payment Method */}
              <Text style={styles.inputLabel}>Payment Method</Text>
              <ScrollView horizontal style={styles.chipContainer}>
                {['cash', 'card', 'bank_transfer', 'other'].map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={[styles.chip, paymentMethod === method && styles.chipActive]}
                    onPress={() => setPaymentMethod(method)}
                  >
                    <Text
                      style={[styles.chipText, paymentMethod === method && styles.chipTextActive]}
                    >
                      {method.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Cart Items */}
              <View style={styles.cartHeader}>
                <Text style={styles.inputLabel}>Cart Items</Text>
                <TouchableOpacity
                  style={styles.addItemBtn}
                  onPress={() => setShowProductPicker(true)}
                >
                  <Ionicons name="add-circle" size={20} color="#2196F3" />
                  <Text style={styles.addItemText}>Add Item</Text>
                </TouchableOpacity>
              </View>

              {cartItems.map((item) => (
                <View key={item.product_id} style={styles.cartItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cartItemName}>{item.product_name}</Text>
                    <Text style={styles.cartItemPrice}>{formatCurrency(item.unit_price)}</Text>
                  </View>
                  <View style={styles.qtyControls}>
                    <TouchableOpacity
                      onPress={() => updateCartQuantity(item.product_id, item.quantity - 1)}
                    >
                      <Ionicons name="remove-circle-outline" size={24} color="#e74c3c" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      onPress={() => updateCartQuantity(item.product_id, item.quantity + 1)}
                    >
                      <Ionicons name="add-circle-outline" size={24} color="#27ae60" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.cartItemTotal}>
                    {formatCurrency(item.unit_price * item.quantity)}
                  </Text>
                </View>
              ))}

              {cartItems.length === 0 && (
                <Text style={styles.emptyCartText}>No items added yet</Text>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>{formatCurrency(getCartTotal())}</Text>
              </View>
              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmitSale}>
                <Text style={styles.submitBtnText}>Complete Sale</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Product Picker Modal */}
      <Modal visible={showProductPicker} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Product</Text>
              <TouchableOpacity onPress={() => setShowProductPicker(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={products.filter((p) => p.stock_quantity > 0)}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickerItem} onPress={() => addToCart(item)}>
                  <View>
                    <Text style={styles.pickerItemName}>{item.name}</Text>
                    <Text style={styles.pickerItemInfo}>
                      {item.sku} · Stock: {item.stock_quantity}
                    </Text>
                  </View>
                  <Text style={styles.pickerItemPrice}>
                    {formatCurrency(item.selling_price)}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No products available</Text>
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
  list: { padding: 10, paddingBottom: 80 },
  saleCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invoiceNumber: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  saleDate: { fontSize: 12, color: '#888', marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  saleDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  customerName: { fontSize: 13, color: '#555' },
  paymentMethodText: { fontSize: 13, color: '#555', textTransform: 'capitalize' },
  saleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  itemCount: { fontSize: 12, color: '#888' },
  totalAmount: { fontSize: 18, fontWeight: 'bold', color: '#27ae60' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#27ae60',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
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
  modalBody: { padding: 20, maxHeight: 400 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4, marginTop: 10 },
  chipContainer: { flexDirection: 'row', marginVertical: 5 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  chipText: { fontSize: 13, color: '#666' },
  chipTextActive: { color: '#fff' },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addItemBtn: { flexDirection: 'row', alignItems: 'center' },
  addItemText: { color: '#2196F3', fontSize: 13, marginLeft: 4 },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cartItemName: { fontSize: 14, fontWeight: '600', color: '#333' },
  cartItemPrice: { fontSize: 12, color: '#888' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 10 },
  qtyText: { fontSize: 16, fontWeight: 'bold', marginHorizontal: 8 },
  cartItemTotal: { fontSize: 14, fontWeight: 'bold', color: '#333', minWidth: 70, textAlign: 'right' },
  emptyCartText: { textAlign: 'center', color: '#aaa', marginVertical: 20 },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  totalValue: { fontSize: 22, fontWeight: 'bold', color: '#27ae60' },
  submitBtn: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  pickerContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pickerItemName: { fontSize: 15, fontWeight: '600', color: '#333' },
  pickerItemInfo: { fontSize: 12, color: '#888', marginTop: 2 },
  pickerItemPrice: { fontSize: 15, fontWeight: 'bold', color: '#27ae60' },
});
