import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import type { RootStackParamList } from '../types/Navigation';
import { AuthContext } from '../context/AuthContext';
import { db } from '../firebase/firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminDashboard'>;

type RestaurantDetails = {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
};

type OrderRecord = {
  orderStatus?: string;
  items?: {
    foodName?: string;
    quantity?: number;
  }[];
};

const emptyRestaurant: RestaurantDetails = {
  name: 'The Olive Table',
  address: '',
  phone: '',
  email: '',
  description: '',
};

export default function AdminDashboardScreen({ navigation }: Props) {
  const { isAdmin, loading } = useContext(AuthContext);

  const [restaurant, setRestaurant] =
    useState<RestaurantDetails>(emptyRestaurant);

  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({
    Pending: 0,
    Preparing: 0,
    Ready: 0,
    Delivered: 0,
    Cancelled: 0,
  });

  const [popularMeals, setPopularMeals] = useState<[string, number][]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) {
      navigation.replace('Home');
    }
  }, [loading, isAdmin, navigation]);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    async function loadDashboard() {
      try {
        const restaurantDocument = await getDoc(
          doc(db, 'restaurant', 'details')
        );

        if (restaurantDocument.exists()) {
          setRestaurant({
            ...emptyRestaurant,
            ...restaurantDocument.data(),
          } as RestaurantDetails);
        }

        const orderSnapshot = await getDocs(collection(db, 'orders'));

        const newStatusCounts: Record<string, number> = {
          Pending: 0,
          Preparing: 0,
          Ready: 0,
          Delivered: 0,
          Cancelled: 0,
        };

        const mealCounts: Record<string, number> = {};

        orderSnapshot.forEach((orderDocument) => {
          const order = orderDocument.data() as OrderRecord;
          const status = order.orderStatus || 'Pending';

          if (newStatusCounts[status] !== undefined) {
            newStatusCounts[status] += 1;
          }

          (order.items || []).forEach((item) => {
            const mealName = item.foodName || 'Unknown meal';
            const quantity = item.quantity || 0;

            mealCounts[mealName] = (mealCounts[mealName] || 0) + quantity;
          });
        });

        setStatusCounts(newStatusCounts);

        setPopularMeals(
          Object.entries(mealCounts)
            .sort((first, second) => second[1] - first[1])
            .slice(0, 5)
        );
      } catch (error) {
        console.log('Dashboard loading error:', error);
        Alert.alert(
          'Dashboard error',
          'Some dashboard information could not be loaded.'
        );
      } finally {
        setLoadingData(false);
      }
    }

    loadDashboard();
  }, [isAdmin]);

  async function saveRestaurantDetails() {
    if (
      !restaurant.name.trim() ||
      !restaurant.address.trim() ||
      !restaurant.phone.trim() ||
      !restaurant.email.trim()
    ) {
      Alert.alert(
        'Missing information',
        'Please complete the restaurant name, address, phone and email.'
      );
      return;
    }

    try {
      setSaving(true);

      await setDoc(
        doc(db, 'restaurant', 'details'),
        {
          name: restaurant.name.trim(),
          address: restaurant.address.trim(),
          phone: restaurant.phone.trim(),
          email: restaurant.email.trim(),
          description: restaurant.description.trim(),
        },
        { merge: true }
      );

      Alert.alert('Saved', 'Restaurant information has been updated.');
    } catch (error) {
      console.log('Restaurant details error:', error);
      Alert.alert(
        'Save failed',
        'Restaurant information could not be saved.'
      );
    } finally {
      setSaving(false);
    }
  }

  function updateRestaurantField(
    field: keyof RestaurantDetails,
    value: string
  ) {
    setRestaurant((current) => ({
      ...current,
      [field]: value,
    }));
  }

  if (loading || !isAdmin) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#64734D" />
        <Text style={styles.description}>
          Checking administrator access...
        </Text>
      </View>
    );
  }

  const maximumStatusCount = Math.max(
    ...Object.values(statusCounts),
    1
  );

  const maximumMealCount = Math.max(
    ...popularMeals.map((meal) => meal[1]),
    1
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.heading}>THE OLIVE TABLE</Text>
      <Text style={styles.title}>Admin Dashboard</Text>

      <Text style={styles.description}>
        Manage your restaurant, menu and customer orders.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Restaurant Information</Text>
        <Text style={styles.cardDescription}>
          Update the restaurant's contact and business details.
        </Text>

        <Text style={styles.label}>Restaurant name</Text>
        <TextInput
          style={styles.input}
          value={restaurant.name}
          onChangeText={(value) => updateRestaurantField('name', value)}
          placeholder="Restaurant name"
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          value={restaurant.address}
          onChangeText={(value) => updateRestaurantField('address', value)}
          placeholder="Restaurant address"
        />

        <Text style={styles.label}>Phone number</Text>
        <TextInput
          style={styles.input}
          value={restaurant.phone}
          onChangeText={(value) => updateRestaurantField('phone', value)}
          placeholder="Restaurant phone number"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Email address</Text>
        <TextInput
          style={styles.input}
          value={restaurant.email}
          onChangeText={(value) => updateRestaurantField('email', value)}
          placeholder="Restaurant email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          value={restaurant.description}
          onChangeText={(value) =>
            updateRestaurantField('description', value)
          }
          placeholder="About the restaurant"
          multiline
        />

        <Pressable
          style={[styles.button, saving && styles.disabledButton]}
          onPress={saveRestaurantDetails}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? 'Saving...' : 'Save Restaurant Details'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order Status Overview</Text>
        <Text style={styles.cardDescription}>
          Number of orders in each status.
        </Text>

        {loadingData ? (
          <ActivityIndicator color="#64734D" />
        ) : (
          Object.entries(statusCounts).map(([status, count]) => (
            <View key={status} style={styles.chartItem}>
              <View style={styles.chartLabelRow}>
                <Text style={styles.chartLabel}>{status}</Text>
                <Text style={styles.chartValue}>{count}</Text>
              </View>

              <View style={styles.barBackground}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${(count / maximumStatusCount) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Popular Meals</Text>
        <Text style={styles.cardDescription}>
          Meals ordered most often, based on item quantities.
        </Text>

        {loadingData ? (
          <ActivityIndicator color="#64734D" />
        ) : popularMeals.length === 0 ? (
          <Text style={styles.emptyText}>
            No meal orders are available yet.
          </Text>
        ) : (
          popularMeals.map(([mealName, count]) => (
            <View key={mealName} style={styles.chartItem}>
              <View style={styles.chartLabelRow}>
                <Text style={styles.chartLabel}>{mealName}</Text>
                <Text style={styles.chartValue}>{count}</Text>
              </View>

              <View style={styles.barBackground}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${(count / maximumMealCount) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Food Management</Text>

        <Text style={styles.cardDescription}>
          Add new meals, update existing menu items and remove unavailable food.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('AdminFood')}
        >
          <Text style={styles.buttonText}>Manage Food Menu</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Customer Orders</Text>

        <Text style={styles.cardDescription}>
          View orders and update their progress.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('AdminOrders')}
        >
          <Text style={styles.buttonText}>Manage Orders</Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.backButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.backText}>Back to Home</Text>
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
    paddingTop: 55,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F7F4EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    color: '#64734D',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 8,
    letterSpacing: 2,
  },
  title: {
    color: '#354332',
    fontWeight: 'bold',
    fontSize: 28,
  },
  description: {
    color: '#766D5E',
    marginTop: 8,
    lineHeight: 21,
    marginBottom: 22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  cardTitle: {
    color: '#354332',
    fontSize: 19,
    fontWeight: 'bold',
  },
  cardDescription: {
    color: '#766D5E',
    marginTop: 8,
    marginBottom: 12,
    lineHeight: 21,
  },
  label: {
    color: '#354332',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 13,
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F7F4EC',
    borderWidth: 1,
    borderColor: '#D9D3C5',
    borderRadius: 9,
    padding: 12,
    color: '#354332',
    fontSize: 14,
  },
  descriptionInput: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#354332',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 18,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  chartItem: {
    marginTop: 15,
  },
  chartLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  chartLabel: {
    color: '#354332',
    fontSize: 14,
    flex: 1,
  },
  chartValue: {
    color: '#64734D',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  barBackground: {
    height: 12,
    backgroundColor: '#E4E0D3',
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: 12,
    backgroundColor: '#64734D',
    borderRadius: 8,
  },
  emptyText: {
    color: '#766D5E',
    marginTop: 12,
  },
  backButton: {
    alignItems: 'center',
    padding: 15,
  },
  backText: {
    color: '#64734D',
    fontWeight: 'bold',
  },
});