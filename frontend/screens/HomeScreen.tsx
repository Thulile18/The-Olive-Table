
import { useContext, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { ImageSourcePropType } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  collection,
  getDocs,
} from 'firebase/firestore';

import FoodCard from '../assets/components/FoodCard';

import type { FoodItem, FoodCategory } from '../types/FoodItem';
import type { RootStackParamList } from '../types/Navigation';

import { AuthContext } from '../context/AuthContext';
import { db } from '../firebase/firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type MenuFilter = FoodCategory | 'All' | 'Favourites';

const categories: FoodCategory[] = [
  'Starters',
  'Mains',
  'Desserts',
];

const foodImages: Record<FoodCategory, ImageSourcePropType> = {
  Starters: require('../assets/food/creamy-pasta.jpg'),
  Mains: require('../assets/food/grilled-chicken.jpg'),
  Desserts: require('../assets/food/creamy-pasta.jpg'),
};

const FAVORITES_STORAGE_KEY = '@olive_table_favorites';

export default function HomeScreen({ navigation }: Props) {
  const { user, isAdmin } = useContext(AuthContext);

  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<MenuFilter>('All');

  const [searchText, setSearchText] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Load saved favourites when the screen opens.
  useEffect(() => {
    let isMounted = true;

    async function loadFavorites() {
      try {
        const savedFavorites = await AsyncStorage.getItem(
          FAVORITES_STORAGE_KEY
        );

        if (isMounted && savedFavorites) {
          const parsedFavorites: unknown = JSON.parse(savedFavorites);

          if (
            Array.isArray(parsedFavorites) &&
            parsedFavorites.every((id) => typeof id === 'string')
          ) {
            setFavoriteIds(parsedFavorites);
          }
        }
      } catch (favoriteError) {
        console.log('Could not load favourites:', favoriteError);
      } finally {
        if (isMounted) {
          setFavoritesLoaded(true);
        }
      }
    }

    loadFavorites();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save favourites whenever the list changes.
  useEffect(() => {
    if (!favoritesLoaded) {
      return;
    }

    async function saveFavorites() {
      try {
        await AsyncStorage.setItem(
          FAVORITES_STORAGE_KEY,
          JSON.stringify(favoriteIds)
        );
      } catch (favoriteError) {
        console.log('Could not save favourites:', favoriteError);
      }
    }

    saveFavorites();
  }, [favoriteIds, favoritesLoaded]);

  // Load menu items from Firestore.
  useEffect(() => {
    let isMounted = true;

    async function loadMenu() {
      try {
        setLoading(true);
        setError(false);

        const menuSnapshot = await getDocs(
          collection(db, 'menu')
        );

        const formattedFoods: FoodItem[] = menuSnapshot.docs
          .map((document) => {
            const item = document.data();

            const name = String(item.name ?? '').trim();
            const priceNumber = Number(item.price);

            if (
              name.length === 0 ||
              !Number.isFinite(priceNumber) ||
              priceNumber < 0
            ) {
              return null;
            }

            const category: FoodCategory =
              categories.includes(item.category as FoodCategory)
                ? (item.category as FoodCategory)
                : 'Mains';

            return {
              id: document.id,
              name,
              description: String(item.description ?? ''),
              price: priceNumber.toFixed(2),
              category,
              image: foodImages[category],
            };
          })
          .filter((food) => food !== null) as FoodItem[];

        if (isMounted) {
          setFoods(formattedFoods);
          setLoading(false);
        }
      } catch (menuError) {
        console.log('Menu loading error:', menuError);

        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    }

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  function toggleFavorite(foodId: string) {
    if (!foodId) {
      return;
    }

    setFavoriteIds((currentFavorites) => {
      if (currentFavorites.includes(foodId)) {
        return currentFavorites.filter((id) => id !== foodId);
      }

      return [...currentFavorites, foodId];
    });
  }

  const displayedFoods = foods.filter((food) => {
    const search = searchText.trim().toLowerCase();

    const matchesCategory =
      selectedCategory === 'All' ||
      selectedCategory === 'Favourites' ||
      food.category === selectedCategory;

    const matchesFavorite =
      selectedCategory !== 'Favourites' ||
      favoriteIds.includes(food.id ?? '');

    const matchesSearch =
      search.length === 0 ||
      food.name.toLowerCase().includes(search) ||
      food.description.toLowerCase().includes(search) ||
      food.category.toLowerCase().includes(search);

    return matchesCategory && matchesFavorite && matchesSearch;
  });

  function openFoodDetails(food: FoodItem) {
    navigation.navigate('FoodDetails', { food });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.restaurantName}>
            The Olive Table
          </Text>

          <Text style={styles.tagline}>
            Good food. Good moments.
          </Text>
        </View>

        <Pressable
          style={styles.cartButton}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartButtonText}>My Cart</Text>
        </Pressable>
      </View>

      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>
          A little taste of something special.
        </Text>

        <Text style={styles.welcomeDescription}>
          Freshly prepared meals made to bring people together.
        </Text>
      </View>

      <View style={styles.menuHeading}>
        <Text style={styles.sectionTitle}>Our Menu</Text>

        <Text style={styles.menuSubtitle}>
          Find something you'll love.
        </Text>
      </View>

      {/* Food Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search meals, ingredients..."
          placeholderTextColor="#8B877D"
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        {searchText.length > 0 && (
          <Pressable
            style={styles.clearSearchButton}
            onPress={() => setSearchText('')}
            accessibilityLabel="Clear search"
          >
            <Text style={styles.clearSearchText}>×</Text>
          </Pressable>
        )}
      </View>

      {/* Menu Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        <Pressable
          style={[
            styles.categoryButton,
            selectedCategory === 'All' && styles.selectedCategory,
          ]}
          onPress={() => setSelectedCategory('All')}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategory === 'All' &&
                styles.selectedCategoryText,
            ]}
          >
            All
          </Text>
        </Pressable>

        {categories.map((category) => (
          <Pressable
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category &&
                styles.selectedCategory,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category &&
                  styles.selectedCategoryText,
              ]}
            >
              {category}
            </Text>
          </Pressable>
        ))}

        <Pressable
          style={[
            styles.categoryButton,
            selectedCategory === 'Favourites' &&
              styles.selectedCategory,
          ]}
          onPress={() => setSelectedCategory('Favourites')}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategory === 'Favourites' &&
                styles.selectedCategoryText,
            ]}
          >
            ♥ Favourites
          </Text>
        </Pressable>
      </ScrollView>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#64734D"
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.emptyMenu}>
          <Text style={styles.emptyTitle}>
            We couldn't load the menu.
          </Text>

          <Text style={styles.emptyDescription}>
            Please check your connection and try again.
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => setRetryCount((count) => count + 1)}
          >
            <Text style={styles.retryButtonText}>
              Try again
            </Text>
          </Pressable>
        </View>
      ) : displayedFoods.length === 0 ? (
        <View style={styles.emptyMenu}>
          <Text style={styles.emptyTitle}>
            {selectedCategory === 'Favourites'
              ? 'No favourite meals yet'
              : searchText.trim().length > 0
                ? 'No meals found'
                : 'No meals available yet'}
          </Text>

          <Text style={styles.emptyDescription}>
            {selectedCategory === 'Favourites'
              ? 'Tap the heart on a meal to save it here.'
              : searchText.trim().length > 0
                ? 'Try another search or choose a different category.'
                : 'Please check back soon for something delicious.'}
          </Text>

          {(searchText.trim().length > 0 ||
            selectedCategory === 'Favourites') && (
            <Pressable
              style={styles.retryButton}
              onPress={() => {
                setSearchText('');
                setSelectedCategory('All');
              }}
            >
              <Text style={styles.retryButtonText}>
                View all meals
              </Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.foodList}>
          {displayedFoods.map((food) => {
            const foodId = food.id ?? '';

            return (
              <FoodCard
                key={foodId || food.name}
                name={food.name}
                description={food.description}
                price={`R${food.price}`}
                image={food.image}
                onPress={() => openFoodDetails(food)}
                isFavorite={favoriteIds.includes(foodId)}
                onToggleFavorite={() => toggleFavorite(foodId)}
              />
            );
          })}
        </View>
      )}

      <View style={styles.accountSection}>
        {user ? (
          <>
            <Pressable
              style={styles.accountButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.accountButtonText}>
                My Profile
              </Text>
            </Pressable>

            <Pressable
              style={styles.accountButton}
              onPress={() => navigation.navigate('OrderHistory')}
            >
              <Text style={styles.accountButtonText}>
                My Orders
              </Text>
            </Pressable>

            {isAdmin && (
              <Pressable
                style={styles.adminButton}
                onPress={() => navigation.navigate('AdminDashboard')}
              >
                <Text style={styles.adminButtonText}>
                  Admin Dashboard
                </Text>
              </Pressable>
            )}
          </>
        ) : (
          <>
            <Pressable
              style={styles.accountButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.accountButtonText}>
                Login
              </Text>
            </Pressable>

            <Pressable
              style={styles.accountButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.accountButtonText}>
                Create Account
              </Text>
            </Pressable>
          </>
        )}
      </View>

      <Text style={styles.footer}>THE OLIVE TABLE</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EC',
  },

  content: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: '#E9E4D7',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerText: {
    flex: 1,
    marginRight: 10,
  },

  restaurantName: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#354332',
  },

  tagline: {
    fontSize: 13,
    color: '#766D5E',
    marginTop: 5,
  },

  cartButton: {
    backgroundColor: '#354332',
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  cartButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  welcomeSection: {
    backgroundColor: '#354332',
    margin: 18,
    padding: 24,
    borderRadius: 14,
  },

  welcomeTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 33,
  },

  welcomeDescription: {
    fontSize: 14,
    color: '#E9E4D7',
    lineHeight: 22,
    marginTop: 10,
  },

  menuHeading: {
    paddingHorizontal: 20,
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#354332',
  },

  menuSubtitle: {
    fontSize: 14,
    color: '#766D5E',
    marginTop: 5,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: 18,
    paddingHorizontal: 15,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DED9CC',
  },

  searchIcon: {
    fontSize: 27,
    color: '#64734D',
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#354332',
    paddingVertical: 8,
  },

  clearSearchButton: {
    paddingHorizontal: 7,
    paddingVertical: 4,
  },

  clearSearchText: {
    fontSize: 25,
    color: '#766D5E',
  },

  categoryList: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 10,
  },

  categoryButton: {
    backgroundColor: '#E4E0D3',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
  },

  selectedCategory: {
    backgroundColor: '#354332',
  },

  categoryText: {
    color: '#354332',
    fontWeight: '600',
  },

  selectedCategoryText: {
    color: '#FFFFFF',
  },

  loader: {
    marginTop: 40,
  },

  foodList: {
    paddingHorizontal: 18,
  },

  emptyMenu: {
    margin: 20,
    padding: 25,
    backgroundColor: '#E9E4D7',
    borderRadius: 12,
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#354332',
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 14,
    color: '#766D5E',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  retryButton: {
    backgroundColor: '#354332',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 8,
    marginTop: 15,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  accountSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 18,
    marginTop: 15,
  },

  accountButton: {
    backgroundColor: '#E4E0D3',
    padding: 13,
    borderRadius: 8,
  },

  accountButtonText: {
    color: '#354332',
    fontWeight: 'bold',
  },

  adminButton: {
    backgroundColor: '#354332',
    padding: 13,
    borderRadius: 8,
  },

  adminButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  footer: {
    textAlign: 'center',
    color: '#766D5E',
    fontSize: 12,
    letterSpacing: 3,
    marginTop: 30,
  },
});
