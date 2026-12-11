
import { ImageSourcePropType } from 'react-native';

export type FoodCategory = 'Starters' | 'Mains' | 'Desserts';

export type FoodItem = {
  id?: string;
  name: string;
  description: string;
  price: string;
  category: FoodCategory;
  image: ImageSourcePropType;
};
