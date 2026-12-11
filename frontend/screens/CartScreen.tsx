import { useContext } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Navigation';
import { CartContext } from '../context/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export default function CartScreen({ navigation }: Props) {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useContext(CartContext);

  const total = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  function confirmClearCart() {
    Alert.alert(
      'Clear cart',
      'Are you sure you want to remove everything?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearCart },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.navigate('Home')}>
        <Text style={styles.backText}>← Back to menu</Text>
      </Pressable>

      <Text style={styles.title}>Your Cart</Text>

      {cartItems.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.description}>
            Choose something delicious from our menu.
          </Text>

          <Pressable
            style={styles.mainButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.buttonText}>Browse menu</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.cartCard}>
              <Text style={styles.foodName}>{item.food.name}</Text>

              <Text style={styles.description}>
                {item.food.description}
              </Text>

              {item.selectedSides.length > 0 && (
                <Text style={styles.customisation}>
                  Sides: {item.selectedSides.join(', ')}
                </Text>
              )}

              {item.selectedDrink !== 'No drink' && (
                <Text style={styles.customisation}>
                  Drink: {item.selectedDrink}
                </Text>
              )}

              {item.selectedExtras.length > 0 && (
                <Text style={styles.customisation}>
                  Extras: {item.selectedExtras.join(', ')}
                </Text>
              )}

              {item.removedIngredients.length > 0 && (
                <Text style={styles.customisation}>
                  Removed: {item.removedIngredients.join(', ')}
                </Text>
              )}

              <View style={styles.quantityRow}>
                <View style={styles.quantityControls}>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Text style={styles.quantityText}>−</Text>
                  </Pressable>

                  <Text style={styles.quantityNumber}>{item.quantity}</Text>

                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Text style={styles.quantityText}>+</Text>
                  </Pressable>
                </View>

                <Text style={styles.price}>
                  R{(item.unitPrice * item.quantity).toFixed(2)}
                </Text>
              </View>

              <View style={styles.actionRow}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('FoodDetails', {
                      food: item.food,
                      editItem: item,
                    })
                  }
                >
                  <Text style={styles.editText}>Edit item</Text>
                </Pressable>

                <Pressable onPress={() => removeFromCart(item.id)}>
                  <Text style={styles.removeText}>Remove item</Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Order summary</Text>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalPrice}>R{total.toFixed(2)}</Text>
            </View>

            <Pressable
              style={styles.mainButton}
              onPress={() => navigation.navigate('Checkout')}
            >
              <Text style={styles.buttonText}>Continue to checkout</Text>
            </Pressable>

            <Pressable onPress={confirmClearCart}>
              <Text style={styles.clearText}>Clear cart</Text>
            </Pressable>
          </View>
        </>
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
  backText: {
    color: '#64734D',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    color: '#354332',
    fontWeight: 'bold',
    marginBottom: 18,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 12,
  },
  emptyTitle: {
    color: '#354332',
    fontSize: 19,
    fontWeight: 'bold',
  },
  description: {
    color: '#766D5E',
    marginTop: 7,
    lineHeight: 20,
  },
  cartCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
  },
  foodName: {
    color: '#354332',
    fontSize: 18,
    fontWeight: 'bold',
  },
  customisation: {
    color: '#766D5E',
    fontSize: 13,
    marginTop: 6,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#E4E0D3',
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    color: '#354332',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityNumber: {
    color: '#354332',
    fontWeight: 'bold',
    marginHorizontal: 15,
  },
  price: {
    color: '#64734D',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  editText: {
    color: '#64734D',
    fontWeight: 'bold',
  },
  removeText: {
    color: '#A34E40',
    fontWeight: 'bold',
  },
  summary: {
    backgroundColor: '#E9E4D7',
    padding: 18,
    borderRadius: 12,
    marginTop: 8,
  },
  summaryTitle: {
    color: '#354332',
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  totalLabel: {
    color: '#354332',
    fontSize: 17,
    fontWeight: 'bold',
  },
  totalPrice: {
    color: '#64734D',
    fontSize: 19,
    fontWeight: 'bold',
  },
  mainButton: {
    backgroundColor: '#354332',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  clearText: {
    color: '#A34E40',
    textAlign: 'center',
    marginTop: 17,
    fontWeight: 'bold',
  },
});