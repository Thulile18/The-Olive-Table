import { useContext, useState } from 'react';

import {
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../types/Navigation';
import { AuthContext } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const [cardHolderName, setCardHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');

  async function handleRegister() {
    if (
      !name.trim() ||
      !surname.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !password ||
      !cardHolderName.trim() ||
      !cardNumber.trim() ||
      !cardExpiry.trim()
    ) {
      Alert.alert('Missing information', 'Please complete all the fields.');
      return;
    }

    const digits = cardNumber.replace(/\s/g, '');

    if (!/^\d{16}$/.test(digits)) {
      Alert.alert(
        'Invalid test card',
        'Enter a 16-digit test card number.'
      );
      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
      Alert.alert(
        'Invalid expiry date',
        'Enter the expiry date in MM/YY format.'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Password too short',
        'Your password must contain at least 6 characters.'
      );
      return;
    }

    try {
      await register({
        name: name.trim(),
        surname: surname.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        password,
        cardHolderName: cardHolderName.trim(),
        cardLastFour: digits.slice(-4),
        cardExpiry,
      });

      Alert.alert('Account created', 'Welcome to The Olive Table!');
      navigation.replace('Home');
    } catch {
      Alert.alert(
        'Registration failed',
        'We could not create your account. Check your details or try another email address.'
      );
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.restaurantName}>The Olive Table</Text>
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>
        Join us and enjoy your favourite meals.
      </Text>

      <Text style={styles.label}>First name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your first name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Surname</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your surname"
        value={surname}
        onChangeText={setSurname}
      />

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Contact number</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Delivery address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your delivery address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Create a password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text style={styles.sectionTitle}>Test payment card</Text>
      <Text style={styles.cardNote}>
        Use fake test details only. The full card number is not saved.
      </Text>

      <Text style={styles.label}>Cardholder name</Text>
      <TextInput
        style={styles.input}
        placeholder="Name on card"
        value={cardHolderName}
        onChangeText={setCardHolderName}
        autoCapitalize="words"
      />

      <Text style={styles.label}>Test card number</Text>
      <TextInput
        style={styles.input}
        placeholder="4242 4242 4242 4242"
        value={cardNumber}
        onChangeText={(value) =>
          setCardNumber(value.replace(/\D/g, '').slice(0, 16))
        }
        keyboardType="number-pad"
        maxLength={16}
      />

      <Text style={styles.label}>Expiry date</Text>
      <TextInput
        style={styles.input}
        placeholder="MM/YY"
        value={cardExpiry}
        onChangeText={setCardExpiry}
        maxLength={5}
      />

      <Pressable style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Create Account</Text>
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>
          Already have an account? Sign in
        </Text>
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
    padding: 25,
    paddingTop: 55,
    paddingBottom: 40,
  },
  restaurantName: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 30,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#354332',
  },
  subtitle: {
    fontSize: 14,
    color: '#766D5E',
    marginTop: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 28,
  },
  cardNote: {
    fontSize: 13,
    color: '#766D5E',
    marginTop: 7,
    lineHeight: 19,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#354332',
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D2C4',
    borderRadius: 9,
    padding: 14,
    fontSize: 15,
    minHeight: 48,
  },
  button: {
    backgroundColor: '#354332',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 28,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: '#64734D',
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 25,
  },
});