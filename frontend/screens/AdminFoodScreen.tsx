
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from 'react-native';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
};

const categories = ['Starters', 'Mains', 'Desserts'];

export default function AdminFoodScreen() {
  const [foods, setFoods] = useState<MenuItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Mains');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadFoods() {
    try {
      const result = await getDocs(collection(db, 'menu'));

      const menuItems = result.docs.map((foodDocument) => ({
        id: foodDocument.id,
        ...foodDocument.data(),
      })) as MenuItem[];

      setFoods(menuItems);
    } catch (error) {
      console.log('Could not load menu:', error);
      Alert.alert('Error', 'Could not load the food menu.');
    }
  }

  useEffect(() => {
    loadFoods();
  }, []);

  function clearForm() {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('Mains');
    setEditingId(null);
  }

  async function saveFood() {
    if (!name.trim() || !description.trim() || !price.trim()) {
      Alert.alert('Missing information', 'Please complete all food details.');
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      Alert.alert('Invalid price', 'Enter a valid price greater than zero.');
      return;
    }

    const foodDetails = {
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category,
    };

    try {
      setLoading(true);

      if (editingId) {
        await updateDoc(doc(db, 'menu', editingId), foodDetails);
        Alert.alert('Updated', 'Food item updated successfully.');
      } else {
        await addDoc(collection(db, 'menu'), {
          ...foodDetails,
          createdAt: new Date(),
        });
        Alert.alert('Added', 'Food item added successfully.');
      }

      clearForm();
      await loadFoods();
    } catch (error) {
      console.log('Could not save food:', error);
      Alert.alert('Error', 'Could not save the food item.');
    } finally {
      setLoading(false);
    }
  }

  function editFood(food: MenuItem) {
    setEditingId(food.id);
    setName(food.name);
    setDescription(food.description);
    setPrice(String(food.price));
    setCategory(food.category);
  }

  function confirmDelete(food: MenuItem) {
    Alert.alert(
      'Delete food item',
      `Are you sure you want to delete ${food.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteFood(food.id),
        },
      ]
    );
  }

  async function deleteFood(id: string) {
    try {
      await deleteDoc(doc(db, 'menu', id));
      await loadFoods();
      Alert.alert('Deleted', 'Food item deleted successfully.');
    } catch (error) {
      console.log('Could not delete food:', error);
      Alert.alert('Error', 'Could not delete the food item.');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Food Management</Text>
      <Text style={styles.description}>
        Add and manage the restaurant menu.
      </Text>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>
          {editingId ? 'Edit Food Item' : 'Add New Food'}
        </Text>

        <Text style={styles.label}>Food name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter food name"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Enter food description"
          multiline
        />

        <Text style={styles.label}>Price (R)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="Enter price"
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Category</Text>

        <View style={styles.categoryRow}>
          {categories.map((item) => (
            <Pressable
              key={item}
              style={[
                styles.categoryButton,
                category === item && styles.selectedCategory,
              ]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.selectedCategoryText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[styles.mainButton, loading && styles.disabledButton]}
          onPress={saveFood}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading
              ? 'Saving...'
              : editingId
                ? 'Update Food'
                : 'Add Food'}
          </Text>
        </Pressable>

        {editingId && (
          <Pressable style={styles.cancelButton} onPress={clearForm}>
            <Text style={styles.cancelText}>Cancel editing</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.sectionTitle}>Current Menu</Text>

      {foods.length === 0 ? (
        <Text style={styles.emptyText}>
          No food items have been added yet.
        </Text>
      ) : (
        foods.map((food) => (
          <View key={food.id} style={styles.foodCard}>
            <View style={styles.foodDetails}>
              <Text style={styles.foodName}>{food.name}</Text>
              <Text style={styles.foodDescription}>{food.description}</Text>
              <Text style={styles.foodCategory}>{food.category}</Text>
              <Text style={styles.foodPrice}>
                R{Number(food.price).toFixed(2)}
              </Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                style={styles.editButton}
                onPress={() => editFood(food)}
              >
                <Text style={styles.buttonText}>Edit</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={() => confirmDelete(food)}
              >
                <Text style={styles.buttonText}>Delete</Text>
              </Pressable>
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
  title: {
    color: '#354332',
    fontSize: 27,
    fontWeight: 'bold',
  },
  description: {
    color: '#766D5E',
    marginTop: 7,
    marginBottom: 20,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 12,
    marginBottom: 25,
  },
  sectionTitle: {
    color: '#354332',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  label: {
    color: '#354332',
    fontWeight: 'bold',
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F7F4EC',
    borderRadius: 8,
    padding: 13,
    color: '#354332',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    backgroundColor: '#E4E0D3',
    padding: 10,
    borderRadius: 8,
  },
  selectedCategory: {
    backgroundColor: '#354332',
  },
  categoryText: {
    color: '#354332',
    fontWeight: 'bold',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  mainButton: {
    backgroundColor: '#354332',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#766D5E',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#766D5E',
    marginTop: 10,
  },
  foodCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  foodDetails: {
    marginBottom: 14,
  },
  foodName: {
    color: '#354332',
    fontSize: 17,
    fontWeight: 'bold',
  },
  foodDescription: {
    color: '#766D5E',
    marginTop: 5,
  },
  foodCategory: {
    color: '#64734D',
    marginTop: 8,
    fontWeight: 'bold',
  },
  foodPrice: {
    color: '#354332',
    fontWeight: 'bold',
    marginTop: 7,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#64734D',
    padding: 11,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#A34E40',
    padding: 11,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
});
