// ✅ Must be first to polyfill crypto.getRandomValues (fixes upload crash)
import 'react-native-get-random-values';

import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from '../firebase/config';

import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Index() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        router.replace('/main/Profile');
      } else {
        setCheckingAuth(false);
      }
    });
    return unsub;
  }, []);

  if (checkingAuth) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[
        '#b41203ff',
        '#b41203ff',
        '#b41203ff',
        '#b41203ff',
        '#b41203ff',
        '#7d0606ff',
      ]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* ✅ Static Jollibee Logo */}
      <Image
        source={require('../assets/images/Jollibee.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.subheader}>Jollibee</Text>
      <Text style={styles.subtitle}>Aroma Delicious</Text>

      <TouchableOpacity
        style={styles.getStartedButton}
        onPress={() => router.push('/access/SignIn')}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#031630ff',
  },
  logo: {
    width: 230,
    height: 230,
    marginBottom: 0,
  },
  subheader: {
    fontSize: 65,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: 'Cursive',
  },
  subtitle: {
    fontSize: 25,
    color: '#f0f0f0',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  getStartedButton: {
    backgroundColor: '#fffdfdff',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  buttonText: {
    color: '#ff0000ff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Cursive',
  },
});
