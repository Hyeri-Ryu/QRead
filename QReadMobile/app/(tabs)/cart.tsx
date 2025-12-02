import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  Image 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { BACKEND_URL } from "../../constants";

interface Book {
  id: number;
  title: string;
  author: string;
  description?: string;
}

const MAX_LOANS = 4;

export default function CartPage() {
  const [cart, setCart] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadCart = async () => {
      try {
        const cartJSON = await AsyncStorage.getItem('@cart');
        const savedCart: Book[] = cartJSON ? JSON.parse(cartJSON) : [];
        setCart(savedCart);
      } catch (error) {
        Alert.alert('Error', 'Failed to load cart.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, []);

  const removeFromCart = async (bookId: number) => {
    try {
      const updatedCart = cart.filter(book => book.id !== bookId);
      setCart(updatedCart);
      await AsyncStorage.setItem('@cart', JSON.stringify(updatedCart));
      Alert.alert('Removed', 'Book removed from cart.');
    } catch (error) {
      Alert.alert('Error', 'Failed to remove book.');
      console.error(error);
    }
  };

  const handleCheckout = async () => {
    try {
      const userJSON = await AsyncStorage.getItem('user');
      if (!userJSON) {
        Alert.alert('Error', 'User not logged in.');
        return;
      }
      const user = JSON.parse(userJSON);

      if (!user.id) {
        Alert.alert('Error', 'Invalid user data.');
        return;
      }

      if (cart.length === 0) {
        Alert.alert('Error', 'Your cart is empty.');
        return;
      }

      // 🔐 Biometric Authentication
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert("Biometrics not supported", "Your device does not support biometric authentication.");
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert("No biometrics set", "Please set up FaceID or Fingerprint to continue.");
        return;
      }

      const authResult = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to Checkout",
        fallbackLabel: "Enter Passcode",
        disableDeviceFallback: false,
      });

      if (!authResult.success) {
        Alert.alert("Authentication Failed", "Could not verify identity.");
        return;
      }

      // ✅ Check each book's loan status
      const unavailableBooks: string[] = [];

      for (const book of cart) {
        const statusResponse = await fetch(`${BACKEND_URL}/api/all-book-qr-scan/${book.id}`);
        const statusData = await statusResponse.json();

        if (!statusResponse.ok) {
          Alert.alert('Error', statusData.message || `Failed to check status for ${book.title}`);
          return;
        }

        if (statusData.isLoaned) {
          unavailableBooks.push(book.title);
        }
      }

      if (unavailableBooks.length > 0) {
        Alert.alert(
          'Some books are unavailable',
          `The following books are already loaned:\n${unavailableBooks.join('\n')}`
        );
        return;
      }

      // 1️⃣ Check current active loans
      const loansResponse = await fetch(`${BACKEND_URL}/api/active-loans?userId=${user.id}`);
      const loansData = await loansResponse.json();

      if (!loansResponse.ok) {
        Alert.alert('Error', loansData.message || 'Failed to check active loans.');
        return;
      }

      const activeLoans = loansData.activeLoans;

      if (activeLoans + cart.length > MAX_LOANS) {
        Alert.alert(
          'Loan Limit Exceeded',
          `You already have ${activeLoans} active loans. You can borrow up to ${MAX_LOANS} books at a time.`
        );
        return;
      }

      // 2️⃣ Proceed with checkout
      const response = await fetch(`${BACKEND_URL}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          cart: cart.map(book => book.id),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert('Success', 'Checkout completed!');
        setCart([]);
        await AsyncStorage.removeItem('@cart');
      } else {
        Alert.alert('Checkout failed', data.message || 'Please try again.');
      }
    } catch (error) {
        Alert.alert('Error', 'Failed to checkout. Please try again.');
    }
  };


  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
        <Text style={{ marginTop: 10, fontWeight: '600', color: '#2D4DFF' }}>Loading cart...</Text>
      </View>
    );
  }

  if (cart.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 10 }}>Your cart is empty.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with logo + logout */}
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} />
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.separator} />

      <FlatList
        data={cart}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.bookItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookTitle}>{item.title}</Text>
              <Text style={styles.bookAuthor}>by {item.author}</Text>
            </View>
            <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.id)}>
              <Text style={styles.removeBtnText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
        <Text style={styles.checkoutButtonText}>Checkout</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 40, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 15,
  },
  logo: { width: 40, height: 40, resizeMode: 'contain', marginRight: 'auto' },
  logoutBtn: {
    backgroundColor: '#F8C7D0',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: { color: '#333', fontWeight: '600' },
  separator: { height: 1, backgroundColor: '#ccc', marginBottom: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  bookItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    paddingBottom: 10,
  },
  bookTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  bookAuthor: { fontSize: 16, color: '#555' },
  removeBtn: {
    backgroundColor: '#F8C7D0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  removeBtnText: { color: '#333', fontWeight: '600' },

  checkoutButton: {
    backgroundColor: '#2D4DFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 15,
  },
  checkoutButtonText: { color: '#fff', fontWeight: '600', fontSize: 18 },

  primaryBtn: {
    backgroundColor: '#2D4DFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
    width: '40%',
  },
  primaryBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
