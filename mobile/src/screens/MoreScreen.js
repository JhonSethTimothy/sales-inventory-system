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
import { categoriesAPI, suppliersAPI, customersAPI } from '../services/api';

export default function MoreScreen() {
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({});

  const fetchData = async () => {
    try {
      if (activeTab === 'categories') {
        const res = await categoriesAPI.getAll({ per_page: 100 });
        setCategories(res.data.data || []);
      } else if (activeTab === 'suppliers') {
        const res = await suppliersAPI.getAll({ per_page: 100 });
        setSuppliers(res.data.data || []);
      } else {
        const res = await customersAPI.getAll({ per_page: 100 });
        setCustomers(res.data.data || []);
      }
    } catch (error) {
      console.log('Error:', error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [activeTab])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const getActiveData = () => {
    switch (activeTab) {
      case 'categories': return categories;
      case 'suppliers': return suppliers;
      case 'customers': return customers;
      default: return [];
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    if (activeTab === 'categories') {
      setForm({ name: '', description: '' });
    } else if (activeTab === 'suppliers') {
      setForm({ name: '', contact_person: '', email: '', phone: '', address: '' });
    } else {
      setForm({ name: '', email: '', phone: '', address: '' });
    }
    setModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    if (activeTab === 'categories') {
      setForm({ name: item.name, description: item.description || '' });
    } else if (activeTab === 'suppliers') {
      setForm({
        name: item.name,
        contact_person: item.contact_person || '',
        email: item.email || '',
        phone: item.phone || '',
        address: item.address || '',
      });
    } else {
      setForm({
        name: item.name,
        email: item.email || '',
        phone: item.phone || '',
        address: item.address || '',
      });
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    try {
      const api =
        activeTab === 'categories'
          ? categoriesAPI
          : activeTab === 'suppliers'
          ? suppliersAPI
          : customersAPI;

      if (editingItem) {
        await api.update(editingItem.id, form);
        Alert.alert('Success', `${activeTab.slice(0, -1)} updated`);
      } else {
        await api.create(form);
        Alert.alert('Success', `${activeTab.slice(0, -1)} created`);
      }

      setModalVisible(false);
      fetchData();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = (item) => {
    Alert.alert('Confirm', `Delete "${item.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const api =
              activeTab === 'categories'
                ? categoriesAPI
                : activeTab === 'suppliers'
                ? suppliersAPI
                : customersAPI;
            await api.delete(item.id);
            fetchData();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openEditModal(item)}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.name}</Text>
        <TouchableOpacity onPress={() => handleDelete(item)}>
          <Ionicons name="trash-outline" size={18} color="#e74c3c" />
        </TouchableOpacity>
      </View>
      {activeTab === 'categories' && item.description && (
        <Text style={styles.cardDetail}>{item.description}</Text>
      )}
      {activeTab === 'suppliers' && (
        <>
          {item.contact_person && (
            <Text style={styles.cardDetail}>
              <Ionicons name="person-outline" size={12} /> {item.contact_person}
            </Text>
          )}
          {item.email && (
            <Text style={styles.cardDetail}>
              <Ionicons name="mail-outline" size={12} /> {item.email}
            </Text>
          )}
          {item.phone && (
            <Text style={styles.cardDetail}>
              <Ionicons name="call-outline" size={12} /> {item.phone}
            </Text>
          )}
        </>
      )}
      {activeTab === 'customers' && (
        <>
          {item.email && (
            <Text style={styles.cardDetail}>
              <Ionicons name="mail-outline" size={12} /> {item.email}
            </Text>
          )}
          {item.phone && (
            <Text style={styles.cardDetail}>
              <Ionicons name="call-outline" size={12} /> {item.phone}
            </Text>
          )}
        </>
      )}
    </TouchableOpacity>
  );

  const renderFormFields = () => {
    if (activeTab === 'categories') {
      return (
        <>
          <Text style={styles.inputLabel}>Name *</Text>
          <TextInput
            style={styles.modalInput}
            value={form.name}
            onChangeText={(v) => setForm({ ...form, name: v })}
            placeholder="Category name"
          />
          <Text style={styles.inputLabel}>Description</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            value={form.description}
            onChangeText={(v) => setForm({ ...form, description: v })}
            placeholder="Description"
            multiline
          />
        </>
      );
    }

    return (
      <>
        <Text style={styles.inputLabel}>Name *</Text>
        <TextInput
          style={styles.modalInput}
          value={form.name}
          onChangeText={(v) => setForm({ ...form, name: v })}
          placeholder="Name"
        />
        {activeTab === 'suppliers' && (
          <>
            <Text style={styles.inputLabel}>Contact Person</Text>
            <TextInput
              style={styles.modalInput}
              value={form.contact_person}
              onChangeText={(v) => setForm({ ...form, contact_person: v })}
              placeholder="Contact person name"
            />
          </>
        )}
        <Text style={styles.inputLabel}>Email</Text>
        <TextInput
          style={styles.modalInput}
          value={form.email}
          onChangeText={(v) => setForm({ ...form, email: v })}
          placeholder="Email address"
          keyboardType="email-address"
        />
        <Text style={styles.inputLabel}>Phone</Text>
        <TextInput
          style={styles.modalInput}
          value={form.phone}
          onChangeText={(v) => setForm({ ...form, phone: v })}
          placeholder="Phone number"
          keyboardType="phone-pad"
        />
        <Text style={styles.inputLabel}>Address</Text>
        <TextInput
          style={[styles.modalInput, { height: 60 }]}
          value={form.address}
          onChangeText={(v) => setForm({ ...form, address: v })}
          placeholder="Address"
          multiline
        />
      </>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {[
          { key: 'categories', label: 'Categories', icon: 'pricetags-outline' },
          { key: 'suppliers', label: 'Suppliers', icon: 'business-outline' },
          { key: 'customers', label: 'Customers', icon: 'people-outline' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={18}
              color={activeTab === tab.key ? '#2196F3' : '#888'}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={getActiveData()}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No {activeTab} found</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit' : 'Add'} {activeTab.slice(0, -1)}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>{renderFormFields()}</ScrollView>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#2196F3' },
  tabText: { fontSize: 13, color: '#888' },
  tabTextActive: { color: '#2196F3', fontWeight: '600' },
  list: { padding: 10, paddingBottom: 80 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardDetail: { fontSize: 13, color: '#666', marginTop: 4 },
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
    elevation: 5,
  },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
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
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4, marginTop: 10 },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  saveBtn: {
    backgroundColor: '#2196F3',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
