
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { ImageSourcePropType } from 'react-native';

type FoodCardProps = {
  name: string;
  description: string;
  price: string;
  image: ImageSourcePropType;
  onPress: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function FoodCard({
  name,
  description,
  price,
  image,
  onPress,
  isFavorite,
  onToggleFavorite,
}: FoodCardProps) {
  return (
    <View style={styles.foodCard}>
      <View>
        <Pressable onPress={onPress}>
          <Image
            source={image}
            style={styles.foodImage}
            resizeMode="cover"
          />
        </Pressable>

        <Pressable
          style={styles.favoriteButton}
          onPress={onToggleFavorite}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite
              ? `Remove ${name} from favourites`
              : `Add ${name} to favourites`
          }
        >
          <Text
            style={[
              styles.favoriteIcon,
              isFavorite && styles.favoriteActive,
            ]}
          >
            {isFavorite ? '♥' : '♡'}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.foodDetails}
        onPress={onPress}
      >
        <Text style={styles.foodName}>{name}</Text>

        <Text style={styles.foodDescription}>
          {description}
        </Text>

        <Text style={styles.foodPrice}>{price}</Text>

        <Text style={styles.viewDetails}>
          View details
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  foodCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 18,
    overflow: 'hidden',
  },

  foodImage: {
    width: '100%',
    height: 180,
  },

  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },

  favoriteIcon: {
    fontSize: 27,
    color: '#354332',
  },

  favoriteActive: {
    color: '#B94A48',
  },

  foodDetails: {
    padding: 15,
  },

  foodName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#354332',
  },

  foodDescription: {
    fontSize: 14,
    color: '#766D5E',
    marginTop: 6,
    lineHeight: 21,
  },

  foodPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#64734D',
    marginTop: 10,
  },

  viewDetails: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64734D',
    marginTop: 12,
  },
});
