
import { useContext, useState } from 'react';

import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../types/Navigation';

import { AuthContext } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Missing information', 'Please enter your email and password.');
      return;
    }

    try {
      await login(email.trim(), password);
      navigation.replace('Home');
    } catch {
      Alert.alert('Login failed', 'Please check your email and password.');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.restaurantName}>The Olive Table</Text>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to your account.</Text>

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>
          Don't have an account? Create one
        </Text>
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Home')}>
        <Text style={styles.backLink}>Continue browsing the menu</Text>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
    paddingTop: 50,
    paddingBottom: 40,
  },
  restaurantName: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 35,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#354332',
  },
  subtitle: {
    fontSize: 15,
    color: '#766D5E',
    marginTop: 8,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#354332',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D2C4',
    borderRadius: 9,
    padding: 15,
    fontSize: 15,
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
  backLink: {
    color: '#766D5E',
    textAlign: 'center',
    marginTop: 20,
  },
});
