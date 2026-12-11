import { useContext, useState, useEffect } from 'react';

import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthContext } from '../context/AuthContext';
import { RootStackParamList } from '../types/Navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const { user, profile, updateProfile, logout } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [cardHolderName, setCardHolderName] = useState('');
  const [cardLastFour, setCardLastFour] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [newCardNumber, setNewCardNumber] = useState('');

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setSurname(profile.surname);
      setEmail(profile.email);
      setPhone(profile.phone);
      setAddress(profile.address);
      setCardHolderName(profile.cardHolderName || '');
      setCardLastFour(profile.cardLastFour || '');
      setCardExpiry(profile.cardExpiry || '');
    }
  }, [profile]);

  async function handleSave() {
    if (
      !name.trim() ||
      !surname.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      Alert.alert('Missing information', 'Please complete all personal fields.');
      return;
    }

    const digits = newCardNumber.replace(/\s/g, '');

    if (digits && !/^\d{16}$/.test(digits)) {
      Alert.alert(
        'Invalid test card',
        'Enter a 16-digit test card number.'
      );
      return;
    }

    if (
      (cardHolderName.trim() || cardExpiry.trim() || digits) &&
      (!cardHolderName.trim() || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry))
    ) {
      Alert.alert(
        'Card details incomplete',
        'Enter the cardholder name and expiry date in MM/YY format.'
      );
      return;
    }

    try {
      setSaving(true);

      await updateProfile({
        name: name.trim(),
        surname: surname.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        cardHolderName: cardHolderName.trim(),
        cardLastFour: digits ? digits.slice(-4) : cardLastFour,
        cardExpiry: cardExpiry.trim(),
      });

      setNewCardNumber('');

      Alert.alert('Profile updated', 'Your details have been saved.');
    } catch (error: any) {
      Alert.alert(
        'Update unsuccessful',
        error.message || 'Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigation.replace('Home');
    } catch {
      Alert.alert('Error', 'Could not log out. Please try again.');
    }
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          Please log in to view your profile.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <View style={styles.heading}>
          <Text style={styles.pageTitle}>My Profile</Text>
          <Text style={styles.subtitle}>
            Manage your personal information.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name ? name.charAt(0).toUpperCase() : 'C'}
            </Text>
          </View>

          <Text style={styles.customerName}>
            {name} {surname}
          </Text>

          <Text style={styles.customerEmail}>{user.email}</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Personal details</Text>

          <Text style={styles.label}>First name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your first name"
          />

          <Text style={styles.label}>Surname</Text>
          <TextInput
            style={styles.input}
            value={surname}
            onChangeText={setSurname}
            placeholder="Enter your surname"
          />

          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Contact number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Delivery address</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            value={address}
            onChangeText={setAddress}
            placeholder="Enter your address"
            multiline
          />

          <Text style={styles.sectionTitle}>Saved test card</Text>

          <Text style={styles.cardSummary}>
            {cardLastFour
              ? `Current card: ending in ${cardLastFour}`
              : 'No saved card details'}
          </Text>

          <Text style={styles.label}>Cardholder name</Text>
          <TextInput
            style={styles.input}
            value={cardHolderName}
            onChangeText={setCardHolderName}
            placeholder="Name on card"
          />

          <Text style={styles.label}>Replacement test card number</Text>
          <TextInput
            style={styles.input}
            value={newCardNumber}
            onChangeText={(value) =>
              setNewCardNumber(value.replace(/\D/g, '').slice(0, 16))
            }
            placeholder="Leave blank to keep current card"
            keyboardType="number-pad"
            maxLength={16}
          />

          <Text style={styles.label}>Expiry date</Text>
          <TextInput
            style={styles.input}
            value={cardExpiry}
            onChangeText={setCardExpiry}
            placeholder="MM/YY"
            maxLength={5}
          />

          <Text style={styles.cardNote}>
            Only the last four digits and expiry date are saved. Never enter a real card number or CVV.
          </Text>

          <Pressable
            style={[styles.button, saving && styles.disabledButton]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Log Out</Text>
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
  content: {
    paddingBottom: 35,
  },
  backButton: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 15,
  },
  backText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#354332',
  },
  heading: {
    paddingHorizontal: 22,
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#354332',
  },
  subtitle: {
    fontSize: 14,
    color: '#766D5E',
    marginTop: 6,
  },
  profileCard: {
    backgroundColor: '#E9E4D7',
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 14,
    alignItems: 'center',
  },
  avatar: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: '#354332',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },
  customerName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 12,
  },
  customerEmail: {
    fontSize: 13,
    color: '#766D5E',
    marginTop: 5,
  },
  form: {
    paddingHorizontal: 22,
    paddingTop: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 15,
    marginTop: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D3C5',
    borderRadius: 9,
    padding: 13,
    fontSize: 15,
    color: '#354332',
  },
  addressInput: {
    minHeight: 85,
    textAlignVertical: 'top',
  },
  cardSummary: {
    color: '#64734D',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardNote: {
    color: '#766D5E',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 9,
  },
  button: {
    backgroundColor: '#354332',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  logoutText: {
    color: '#A34335',
    fontSize: 15,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 16,
    color: '#354332',
    textAlign: 'center',
    marginTop: 50,
  },
});