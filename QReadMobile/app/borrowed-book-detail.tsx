import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BACKEND_URL } from "../constants";

interface BorrowedBookDetail {
  transactionId: number | string;
  bookId: number | string;
  title: string;
  author: string;
  borrowedDate: string;
  dueDate: string;
  returned: boolean;
  description: string;
  condition: string;
  extended?: boolean; 
  image?: string; // book cover
}

export default function BorrowedBookDetail() {
  const { transactionId } = useLocalSearchParams<{ transactionId: string }>();
  const router = useRouter();

  const [bookDetail, setBookDetail] = useState<BorrowedBookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [extending, setExtending] = useState(false);

  useEffect(() => {
    if (!transactionId) {
      setError('Missing transaction ID');
      setLoading(false);
      return;
    }

    const fetchBookDetail = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/borrowed-book-detail?transactionId=${transactionId}`);
        const data = await response.json();

        if (response.ok && data.success) {
          setBookDetail(data.book);
        } else {
          setError(data.message || 'Failed to load book details');
        }
      } catch (err) {
        console.error(err);
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [transactionId]);

  const handleExtend = async () => {
    if (!transactionId) return;
    setExtending(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/extend-due-date`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert("Success", "Due date extended by 7 days.");
        setBookDetail(prev => prev ? { ...prev, dueDate: data.newDueDate, extended: true } : prev);
      } else {
        Alert.alert("Error", data.message || "Unable to extend due date.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setExtending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
        <Text style={{ marginTop: 10 }}>Loading book details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
      </View>
    );
  }

  if (!bookDetail) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 16 }}>No details available for this book.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Logo */}
      <View style={styles.header}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
      </View>

      <Text style={styles.title}>{bookDetail.title}</Text>

      {/* Book cover */}
      {bookDetail.image && (
        <Image
          source={{ uri: bookDetail.image }}
          style={styles.bookCover}
        />
      )}

      <Text style={styles.author}>Author: {bookDetail.author}</Text>
      <Text style={styles.info}>Book ID: {bookDetail.bookId}</Text>
      <Text style={styles.info}>Transaction ID: {bookDetail.transactionId}</Text>
      <Text style={styles.info}>Borrowed Date: {new Date(bookDetail.borrowedDate).toLocaleDateString()}</Text>
      <Text style={styles.info}>Due Date: {new Date(bookDetail.dueDate).toLocaleDateString()}</Text>
      <Text style={styles.info}>Returned: {bookDetail.returned ? 'Yes' : 'No'}</Text>
      <Text style={styles.info}>Description: {bookDetail.description}</Text>
      <Text style={styles.info}>Condition: {bookDetail.condition}</Text>

      {/* Extend Due Date button */}
      {!bookDetail.returned && !bookDetail.extended && (
        <TouchableOpacity
          style={[styles.button, extending && styles.disabledButton]}
          onPress={handleExtend}
          disabled={extending}
        >
          <Text style={styles.buttonText}>{extending ? "Extending..." : "Extend Due Date"}</Text>
        </TouchableOpacity>
      )}

      {/* Back Button */}
      <TouchableOpacity style={[styles.button, styles.backBtn]} onPress={() => router.push('/borrowed-books')}>
        <Text style={styles.buttonText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  logo: { width: 50, height: 50, resizeMode: 'contain' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 12, color: '#2D4DFF' },
  bookCover: { width: 150, height: 220, resizeMode: 'contain', alignSelf: 'center', marginBottom: 12, borderRadius: 10 },
  author: { fontSize: 20, marginBottom: 8 },
  info: { fontSize: 18, color: '#555', marginBottom: 6 },
  button: {
    backgroundColor: '#2D4DFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 15,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 18 },
  disabledButton: { backgroundColor: '#a0bfff' },
  backBtn: { backgroundColor: '#F8C7D0' },
});
