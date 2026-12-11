
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { RootStackParamList } from '../types/Navigation';
import { CartContext } from '../context/CartContext';
import type { CartContextType } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { db } from '../firebase/firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export default function CheckoutScreen({ navigation }: Props) {
  const { cartItems, clearCart } = useContext(
    CartContext
  ) as CartContextType;

  const { user, profile, loading } = useContext(AuthContext);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on delivery');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setAddress(profile.address);
    }
  }, [profile]);

  const total = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const hasSavedCard = Boolean(profile?.cardLastFour);

  const savedCardLabel = hasSavedCard
    ? `Test card ending in ${profile?.cardLastFour}`
    : '';

  async function placeOrder() {
    if (!user) {
      Alert.alert('Login required', 'Please log in before placing an order.');
      navigation.navigate('Login');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Your cart is empty', 'Add food before checking out.');
      navigation.navigate('Home');
      return;
    }

    if (!address.trim()) {
      Alert.alert(
        'Delivery address required',
        'Please enter your delivery address.'
      );
      return;
    }

    if (paymentMethod === 'Card' && !hasSavedCard) {
      Alert.alert(
        'No saved card',
        'Please add test card details in your profile or choose cash on delivery.'
      );
      return;
    }

    try {
      setSaving(true);

      const orderItems = cartItems.map((item) => ({
        foodName: item.food.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        selectedSides: item.selectedSides,
        selectedDrink: item.selectedDrink,
        selectedExtras: item.selectedExtras,
        removedIngredients: item.removedIngredients,
        itemTotal: item.unitPrice * item.quantity,
      }));

      const selectedPaymentMethod =
        paymentMethod === 'Card' ? savedCardLabel : paymentMethod;

      const order = await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        customerName: profile
          ? `${profile.name} ${profile.surname}`
          : user.email || 'Customer',
        customerEmail: user.email || '',
        customerPhone: profile?.phone || '',
        deliveryAddress: address.trim(),
        items: orderItems,
        total,
        paymentMethod: selectedPaymentMethod,
        paymentStatus: 'Not processed',
        orderStatus: 'Pending',
        createdAt: serverTimestamp(),
      });

      clearCart();

      navigation.replace('OrderConfirmation', {
        orderId: order.id,
        total,
      });
    } catch (error) {
      console.log('Order error:', error);
      Alert.alert(
        'Order failed',
        'Your order could not be saved. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading your details...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Login required</Text>
        <Text style={styles.description}>
          You need an account to place an order.
        </Text>

        <Pressable
          style={styles.mainButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back to cart</Text>
      </Pressable>

      <Text style={styles.title}>Checkout</Text>
      <Text style={styles.description}>
        Confirm your delivery details and review your order.
      </Text>

      <Text style={styles.sectionTitle}>Delivery address</Text>

      <TextInput
        style={styles.addressInput}
        value={address}
        onChangeText={setAddress}
        placeholder="Enter your delivery address"
        multiline
      />

      <Text style={styles.sectionTitle}>Payment method</Text>

      <Pressable
        style={styles.paymentOption}
        onPress={() => setPaymentMethod('Cash on delivery')}
      >
        <View style={styles.radioOuter}>
          {paymentMethod === 'Cash on delivery' && (
            <View style={styles.radioInner} />
          )}
        </View>
        <Text style={styles.paymentText}>Cash on delivery</Text>
      </Pressable>

      {hasSavedCard && (
        <Pressable
          style={styles.paymentOption}
          onPress={() => setPaymentMethod('Card')}
        >
          <View style={styles.radioOuter}>
            {paymentMethod === 'Card' && (
              <View style={styles.radioInner} />
            )}
          </View>

          <View style={styles.cardDetails}>
            <Text style={styles.paymentText}>{savedCardLabel}</Text>
            <Text style={styles.cardSubtext}>
              {profile?.cardHolderName} · Expires {profile?.cardExpiry}
            </Text>
          </View>
        </Pressable>
      )}

      {!hasSavedCard && (
        <Text style={styles.note}>
          No test card is saved. You can add one in My Profile.
        </Text>
      )}

      <Text style={styles.note}>
        Test card payments are not processed. This order records the selected
        payment method only. No real payment is taken.
      </Text>

      <Text style={styles.sectionTitle}>Order summary</Text>

      {cartItems.map((item) => (
        <View key={item.id} style={styles.orderItem}>
          <View style={styles.itemDetails}>
            <Text style={styles.itemName}>{item.food.name}</Text>
            <Text style={styles.itemQuantity}>
              Quantity: {item.quantity}
            </Text>
          </View>

          <Text style={styles.itemPrice}>
            R{(item.unitPrice * item.quantity).toFixed(2)}
          </Text>
        </View>
      ))}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalPrice}>R{total.toFixed(2)}</Text>
      </View>

      <Pressable
        style={[styles.mainButton, saving && styles.disabledButton]}
        onPress={placeOrder}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving ? 'Placing order...' : 'Place order'}
        </Text>
      </Pressable>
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F4EC',
  },
  backText: {
    color: '#64734D',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#354332',
  },
  description: {
    color: '#766D5E',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 20,
    marginBottom: 12,
  },
  addressInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    minHeight: 85,
    textAlignVertical: 'top',
    color: '#354332',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 9,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#64734D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#64734D',
  },
  paymentText: {
    color: '#354332',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cardDetails: {
    flex: 1,
  },
  cardSubtext: {
    color: '#766D5E',
    fontSize: 12,
    marginTop: 5,
  },
  note: {
    color: '#766D5E',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    color: '#354332',
    fontWeight: 'bold',
    fontSize: 15,
  },
  itemQuantity: {
    color: '#766D5E',
    marginTop: 5,
    fontSize: 13,
  },
  itemPrice: {
    color: '#64734D',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#D9D3C5',
    paddingTop: 18,
    marginTop: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#354332',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#64734D',
  },
  mainButton: {
    backgroundColor: '#354332',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
