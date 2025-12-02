import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Alert,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { BACKEND_URL } from '../../constants';
import { Ionicons } from '@expo/vector-icons';

export default function UserInfo() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [updatingName, setUpdatingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('user');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          setUser(userData);
          setNewName(userData.name);
        }
      } catch (error) {
        console.error('Failed to load user data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const resetForm = async () => {
        try {
          const userDataString = await AsyncStorage.getItem('user');
          if (userDataString) {
            const userData = JSON.parse(userDataString);
            setUser(userData);
            setNewName(userData.name);
          }
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setShowCurrentPassword(false);
          setShowNewPassword(false);
          setShowConfirmPassword(false);
        } catch (error) {
          console.error('Failed to load user data:', error);
        }
      };
      resetForm();
    }, [])
  );

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      router.push('/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const handleUpdateName = async () => {
    if (!newName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    try {
      setUpdatingName(true);
      const response = await fetch(`${BACKEND_URL}/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });
      if (!response.ok) throw new Error('Failed to update name on server');
      const updatedUser = await response.json();
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setNewName(updatedUser.name);
      Keyboard.dismiss();
      Alert.alert('Success', 'Name updated successfully');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to update name');
    } finally {
      setUpdatingName(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'All password fields are required');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }
    if (newPassword === currentPassword) {
      Alert.alert('Error', 'New password cannot be the same as the current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    try {
      setUpdatingPassword(true);
      const response = await fetch(`${BACKEND_URL}/api/users/${user.id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.message || 'Failed to update password');
      } else {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        Alert.alert('Success', 'Password updated successfully');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D4DFF" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>No user info found. Please log in.</Text>
      </View>
    );
  }

  const renderPasswordField = (
    value: string,
    setValue: (text: string) => void,
    show: boolean,
    setShow: (val: boolean) => void,
    placeholder: string
  ) => (
    <View style={styles.passwordContainer}>
      <TextInput
        style={styles.inputWithIcon}
        placeholder={placeholder}
        placeholderTextColor="#888"
        secureTextEntry={!show}
        value={value}
        onChangeText={setValue}
      />
      <TouchableOpacity
        onPress={() => setShow(!show)}
        style={styles.iconInsideInput}
      >
        <Ionicons name={show ? 'eye-off' : 'eye'} size={22} color="#555" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={{ flex: 1 }}>
            {/* Header */}
            <View style={styles.header}>
              <Image source={require('../../assets/logo.png')} style={styles.logo} />
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.separator} />

            <Text style={styles.title}>User Information</Text>
            <Text style={styles.info}>ID: {user.id}</Text>
            <Text style={styles.info}>Email: {user.email}</Text>
            <Text style={styles.info}>Account Type: {user.account_type}</Text>

            {/* Update Name */}
            <View style={styles.updateSection}>
              <Text style={styles.updateLabel}>Name:</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter new name"
                placeholderTextColor="#888"
                value={newName}
                onChangeText={setNewName}
              />
              {updatingName ? (
                <ActivityIndicator size="small" color="#2D4DFF" />
              ) : (
                <TouchableOpacity style={styles.primaryBtn} onPress={handleUpdateName}>
                  <Text style={styles.primaryBtnText}>Update Name</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Update Password */}
            <View style={styles.updateSection}>
              <Text style={styles.sectionTitle}>Update Password</Text>
              <View style={styles.horizontalLine} />

              <Text style={styles.updateLabel}>Current Password:</Text>
              {renderPasswordField(currentPassword, setCurrentPassword, showCurrentPassword, setShowCurrentPassword, "Current Password")}

              <Text style={styles.updateLabel}>New Password:</Text>
              {renderPasswordField(newPassword, setNewPassword, showNewPassword, setShowNewPassword, "New Password")}

              <Text style={styles.updateLabel}>Confirm New Password:</Text>
              {renderPasswordField(confirmPassword, setConfirmPassword, showConfirmPassword, setShowConfirmPassword, "Confirm New Password")}

              {updatingPassword ? (
                <ActivityIndicator size="small" color="#2D4DFF" />
              ) : (
                <TouchableOpacity style={[styles.primaryBtn, { marginBottom: 30 }]} onPress={handleUpdatePassword}>
                  <Text style={styles.primaryBtnText}>Update Password</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 10,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginRight: 'auto',
  },
  logoutBtn: {
    backgroundColor: '#F8C7D0',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#333333',
    fontWeight: '600',
  },

  separator: { height: 1, backgroundColor: '#ccc', marginBottom: 15 },

  // Titles
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, color: '#2D4DFF' },
  sectionTitle: { fontSize: 18, marginBottom: 8, marginTop: 20, fontWeight: '600' },
  info: { fontSize: 16, marginBottom: 12, color: '#333333' },

  // Forms
  updateSection: { marginTop: 15 },
  updateLabel: { fontSize: 15, marginBottom: 6, color: '#555' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 20,
    backgroundColor: '#fff',
    color: '#333333',
  },
  passwordContainer: { marginBottom: 10, position: 'relative' },
  inputWithIcon: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 20,
    backgroundColor: '#fff',
    color: '#333333',
    paddingRight: 40, // space for eye icon
  },
  iconInsideInput: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -11 }],
  },
  horizontalLine: { height: 1, backgroundColor: '#eee', marginVertical: 10 },

  // Buttons
  primaryBtn: {
    backgroundColor: '#2D4DFF',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '600', fontSize: 18 },
});
