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
import { productsAPI, categoriesAPI } from '../services/api';

export default function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    description: '',
    category_id: '',
    cost_price: '',
    selling_price: '',
    stock_quantity: '',
    reorder_level: '10',
    unit: 'pcs',
  });

  const fetchProducts = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      const response = await productsAPI.getAll(params);
      setProducts(response.data.data || []);
    } catch (error) {
      console.log('Error fetching products:', error.message);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll({ per_page: 100 });
      setCategories(response.data.data || []);
    } catch (error) {
      console.log('Error fetching categories:', error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
      fetchCategories();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleSearch = () => {
    fetchProducts();
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({
      name: '',
      sku: '',
      description: '',
      category_id: categories[0]?.id?.toString() || '',
      cost_price: '',
      selling_price: '',
      stock_quantity: '0',
      reorder_level: '10',
      unit: 'pcs',
    });
    setModalVisible(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description || '',
      category_id: product.category_id?.toString() || '',
      cost_price: product.cost_price?.toString() || '',
      selling_price: product.selling_price?.toString() || '',
      stock_quantity: product.stock_quantity?.toString() || '',
      reorder_level: product.reorder_level?.toString() || '10',
      unit: product.unit || 'pcs',
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.sku || !form.category_id || !form.cost_price || !form.selling_price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const data = {
        ...form,
        category_id: parseInt(form.category_id),
        cost_price: parseFloat(form.cost_price),
        selling_price: parseFloat(form.selling_price),
        stock_quantity: parseInt(form.stock_quantity) || 0,
        reorder_level: parseInt(form.reorder_level) || 10,
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct.id, data);
        Alert.alert('Success', 'Product updated successfully');
      } else {
        await productsAPI.create(data);
        Alert.alert('Success', 'Product created successfully');
      }

      setModalVisible(false);
      fetchProducts();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save product';
      Alert.alert('Error', message);
    }
  };

  const handleDelete = (product) => {
    Alert.alert('Confirm Delete', `Are you sure you want to delete "${product.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await productsAPI.delete(product.id);
            fetchProducts();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete product');
          }
        },
      },
    ]);
  };

  const renderProduct = ({ item }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => openEditModal(item)}>
      <View style={styles.productHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productSku}>SKU: {item.sku}</Text>
        </View>
        <TouchableOpacity onPress={() => handleDelete(item)}>
          <Ionicons name="trash-outline" size={20} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      <View style={styles.productDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Category</Text>
          <Text style={styles.detailValue}>{item.category?.name || '-'}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Cost</Text>
          <Text style={styles.detailValue}>₱{Number(item.cost_price).toFixed(2)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Price</Text>
          <Text style={[styles.detailValue, { color: '#27ae60' }]}>
            ₱{Number(item.selling_price).toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Stock</Text>
          <Text
            style={[
              styles.detailValue,
              item.stock_quantity <= item.reorder_level && { color: '#e74c3c' },
            ]}
          >
            {item.stock_quantity} {item.unit}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Ionicons name="search" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No products found</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.modalInput}
                value={form.name}
                onChangeText={(v) => setForm({ ...form, name: v })}
                placeholder="Product name"
              />

              <Text style={styles.inputLabel}>SKU *</Text>
              <TextInput
                style={styles.modalInput}
                value={form.sku}
                onChangeText={(v) => setForm({ ...form, sku: v })}
                placeholder="e.g., PROD-001"
              />

              <Text style={styles.inputLabel}>Category *</Text>
              <ScrollView horizontal style={styles.categoryPicker}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      form.category_id === cat.id.toString() && styles.categoryChipActive,
                    ]}
                    onPress={() => setForm({ ...form, category_id: cat.id.toString() })}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        form.category_id === cat.id.toString() && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.modalInput, { height: 60 }]}
                value={form.description}
                onChangeText={(v) => setForm({ ...form, description: v })}
                placeholder="Product description"
                multiline
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Cost Price *</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={form.cost_price}
                    onChangeText={(v) => setForm({ ...form, cost_price: v })}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Selling Price *</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={form.selling_price}
                    onChangeText={(v) => setForm({ ...form, selling_price: v })}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Stock Qty</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={form.stock_quantity}
                    onChangeText={(v) => setForm({ ...form, stock_quantity: v })}
                    keyboardType="numeric"
                    placeholder="0"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>Reorder Level</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={form.reorder_level}
                    onChangeText={(v) => setForm({ ...form, reorder_level: v })}
                    keyboardType="numeric"
                    placeholder="10"
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>Unit</Text>
              <TextInput
                style={styles.modalInput}
                value={form.unit}
                onChangeText={(v) => setForm({ ...form, unit: v })}
                placeholder="e.g., pcs, kg, liters"
              />
            </ScrollView>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>
                {editingProduct ? 'Update Product' : 'Add Product'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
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
  searchBtn: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 10,
    justifyContent: 'center',
  },
  list: {
    padding: 10,
    paddingBottom: 80,
  },
  productCard: {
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
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  productSku: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  productDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: '#888',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#2196F3',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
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
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
    marginTop: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  categoryPicker: {
    flexDirection: 'row',
    marginVertical: 5,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  categoryChipText: {
    fontSize: 13,
    color: '#666',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  saveBtn: {
    backgroundColor: '#2196F3',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
