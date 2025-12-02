import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Pressable,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { BACKEND_URL } from '../constants';

interface Fine {
  id: number;
  transaction_id: number;
  amount: string | number;
  date: string;
  paid: boolean;
  reason: string;
  book_title: string;
}

export default function Fines() {
  const router = useRouter();

  const [userId, setUserId] = useState<number | null>(null);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'myBooks' | 'myFines'>('myFines');

  useEffect(() => {
    const loadUserAndFetchFines = async () => {
      try {
        const userString = await AsyncStorage.getItem('user');
        if (!userString) {
          setError('User not logged in.');
          setLoading(false);
          return;
        }
        const user = JSON.parse(userString);
        setUserId(user.id);

        const response = await fetch(`${BACKEND_URL}/api/fines?userId=${user.id}`);
        const data = await response.json();

        if (response.ok && data.success) {
          setFines(data.fines);
          setError(null);
        } else {
          setError(data.message || 'Failed to fetch fines.');
          setFines([]);
        }
      } catch (err) {
        console.error(err);
        setError('Network error. Please try again.');
        setFines([]);
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === 'myFines') {
      setLoading(true);
      loadUserAndFetchFines();
    }
  }, [activeTab]);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      router.push('/login');
    } catch (err) {
      console.error('Error during logout:', err);
    }
  };

  const onPressMyBooks = () => {
    setActiveTab('myBooks');
    router.push('/borrowed-books');
  };
  const onPressMyFines = () => setActiveTab('myFines');

  const handlePayNow = async (fine: Fine) => {
    try {
      router.push({
        pathname: '/pay-fine',
        params: { fineId: fine.id.toString(), amount: fine.amount.toString() },
      });
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  let content = null;
  if (loading) {
    content = (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
        <Text style={{ marginTop: 10 }}>Loading fines...</Text>
      </View>
    );
  } else if (error) {
    content = (
      <View style={styles.center}>
        <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
      </View>
    );
  } else if (activeTab === 'myFines') {
    if (fines.length === 0) {
      content = (
        <View style={styles.center}>
          <Text style={{ fontSize: 16 }}>No unpaid fines found.</Text>
        </View>
      );
    } else {
      content = (
        <FlatList
          data={fines}
          keyExtractor={(item, index) =>
            item.id ? item.id.toString() : index.toString()
          }
          renderItem={({ item }) => (
            <View style={styles.fineItem}>
              <Text style={styles.fineId}>Fine ID: {item.id}</Text>
              <Text style={styles.fineReason}>Reason: {item.reason}</Text>
              <Text style={styles.fineBook}>
                {item.book_title} (Transaction #{item.transaction_id})
              </Text>
              <Text style={styles.fineAmount}>
                ${Number(item.amount).toFixed(2)}
              </Text>
              <Text style={styles.fineDate}>{item.date}</Text>
              <Text style={item.paid ? styles.paid : styles.unpaid}>
                {item.paid ? 'Paid' : 'Unpaid'}
              </Text>

              {!item.paid && (
                <TouchableOpacity
                  style={styles.payButton}
                  onPress={() => handlePayNow(item)}
                >
                  <Text style={styles.payButtonText}>Pay Now</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      );
    }
  }

  return (
    <View style={styles.container}>
      {/* Logo and Logout */}
      <View style={styles.header}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Separator */}
      <View style={styles.separator} />

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          onPress={onPressMyBooks}
          style={[styles.tabButton, activeTab === 'myBooks' && styles.activeTabButton]}
        >
          <Text
            style={[
              styles.tabButtonText,
              activeTab === 'myBooks' && styles.activeTabButtonText,
            ]}
          >
            My Books
          </Text>
        </Pressable>
        <Pressable
          onPress={onPressMyFines}
          style={[styles.tabButton, activeTab === 'myFines' && styles.activeTabButton]}
          disabled={activeTab === 'myFines'}
        >
          <Text
            style={[
              styles.tabButtonText,
              activeTab === 'myFines' && styles.activeTabButtonText,
            ]}
          >
            My Fines
          </Text>
        </Pressable>
      </View>

      {/* Page title */}
      {activeTab === 'myFines' && <Text style={styles.title}>My Unpaid Fines</Text>}

      {/* Content */}
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 60, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5, marginBottom: 15 },
  logo: { width: 40, height: 40, resizeMode: 'contain' },
  logoutBtn: {
    backgroundColor: '#F8C7D0', // pastel pink
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: { color: '#333', fontWeight: '600' },
  separator: { height: 1, backgroundColor: '#ccc', marginBottom: 10 },
  tabsContainer: { flexDirection: 'row', marginBottom: 10 },
  tabButton: { flex: 1, paddingVertical: 12, backgroundColor: '#eee', marginHorizontal: 5, borderRadius: 8, alignItems: 'center' },
  activeTabButton: { backgroundColor: '#2D4DFF' },
  tabButtonText: { color: '#555', fontWeight: '600', fontSize: 16 },
  activeTabButtonText: { color: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#2D4DFF' },
  fineItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  fineId: { fontSize: 14, color: '#444', marginBottom: 2 },
  fineReason: { fontSize: 16, color: '#555', marginBottom: 2 },
  fineBook: { fontSize: 16, color: '#555', marginBottom: 2 },
  fineAmount: { fontSize: 18, fontWeight: '600', marginBottom: 2 },
  fineDate: { fontSize: 14, color: '#888', marginBottom: 2 },
  paid: { color: 'green', fontWeight: '600', fontSize: 16 },
  unpaid: { color: 'red', fontWeight: '600', fontSize: 16 },
  payButton: {
    backgroundColor: '#2D4DFF',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginTop: 6,
    alignItems: 'center',
  },
  payButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
