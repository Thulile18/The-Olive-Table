
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types/Navigation';

import HomeScreen from './screens/HomeScreen';
import FoodDetailsScreen from './screens/FoodDetailsScreen';
import CartScreen from './screens/CartScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import OrderConfirmationScreen from './screens/OrderConfirmationScreen';
import OrderHistoryScreen from './screens/OrderHistoryScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import AdminFoodScreen from './screens/AdminFoodScreen';
import AdminOrdersScreen from './screens/AdminOrdersScreen';

import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="FoodDetails" component={FoodDetailsScreen} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />

            <Stack.Screen
              name="OrderConfirmation"
              component={OrderConfirmationScreen}
            />

            <Stack.Screen
              name="OrderHistory"
              component={OrderHistoryScreen}
            />

            <Stack.Screen
              name="AdminDashboard"
              component={AdminDashboardScreen}
            />

            <Stack.Screen
              name="AdminFood"
              component={AdminFoodScreen}
            />

            <Stack.Screen
              name="AdminOrders"
              component={AdminOrdersScreen}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </CartProvider>
    </AuthProvider>
  );
}
