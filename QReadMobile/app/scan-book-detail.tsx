import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  Image 
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { BACKEND_URL } from '../constants';

export default function BookDetail() {
  const { id: bookId } = useLocalSearchParams();
  const router = useRouter();

  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) {
      setError('No book ID provided.');
      setLoading(false);
      return;
    }

    const fetchBook = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/all-book-qr-scan/${bookId}`);
        if (!res.ok) throw new Error(`Error fetching book: ${res.status}`);
        const data = await res.json();
        setBook(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [bookId]);

  const MAX_CART_ITEMS = 2;

  const handleAddToCart = async () => {
    try {
      if (book.on_loan) {
        Alert.alert('Not Available', 'This book is currently on loan.');
        return;
      }

      const cartJSON = await AsyncStorage.getItem('@cart');
      const cart = cartJSON ? JSON.parse(cartJSON) : [];

      if (cart.some((item: any) => item.id === book.id)) {
        Alert.alert('Info', 'This book is already in your cart.');
        return;
      }

      if (cart.length >= MAX_CART_ITEMS) {
        Alert.alert('Cart Full', `You can only have up to ${MAX_CART_ITEMS} books in your cart.`);
        return;
      }

      cart.push(book);
      await AsyncStorage.setItem('@cart', JSON.stringify(cart));
      Alert.alert('Success', `"${book.title}" added to cart.`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      Alert.alert('Error', 'Failed to add book to cart. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
        <Text>Loading book details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: 'red', marginBottom: 16 }}>{error}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!book) {
    return (
      <View style={styles.center}>
        <Text>No book found.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
      {/* Logo */}
      <Image source={require('../assets/logo.png')} style={styles.logo} />

      {/* Book Cover */}
      {book.image && (
        <Image
          source={{ uri: book.image }}
          style={styles.coverImage}
        />
      )}

      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {book.author}</Text>
      <Text style={styles.description}>{book.description || 'No description available.'}</Text>

      <TouchableOpacity style={styles.button} onPress={handleAddToCart}>
        <Text style={styles.buttonText}>Add to Cart</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={() => router.back()}>
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4ff', paddingTop: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logo: { width: 80, height: 80, resizeMode: 'contain', marginBottom: 20 },
  coverImage: { width: 200, height: 300, resizeMode: 'cover', marginBottom: 20, borderRadius: 12 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8, color: '#2D4DFF', textAlign: 'center' },
  author: { fontSize: 18, marginBottom: 16, color: '#555', textAlign: 'center' },
  description: { fontSize: 16, lineHeight: 22, marginBottom: 20, textAlign: 'center' },
  button: { width: '100%', backgroundColor: '#2D4DFF', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 18 },
  secondaryButton: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#2D4DFF' },
  secondaryButtonText: { color: '#2D4DFF' },
  backButton: { backgroundColor: '#2D4DFF', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 8 },
  backButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
