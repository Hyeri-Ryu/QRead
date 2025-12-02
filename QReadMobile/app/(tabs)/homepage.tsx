import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BACKEND_URL } from '../../constants';

interface Book {
  id: number;
  title: string;
  author: string;
  description?: string;
  condition?: string;
  on_loan?: boolean;
  image?: string;
}

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);

  // Fetch recommended books with persistence
  const fetchRecommendedBooks = async () => {
    try {
      const storedIds = await AsyncStorage.getItem('recommendedBookIds');
      let bookIds: number[] = [];

      if (storedIds) {
        bookIds = JSON.parse(storedIds);
      } else {
        const uniqueIds = new Set<number>();
        while (uniqueIds.size < 5) {
          uniqueIds.add(Math.floor(Math.random() * 50) + 1);
        }
        bookIds = Array.from(uniqueIds);
        await AsyncStorage.setItem('recommendedBookIds', JSON.stringify(bookIds));
      }

      const fetchedBooks: Book[] = [];
      for (const id of bookIds) {
        const res = await fetch(`${BACKEND_URL}/api/all-book-qr-scan/${id}`);
        if (res.ok) {
          const data = await res.json();
          fetchedBooks.push(data);
        }
      }
      setRecommendedBooks(fetchedBooks);
    } catch (error) {
      console.error('Failed to fetch recommended books', error);
    }
  };

  useEffect(() => {
    if (recommendedBooks.length === 0) fetchRecommendedBooks();
  }, []);

  const handleSearch = async () => {
    setHasSearched(true);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/all-book-search-bar?q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      if (response.ok) {
        setBooks(data.books);
      } else {
        alert(data.message || 'Failed to fetch search results.');
      }
    } catch (error) {
      alert('Network error, please try again.');
      console.error(error);
    }
  };

  const handleLogout = () => {
    router.push('/login');
  };

  const openBookDetails = (book: Book) => {
    router.push({
      pathname: '/search-book-detail',
      params: { book: JSON.stringify(book) },
    });
  };

  // Randomize recommended books
  const randomizeRecommendedBooks = async () => {
    try {
      const uniqueIds = new Set<number>();
      while (uniqueIds.size < 5) {
        uniqueIds.add(Math.floor(Math.random() * 50) + 1);
      }
      const bookIds = Array.from(uniqueIds);
      await AsyncStorage.setItem('recommendedBookIds', JSON.stringify(bookIds));
      fetchRecommendedBooks();
    } catch (error) {
      console.error('Failed to randomize recommended books', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} />
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Main list */}
      <FlatList
        data={books}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <>
            {/* Search Input */}
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search here..."
                placeholderTextColor="#888"
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  if (!text.trim()) setHasSearched(false);
                }}
              />
              <TouchableOpacity
                style={[styles.searchBtn, !searchQuery.trim() && { backgroundColor: '#ccc' }]}
                onPress={handleSearch}
                disabled={!searchQuery.trim()}
              >
                <Text style={styles.searchBtnText}>Search</Text>
              </TouchableOpacity>
            </View>

            {/* Recommended Books (show if search bar is empty) */}
            {!searchQuery.trim() && recommendedBooks.length > 0 && (
              <View style={{ marginTop: 15 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8}}>
                  <Text style={styles.sectionTitle}>Recommended Books</Text>
                  <TouchableOpacity onPress={randomizeRecommendedBooks} style={styles.randomizeBtn}>
                    <Ionicons name="shuffle-outline" size={24} color="#2D4DFF" />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={recommendedBooks}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity style={styles.recommendBook} onPress={() => openBookDetails(item)}>
                      <Image source={{ uri: item.image }} style={styles.recommendImage} />
                      <Text style={styles.recommendTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}

            <View style={{ height: 20 }} />
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openBookDetails(item)} style={styles.bookItem}>
            <Text style={styles.bookTitle}>{item.title}</Text>
            <Text style={styles.bookAuthor}>by {item.author}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={hasSearched ? <Text style={styles.emptyText}>No books found.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 10, marginTop: 25 },
  logo: { width: 50, height: 50, resizeMode: 'contain', marginRight: 'auto' },
  logoutBtn: { backgroundColor: '#F8C7D0', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  logoutText: { color: '#333333', fontWeight: '600' },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2FF', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 7, marginTop: 15, marginLeft:0 },
  searchInput: { flex: 1, height: 50, color: '#333333', paddingHorizontal: 16, fontSize: 20, borderRadius: 8, backgroundColor: '#FFFFFF', borderWidth: 0 },
  searchBtn: { backgroundColor: '#2D4DFF', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 8, marginLeft: 8 },
  searchBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 18 },
  bookItem: { paddingVertical: 14, paddingHorizontal: 12, backgroundColor: '#F0F2FF', borderRadius: 12, marginBottom: 12 },
  bookTitle: { fontSize: 16, fontWeight: '700', color: '#2D4DFF' },
  bookAuthor: { fontSize: 14, color: '#555555', marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#888888' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, color: '#2D4DFF', paddingTop: 7 },
  recommendBook: { marginRight: 12, width: 120 },
  recommendImage: { width: 120, height: 190, borderRadius: 8, backgroundColor: '#ccc' },
  recommendTitle: { marginTop: 6, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#333' },
  randomizeBtn: { padding: 6, borderRadius: 8, backgroundColor: '#E8EBFF', justifyContent: 'center', alignItems: 'center'  },
});
