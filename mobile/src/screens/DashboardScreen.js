import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useAuth();

  const fetchDashboard = async () => {
    try {
      const response = await dashboardAPI.get();
      setData(response.data);
    } catch (error) {
      console.log('Dashboard error:', error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  const formatCurrency = (amount) => {
    return '₱' + Number(amount || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const StatCard = ({ title, value, icon, color, onPress }) => (
    <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Ionicons name={icon} size={32} color={color} />
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          title="Today's Sales"
          value={formatCurrency(data?.today_sales)}
          icon="cash-outline"
          color="#27ae60"
        />
        <StatCard
          title="Monthly Sales"
          value={formatCurrency(data?.monthly_sales)}
          icon="trending-up-outline"
          color="#2196F3"
        />
        <StatCard
          title="Total Products"
          value={data?.total_products || 0}
          icon="cube-outline"
          color="#9b59b6"
          onPress={() => navigation.navigate('Products')}
        />
        <StatCard
          title="Low Stock Alert"
          value={data?.low_stock_count || 0}
          icon="warning-outline"
          color="#e74c3c"
          onPress={() => navigation.navigate('Inventory')}
        />
        <StatCard
          title="Total Customers"
          value={data?.total_customers || 0}
          icon="people-outline"
          color="#f39c12"
        />
        <StatCard
          title="Pending Orders"
          value={data?.pending_orders || 0}
          icon="time-outline"
          color="#e67e22"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Sales</Text>
        {data?.recent_sales?.length > 0 ? (
          data.recent_sales.map((sale) => (
            <View key={sale.id} style={styles.saleItem}>
              <View>
                <Text style={styles.invoiceNumber}>{sale.invoice_number}</Text>
                <Text style={styles.saleCustomer}>
                  {sale.customer?.name || 'Walk-in Customer'}
                </Text>
              </View>
              <Text style={styles.saleAmount}>{formatCurrency(sale.total_amount)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No recent sales</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Products</Text>
        {data?.top_products?.length > 0 ? (
          data.top_products.map((product, index) => (
            <View key={product.id} style={styles.productItem}>
              <View style={styles.productRank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productSku}>{product.sku}</Text>
              </View>
              <View style={styles.productStats}>
                <Text style={styles.soldText}>{product.total_sold} sold</Text>
                <Text style={styles.revenueText}>{formatCurrency(product.total_revenue)}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No sales data yet</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  greeting: {
    fontSize: 14,
    color: '#666',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutBtn: {
    padding: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    margin: 5,
    width: '47%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  section: {
    margin: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  saleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  invoiceNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  saleCustomer: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  saleAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  productRank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  productSku: {
    fontSize: 12,
    color: '#888',
  },
  productStats: {
    alignItems: 'flex-end',
  },
  soldText: {
    fontSize: 12,
    color: '#888',
  },
  revenueText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    paddingVertical: 20,
  },
});
