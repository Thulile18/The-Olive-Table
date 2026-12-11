
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  View,
} from 'react-native';
import {
  collection,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type Order = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  total: number;
  orderStatus: string;
  paymentMethod: string;
  items: {
    foodName: string;
    quantity: number;
    itemTotal: number;
  }[];
};

const statuses = [
  'Pending',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadOrders() {
    try {
      const result = await getDocs(collection(db, 'orders'));

      const orderList = result.docs.map((orderDocument) => ({
        id: orderDocument.id,
        ...orderDocument.data(),
      })) as Order[];

      setOrders(orderList);
    } catch (error) {
      console.log('Could not load orders:', error);
      Alert.alert('Error', 'Could not load customer orders.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function changeStatus(id: string, status: string) {
    try {
      await updateDoc(doc(db, 'orders', id), {
        orderStatus: status,
      });

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === id
            ? { ...order, orderStatus: status }
            : order
        )
      );

      Alert.alert('Updated', `Order status changed to ${status}.`);
    } catch (error) {
      console.log('Could not update order:', error);
      Alert.alert('Error', 'Could not update this order.');
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.description}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Customer Orders</Text>
      <Text style={styles.description}>
        View customer orders and manage their progress.
      </Text>

      <Pressable style={styles.refreshButton} onPress={loadOrders}>
        <Text style={styles.buttonText}>Refresh Orders</Text>
      </Pressable>

      {orders.length === 0 ? (
        <Text style={styles.description}>No customer orders found.</Text>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <Text style={styles.orderTitle}>Order #{order.id}</Text>

            <Text style={styles.customerName}>
              {order.customerName || 'Customer'}
            </Text>

            <Text style={styles.detail}>{order.customerEmail}</Text>
            <Text style={styles.detail}>{order.customerPhone}</Text>
            <Text style={styles.detail}>
              Delivery: {order.deliveryAddress}
            </Text>

            <Text style={styles.sectionTitle}>Items</Text>

            {order.items?.map((item, index) => (
              <View key={`${order.id}-${index}`} style={styles.itemRow}>
                <Text style={styles.itemText}>
                  {item.foodName} × {item.quantity}
                </Text>
                <Text style={styles.itemText}>
                  R{Number(item.itemTotal).toFixed(2)}
                </Text>
              </View>
            ))}

            <Text style={styles.total}>
              Total: R{Number(order.total).toFixed(2)}
            </Text>

            <Text style={styles.detail}>
              Payment: {order.paymentMethod}
            </Text>

            <Text style={styles.status}>
              Current status: {order.orderStatus}
            </Text>

            <Text style={styles.sectionTitle}>Update status</Text>

            <View style={styles.statusRow}>
              {statuses.map((status) => (
                <Pressable
                  key={status}
                  style={[
                    styles.statusButton,
                    order.orderStatus === status && styles.selectedStatus,
                  ]}
                  onPress={() => changeStatus(order.id, status)}
                >
                  <Text
                    style={[
                      styles.statusText,
                      order.orderStatus === status &&
                        styles.selectedStatusText,
                    ]}
                  >
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: '#F7F4EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#354332',
    fontSize: 27,
    fontWeight: 'bold',
  },
  description: {
    color: '#766D5E',
    marginTop: 8,
    marginBottom: 16,
  },
  refreshButton: {
    backgroundColor: '#64734D',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 18,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 12,
    marginBottom: 16,
  },
  orderTitle: {
    color: '#354332',
    fontSize: 15,
    fontWeight: 'bold',
  },
  customerName: {
    color: '#354332',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  detail: {
    color: '#766D5E',
    marginTop: 7,
    fontSize: 13,
  },
  sectionTitle: {
    color: '#354332',
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  itemText: {
    color: '#766D5E',
  },
  total: {
    color: '#64734D',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 15,
  },
  status: {
    color: '#64734D',
    fontWeight: 'bold',
    marginTop: 12,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    backgroundColor: '#E4E0D3',
    padding: 9,
    borderRadius: 7,
  },
  selectedStatus: {
    backgroundColor: '#354332',
  },
  statusText: {
    color: '#354332',
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectedStatusText: {
    color: '#FFFFFF',
  },
});
