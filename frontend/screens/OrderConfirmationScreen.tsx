
import {
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../types/Navigation';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'OrderConfirmation'
>;

export default function OrderConfirmationScreen({ route, navigation }: Props) {
  const { orderId, total } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.confirmationCircle}>
        <Text style={styles.checkmark}>✓</Text>
      </View>

      <Text style={styles.title}>Order received!</Text>

      <Text style={styles.description}>
        Thank you for ordering from The Olive Table. Your order has been saved.
      </Text>

      <View style={styles.orderBox}>
        <Text style={styles.label}>Order reference</Text>
        <Text style={styles.orderId}>{orderId}</Text>

        <Text style={styles.label}>Order total</Text>
        <Text style={styles.total}>R{total.toFixed(2)}</Text>

        <Text style={styles.pending}>Order status: Pending</Text>
      </View>

      <Pressable
        style={styles.mainButton}
        onPress={() => navigation.replace('OrderHistory')}
      >
        <Text style={styles.buttonText}>View my orders</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.secondaryText}>Back to menu</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EC',
    justifyContent: 'center',
    padding: 24,
  },
  confirmationCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#E4E0D3',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  checkmark: {
    fontSize: 42,
    color: '#354332',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#354332',
    textAlign: 'center',
  },
  description: {
    color: '#766D5E',
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 25,
  },
  orderBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
  },
  label: {
    color: '#766D5E',
    fontSize: 13,
    marginTop: 10,
  },
  orderId: {
    color: '#354332',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 5,
  },
  total: {
    color: '#64734D',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 5,
  },
  pending: {
    color: '#766D5E',
    marginTop: 18,
    fontWeight: 'bold',
  },
  mainButton: {
    backgroundColor: '#354332',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    padding: 15,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#64734D',
    fontWeight: 'bold',
  },
});
