import {
  createContext,
  useState,
  useEffect,
} from 'react';

import type { ReactNode } from 'react';

import {
  User,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateEmail,
} from 'firebase/auth';

import {
  doc,
  setDoc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../firebase/firebaseConfig';

type RegisterDetails = {
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  cardHolderName?: string;
  cardLastFour?: string;
  cardExpiry?: string;
};

export type CustomerProfile = {
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  cardHolderName?: string;
  cardLastFour?: string;
  cardExpiry?: string;
};

type AuthContextType = {
  user: User | null;
  profile: CustomerProfile | null;
  isAdmin: boolean;
  loading: boolean;
  register: (details: RegisterDetails) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (details: CustomerProfile) => Promise<void>;
};

export const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  register: async () => {},
  login: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
});

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setProfile(null);
      setIsAdmin(false);

      if (currentUser) {
        try {
          const profileDocument = await getDoc(
            doc(db, 'users', currentUser.uid)
          );

          if (profileDocument.exists()) {
            const data = profileDocument.data();

            setProfile(data as CustomerProfile);
            setIsAdmin(data.role === 'admin');
          }
        } catch (error) {
          console.log('Could not load customer profile:', error);
        }
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function register(details: RegisterDetails) {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      details.email,
      details.password
    );

    const customerDetails: CustomerProfile = {
      name: details.name,
      surname: details.surname,
      email: details.email,
      phone: details.phone,
      address: details.address,
      cardHolderName: details.cardHolderName || '',
      cardLastFour: details.cardLastFour || '',
      cardExpiry: details.cardExpiry || '',
    };

    await setDoc(
      doc(db, 'users', userCredential.user.uid),
      {
        ...customerDetails,
        role: 'customer',
        createdAt: new Date(),
      }
    );

    setUser(userCredential.user);
    setProfile(customerDetails);
    setIsAdmin(false);
  }

  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }

  async function updateProfile(details: CustomerProfile) {
    if (!user) {
      throw new Error('You must be logged in to update your profile.');
    }

    if (details.email !== user.email) {
      await updateEmail(user, details.email);
    }

    await setDoc(
      doc(db, 'users', user.uid),
      details,
      { merge: true }
    );

    setProfile(details);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}