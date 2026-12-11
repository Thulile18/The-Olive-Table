import { FoodItem } from './FoodItem';
import type { CartItem } from '../context/CartContext';

export type RootStackParamList = {
  Home: undefined;
  FoodDetails: {
    food: FoodItem;
    editItem?: CartItem;
  };
  Cart: undefined;
  Login: undefined;
  Register: undefined;
  Profile: undefined;
  Checkout: undefined;
  OrderConfirmation: { orderId: string; total: number };
  OrderHistory: undefined;
  AdminDashboard: undefined;
  AdminFood: undefined;
  AdminOrders: undefined;
};