import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { BACKEND_URL } from '../constants';

export default function OTPVerificationScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [resendDisabled, setResendDisabled] = useState(true);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval: number | undefined;
    if (resendDisabled && timer > 0) {
      interval = window.setInterval(() => setTimer(prev => prev - 1), 1000);
    } else if (timer === 0) {
      setResendDisabled(false);
      setTimer(30);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [resendDisabled, timer]);

  const onVerifyOTP = async () => {
    Keyboard.dismiss();
    setError('');
    setLoading(true);

    if (!email) { setError('Email missing'); setLoading(false); return; }
    if (otp.length !== 6) { setError('Enter 6-digit OTP'); setLoading(false); return; }

    try {
      const response = await fetch(`${BACKEND_URL}/api/verify-otp-forgot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();

      if (data.success) {
        await AsyncStorage.setItem('resetEmail', email);

        Alert.alert('OTP Verified', 'Your OTP has been verified!', [
          {
            text: 'OK',
            onPress: () => router.push({ pathname: '/update-password', params: { email } }),
          },
        ]);
      } else {
        setError(data.message || 'OTP verification failed.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error, please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onResendOTP = async () => {
    if (!email) { Alert.alert('Error', 'Email missing'); return; }

    try {
      setResendDisabled(true);
      const response = await fetch(`${BACKEND_URL}/api/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (data.success) Alert.alert('OTP Sent', 'A new OTP has been sent to your email.');
      else { Alert.alert('Error', data.message || 'Unable to resend OTP'); setResendDisabled(false); }
    } catch (err) { Alert.alert('Error', 'Network error, try again'); setResendDisabled(false); }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f0f4ff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: 140, paddingVertical: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>

            {/* Logo */}
            <Image source={require('../assets/logo.png')} style={styles.logo} />

            <View style={styles.inner}>
              <Text style={styles.title}>Verify OTP</Text>
              <Text style={styles.subtitle}>
                Enter the 6-digit code sent to {email || 'your email'}
              </Text>

              <TextInput
                placeholder="000000"
                keyboardType="number-pad"
                style={styles.input}
                value={otp}
                onChangeText={setOtp}
                maxLength={6}
                textAlign="center"
                editable={!loading}
                autoFocus
              />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              {/* Verify OTP Button */}
              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={onVerifyOTP}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>

              {/* Resend OTP Button */}
              <TouchableOpacity
                style={[
                  styles.button,
                  resendDisabled
                    ? styles.buttonInverted // inverted color when disabled
                    : null
                ]}
                onPress={onResendOTP}
                disabled={resendDisabled || loading}
              >
                <Text
                  style={[
                    styles.buttonText,
                    resendDisabled ? styles.buttonTextInverted : null
                  ]}
                >
                  {resendDisabled ? `Resend OTP (${timer}s)` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => router.push('/login')}
                disabled={loading}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  logo: { width: 80, height: 80, resizeMode: 'contain', marginBottom: 20, alignSelf: 'center' },
  inner: {
    padding: 24,
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 3,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#2D4DFF',
    textAlign: 'center',
  },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 24, textAlign: 'center' },
  input: {
    width: '100%',
    height: 60,
    backgroundColor: '#f1f3ff',
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 4,
    borderWidth: 1,
    borderColor: '#d0d4e8',
  },
  error: { color: '#dc3545', marginBottom: 16, textAlign: 'center', fontSize: 14 },

  button: {
    width: '100%',
    backgroundColor: '#2D4DFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    backgroundColor: '#7b94ff',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 18,
  },
  // New style for inverted resend button
  buttonInverted: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#2D4DFF',
  },
  buttonTextInverted: {
    color: '#2D4DFF',
  },
  secondaryButton: {
    backgroundColor: '#F8C7D0',
  },
  secondaryButtonText: {
    color: '#333',
  },
});
