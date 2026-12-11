import { useContext, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  Pressable,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Navigation';
import { CartContext } from '../context/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'FoodDetails'>;

export default function FoodDetailsScreen({ route, navigation }: Props) {
  const food = route.params.food;
  const editingItem = route.params.editItem;

  const { addToCart, updateCartItem } = useContext(CartContext);

  const [selectedSides, setSelectedSides] = useState<string[]>(
    editingItem?.selectedSides || []
  );

  const [selectedDrink, setSelectedDrink] = useState(
    editingItem?.selectedDrink || 'No drink'
  );

  const [selectedExtras, setSelectedExtras] = useState<string[]>(
    editingItem?.selectedExtras || []
  );

  const [removedIngredients, setRemovedIngredients] = useState<string[]>(
    editingItem?.removedIngredients || []
  );

  const [quantity, setQuantity] = useState(
    editingItem?.quantity || 1
  );

  const sides = ['Chips', 'Side salad', 'Vegetables', 'Rice'];

  const drinks = [
    { name: 'No drink', price: 0 },
    { name: 'Water', price: 0 },
    { name: 'Lemonade', price: 18 },
    { name: 'Iced tea', price: 22 },
  ];

  const extras = [
    { name: 'Extra cheese', price: 15 },
    { name: 'Avocado', price: 20 },
    { name: 'Extra sauce', price: 10 },
  ];

  const ingredients = [
    'Fresh herbs',
    'Parmesan',
    'Seasonal vegetables',
  ];

  const basePrice = Number(
    food.price.replace('R', '').replace(',', '')
  );

  const extrasPrice = selectedExtras.reduce((total, extraName) => {
    const extra = extras.find((item) => item.name === extraName);
    return total + (extra ? extra.price : 0);
  }, 0);

  const drinkPrice =
    drinks.find((drink) => drink.name === selectedDrink)?.price || 0;

  const unitPrice = basePrice + extrasPrice + drinkPrice;
  const totalPrice = unitPrice * quantity;

  function selectSide(side: string) {
    if (selectedSides.includes(side)) {
      setSelectedSides(
        selectedSides.filter((item) => item !== side)
      );
    } else if (selectedSides.length < 2) {
      setSelectedSides([...selectedSides, side]);
    } else {
      Alert.alert('Side limit', 'You can choose up to two sides.');
    }
  }

  function selectExtra(extra: string) {
    if (selectedExtras.includes(extra)) {
      setSelectedExtras(
        selectedExtras.filter((item) => item !== extra)
      );
    } else {
      setSelectedExtras([...selectedExtras, extra]);
    }
  }

  function removeIngredient(ingredient: string) {
    if (removedIngredients.includes(ingredient)) {
      setRemovedIngredients(
        removedIngredients.filter((item) => item !== ingredient)
      );
    } else {
      setRemovedIngredients([...removedIngredients, ingredient]);
    }
  }

  function handleAddToCart() {
    const cartItem = {
      id: editingItem ? editingItem.id : Date.now().toString(),
      food,
      quantity,
      selectedSides,
      selectedDrink,
      selectedExtras,
      removedIngredients,
      unitPrice,
    };

    if (editingItem) {
      updateCartItem(cartItem);

      Alert.alert(
        'Cart updated',
        `${food.name} has been updated in your cart.`,
        [
          {
            text: 'Return to cart',
            onPress: () => navigation.navigate('Cart'),
          },
        ]
      );
    } else {
      addToCart(cartItem);

      Alert.alert(
        'Added to cart',
        `${food.name} has been added to your cart.`,
        [
          {
            text: 'Continue shopping',
            onPress: () => navigation.navigate('Home'),
          },
          {
            text: 'View cart',
            onPress: () => navigation.navigate('Cart'),
          },
        ]
      );
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>
            {editingItem ? '← Back to cart' : '← Back to menu'}
          </Text>
        </Pressable>

        <Image
          source={food.image}
          style={styles.foodImage}
          resizeMode="cover"
        />

        <View style={styles.foodInformation}>
          <Text style={styles.foodName}>{food.name}</Text>
          <Text style={styles.foodPrice}>{food.price}</Text>

          <Text style={styles.descriptionHeading}>About this dish</Text>
          <Text style={styles.description}>{food.description}</Text>

          <Text style={styles.category}>
            Category: {food.category}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose your sides</Text>
            <Text style={styles.helperText}>Choose up to two sides.</Text>

            {sides.map((side) => (
              <Pressable
                key={side}
                style={styles.optionRow}
                onPress={() => selectSide(side)}
              >
                <Text style={styles.optionText}>{side}</Text>
                <Text style={styles.optionStatus}>
                  {selectedSides.includes(side) ? '✓ Selected' : 'Select'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose a drink</Text>

            {drinks.map((drink) => (
              <Pressable
                key={drink.name}
                style={styles.optionRow}
                onPress={() => setSelectedDrink(drink.name)}
              >
                <Text style={styles.optionText}>{drink.name}</Text>
                <Text style={styles.optionStatus}>
                  {drink.price === 0 ? 'Included' : `+ R${drink.price}.00`}
                  {selectedDrink === drink.name ? '  ✓' : ''}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add something extra</Text>

            {extras.map((extra) => (
              <Pressable
                key={extra.name}
                style={styles.optionRow}
                onPress={() => selectExtra(extra.name)}
              >
                <Text style={styles.optionText}>{extra.name}</Text>
                <Text style={styles.optionStatus}>
                  + R{extra.price}.00
                  {selectedExtras.includes(extra.name) ? '  ✓' : ''}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Remove ingredients</Text>
            <Text style={styles.helperText}>
              Select anything you would like removed.
            </Text>

            {ingredients.map((ingredient) => (
              <Pressable
                key={ingredient}
                style={styles.optionRow}
                onPress={() => removeIngredient(ingredient)}
              >
                <Text style={styles.optionText}>{ingredient}</Text>
                <Text style={styles.optionStatus}>
                  {removedIngredients.includes(ingredient)
                    ? '✓ Remove'
                    : 'Keep'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantity</Text>

            <View style={styles.quantityRow}>
              <Pressable
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </Pressable>

              <Text style={styles.quantityText}>{quantity}</Text>

              <Pressable
                style={styles.quantityButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Estimated total</Text>
            <Text style={styles.totalPrice}>
              R{totalPrice.toFixed(2)}
            </Text>
            <Text style={styles.helperText}>
              Includes your selected extras, drink and quantity.
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={handleAddToCart}
          >
            <Text style={styles.addButtonText}>
              {editingItem ? 'Save Changes' : 'Add to Cart'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EC',
  },
  backButton: {
    padding: 20,
    paddingTop: 55,
  },
  backText: {
    fontSize: 16,
    color: '#354332',
    fontWeight: 'bold',
  },
  foodImage: {
    width: '100%',
    height: 280,
  },
  foodInformation: {
    padding: 25,
  },
  foodName: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#354332',
  },
  foodPrice: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#64734D',
    marginTop: 12,
  },
  descriptionHeading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 25,
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: '#766D5E',
    lineHeight: 24,
  },
  category: {
    fontSize: 14,
    color: '#766D5E',
    marginTop: 12,
  },
  section: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 10,
  },
  helperText: {
    fontSize: 13,
    color: '#766D5E',
    marginBottom: 10,
  },
  optionRow: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 15,
    color: '#354332',
  },
  optionStatus: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64734D',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  quantityButton: {
    backgroundColor: '#354332',
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#354332',
  },
  totalSection: {
    backgroundColor: '#E9E4D7',
    padding: 20,
    borderRadius: 12,
    marginTop: 30,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
    color: '#354332',
  },
  totalPrice: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 8,
  },
  addButton: {
    backgroundColor: '#354332',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});