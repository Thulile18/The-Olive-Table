
import { useContext, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

import type { RootStackParamList } from '../types/Navigation';
import { AuthContext } from '../context/AuthContext';
import { db } from '../firebase/firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderHistory'>;

type Order = {
  id: string;
  total: number;
  orderStatus: string;
  paymentMethod: string;
  deliveryAddress: string;
  createdAt: any;
  items: {
    foodName: string;
    quantity: number;
    itemTotal: number;
  }[];
};

const orderStages = [
  'pending',
  'preparing',
  'ready',
  'delivered',
];

const stageLabels = [
  'Order received',
  'Preparing',
  'Ready for collection',
  'Delivered',
];

export default function OrderHistoryScreen({ navigation }: Props) {
  const { user } = useContext(AuthContext);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const ordersQuery = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid)
        );

        const result = await getDocs(ordersQuery);

        const customerOrders = result.docs.map((orderDocument) => ({
          id: orderDocument.id,
          ...orderDocument.data(),
        })) as Order[];

        customerOrders.sort((first, second) => {
          const firstDate = first.createdAt?.toMillis?.() || 0;
          const secondDate = second.createdAt?.toMillis?.() || 0;

          return secondDate - firstDate;
        });

        setOrders(customerOrders);
      } catch (error) {
        console.log('Could not load orders:', error);
        Alert.alert('Error', 'Could not load your order history.');
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [user]);

  function formatDate(createdAt: any) {
    if (!createdAt?.toDate) {
      return 'Date unavailable';
    }

    return createdAt.toDate().toLocaleString();
  }

  function formatStatus(status: string) {
    if (!status) {
      return 'Pending';
    }

    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  }

  function renderOrderProgress(status: string) {
    const currentStatus = (status || 'pending').toLowerCase();

    if (currentStatus === 'cancelled') {
      return (
        <View style={styles.cancelledBox}>
          <Text style={styles.cancelledText}>Order cancelled</Text>
          <Text style={styles.progressDescription}>
            This order is no longer being prepared.
          </Text>
        </View>
      );
    }

    const currentStage = orderStages.indexOf(currentStatus);

    return (
      <View style={styles.progressBox}>
        <Text style={styles.progressTitle}>Order progress</Text>

        {orderStages.map((stage, index) => {
          const completed = currentStage >= index;
          const isCurrent = currentStage === index;

          return (
            <View key={stage} style={styles.progressRow}>
              <View style={styles.progressIndicator}>
                <View
                  style={[
                    styles.progressCircle,
                    completed && styles.progressCircleActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.progressNumber,
                      completed && styles.progressNumberActive,
                    ]}
                  >
                    {completed ? '✓' : index + 1}
                  </Text>
                </View>

                {index !== orderStages.length - 1 && (
                  <View
                    style={[
                      styles.progressLine,
                      currentStage > index && styles.progressLineActive,
                    ]}
                  />
                )}
              </View>

              <View style={styles.progressTextContainer}>
                <Text
                  style={[
                    styles.progressLabel,
                    completed && styles.progressLabelActive,
                  ]}
                >
                  {stageLabels[index]}
                </Text>

                {isCurrent && (
                  <Text style={styles.currentStage}>
                    Current status
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        {currentStage === -1 && (
          <Text style={styles.progressDescription}>
            Current status: {formatStatus(status)}. Waiting for an update.
          </Text>
        )}
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Login required</Text>
        <Text style={styles.description}>
          Please log in to view your orders.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </Pressable>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#64734D" />
        <Text style={styles.description}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <Text style={styles.title}>My Orders</Text>
      <Text style={styles.description}>
        Follow the progress of your orders from The Olive Table.
      </Text>

      {orders.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.description}>
            Your orders will appear here after you place one.
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.buttonText}>Browse menu</Text>
          </Pressable>
        </View>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <Text style={styles.orderReference}>
              Order #{order.id}
            </Text>

            <Text style={styles.orderDate}>
              {formatDate(order.createdAt)}
            </Text>

            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>
                {formatStatus(order.orderStatus)}
              </Text>
            </View>

            {renderOrderProgress(order.orderStatus)}

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>Your items</Text>

            {order.items?.map((item, index) => (
              <View key={`${order.id}-${index}`} style={styles.itemRow}>
                <Text style={styles.itemName}>
                  {item.foodName} × {item.quantity}
                </Text>
                <Text style={styles.itemPrice}>
                  R{Number(item.itemTotal).toFixed(2)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.itemRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalPrice}>
                R{Number(order.total).toFixed(2)}
              </Text>
            </View>

            <Text style={styles.orderDate}>
              Payment: {order.paymentMethod}
            </Text>

            <Text style={styles.orderDate}>
              Delivery: {order.deliveryAddress}
            </Text>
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
    padding: 22,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: '#F7F4EC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  backText: {
    color: '#64734D',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  title: {
    color: '#354332',
    fontSize: 27,
    fontWeight: 'bold',
  },
  description: {
    color: '#766D5E',
    marginTop: 8,
    lineHeight: 21,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginTop: 25,
  },
  emptyTitle: {
    color: '#354332',
    fontSize: 18,
    fontWeight: 'bold',
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 12,
    marginTop: 18,
  },
  orderReference: {
    color: '#354332',
    fontWeight: 'bold',
    fontSize: 15,
  },
  orderDate: {
    color: '#766D5E',
    fontSize: 12,
    marginTop: 7,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8EDDF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  statusBadgeText: {
    color: '#354332',
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressBox: {
    backgroundColor: '#F7F8F3',
    padding: 14,
    borderRadius: 10,
    marginTop: 17,
  },
  progressTitle: {
    color: '#354332',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  progressRow: {
    flexDirection: 'row',
    minHeight: 49,
  },
  progressIndicator: {
    alignItems: 'center',
    width: 30,
  },
  progressCircle: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#C9CBBF',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  progressCircleActive: {
    backgroundColor: '#64734D',
    borderColor: '#64734D',
  },
  progressNumber: {
    color: '#766D5E',
    fontSize: 11,
    fontWeight: 'bold',
  },
  progressNumberActive: {
    color: '#FFFFFF',
  },
  progressLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#DADDD1',
  },
  progressLineActive: {
    backgroundColor: '#64734D',
  },
  progressTextContainer: {
    marginLeft: 12,
    paddingTop: 3,
  },
  progressLabel: {
    color: '#8A887E',
    fontSize: 13,
  },
  progressLabelActive: {
    color: '#354332',
    fontWeight: 'bold',
  },
  currentStage: {
    color: '#64734D',
    fontSize: 11,
    marginTop: 3,
  },
  progressDescription: {
    color: '#766D5E',
    fontSize: 12,
    marginTop: 10,
  },
  cancelledBox: {
    backgroundColor: '#F9EAEA',
    padding: 14,
    borderRadius: 10,
    marginTop: 17,
  },
  cancelledText: {
    color: '#A33B32',
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#354332',
    fontWeight: 'bold',
    marginTop: 5,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 13,
  },
  itemName: {
    color: '#354332',
    flex: 1,
  },
  itemPrice: {
    color: '#64734D',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E9E4D7',
    marginTop: 15,
    marginBottom: 12,
  },
  totalLabel: {
    color: '#354332',
    fontWeight: 'bold',
  },
  totalPrice: {
    color: '#64734D',
    fontWeight: 'bold',
    fontSize: 17,
  },
  button: {
    backgroundColor: '#354332',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
