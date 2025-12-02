import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  FlatList, 
  TouchableOpacity, 
  Pressable,
  Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { BACKEND_URL } from '../../constants';

interface Book {
  transactionId: number;
  id: number;
  title: string;
  author: string;
}

export default function BorrowedBooks() {
  const router = useRouter();

  const [userId, setUserId] = useState<number | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mainTab, setMainTab] = useState<'myBooks' | 'myFines'>('myBooks');
  const [booksTab, setBooksTab] = useState<'onLoan' | 'returned'>('onLoan');

  useEffect(() => {
    const loadUser = async () => {
      const userString = await AsyncStorage.getItem('user');
      if (!userString) {
        setError('User not logged in.');
        setLoading(false);
        return;
      }
      const user = JSON.parse(userString);
      setUserId(user.id);
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (!userId || mainTab !== 'myBooks') return;

    const fetchBooks = async () => {
      setLoading(true);
      try {
        const status = booksTab === 'onLoan' ? 'borrowed' : 'returned';
        const response = await fetch(
          `${BACKEND_URL}/api/borrowed-books?userId=${userId}&status=${status}`
        );
        const data = await response.json();
        if (response.ok && data.success) {
          setBooks(data.books);
          setError(null);
        } else {
          setError(data.message || 'Failed to fetch books.');
          setBooks([]);
        }
      } catch (err) {
        console.error(err);
        setError('Network error. Please try again.');
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [userId, booksTab, mainTab]);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      router.push('/login');
    } catch (err) {
      console.error('Error during logout:', err);
    }
  };

  const openBookDetail = (transactionId: number) => {
    router.push({
      pathname: '/borrowed-book-detail',
      params: { transactionId: transactionId.toString() },
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
        <Text style={{ marginTop: 10 }}>Loading books...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: 'red' }}>{error}</Text>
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

      {/* Main tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tabButton, mainTab === 'myBooks' && styles.activeTabButton]}
          onPress={() => setMainTab('myBooks')}
        >
          <Text style={[styles.tabButtonText, mainTab === 'myBooks' && styles.activeTabButtonText]}>
            My Books
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, mainTab === 'myFines' && styles.activeTabButton]}
          onPress={() => router.push('/fines')}
        >
          <Text style={[styles.tabButtonText, mainTab === 'myFines' && styles.activeTabButtonText]}>
            My Fines
          </Text>
        </Pressable>
      </View>

      {/* Nested tabs */}
      {mainTab === 'myBooks' && (
        <View style={styles.nestedTabsContainer}>
          <Pressable
            style={[styles.nestedTabButton, booksTab === 'onLoan' && styles.activeNestedTabButton]}
            onPress={() => setBooksTab('onLoan')}
          >
            <Text style={[styles.nestedTabText, booksTab === 'onLoan' && styles.activeNestedTabText]}>
              On Loan
            </Text>
          </Pressable>
          <Pressable
            style={[styles.nestedTabButton, booksTab === 'returned' && styles.activeNestedTabButton]}
            onPress={() => setBooksTab('returned')}
          >
            <Text style={[styles.nestedTabText, booksTab === 'returned' && styles.activeNestedTabText]}>
              Returned
            </Text>
          </Pressable>
        </View>
      )}

      {/* Page title */}
      {mainTab === 'myBooks' && (
        <Text style={styles.title}>{booksTab === 'onLoan' ? 'On Loan Books' : 'Returned Books'}</Text>
      )}

      {/* Book list */}
      {mainTab === 'myBooks' ? (
        books.length === 0 ? (
          <View style={styles.center}>
            <Text>No books found.</Text>
          </View>
        ) : (
          <FlatList
            data={books}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.bookItem}
                onPress={() => openBookDetail(item.transactionId)}
              >
                <Text style={styles.bookTitle}>{item.title}</Text>
                <Text style={styles.bookAuthor}>by {item.author}</Text>
              </TouchableOpacity>
            )}
          />
        )
      ) : (
        <View style={styles.center}>
          <Text>My Fines page (placeholder)</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 40, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 25,  // to move logo lower
    marginBottom: 15,
  },
  logo: { width: 40, height: 40, resizeMode: 'contain', marginRight: 'auto' },
  logoutBtn: {
    backgroundColor: '#F8C7D0', // pastel pink
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: { color: '#333', fontWeight: '600' },
  separator: { height: 1, backgroundColor: '#ccc', marginBottom: 15 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Tabs
  tabsContainer: { flexDirection: 'row', marginBottom: 10 },
  tabButton: { flex: 1, paddingVertical: 12, backgroundColor: '#eee', marginHorizontal: 5, borderRadius: 8, alignItems: 'center' },
  activeTabButton: { backgroundColor: '#2D4DFF' },
  tabButtonText: { color: '#555', fontWeight: '600', fontSize: 16 },
  activeTabButtonText: { color: '#fff' },

  nestedTabsContainer: { flexDirection: 'row', marginBottom: 15 },
  nestedTabButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#eee',
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeNestedTabButton: { backgroundColor: '#2D4DFF' },
  nestedTabText: { color: '#555', fontWeight: '500' },
  activeNestedTabText: { color: '#fff' },

  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#2D4DFF' },

  // Book items
  bookItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  bookTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  bookAuthor: { fontSize: 14, color: '#555' },
});
