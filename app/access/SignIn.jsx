import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import { auth } from '../../firebase/config';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/main/Profile');
    } catch (error) {
      Alert.alert('Login Error', error.message);
    }
  };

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
      {/* Jollibee Logo */}
      <Image
        source={require('../../assets/images/Jollibee.png')}
        style={styles.logo}
      />
      <Text style={styles.pageTitle}>Jollibee</Text>

    

      <View style={styles.card}>
        <Text style={styles.header}>Log In</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.loginBtn} onPress={handleSignIn}>
          <Text style={styles.btnText}>Log In</Text>
        </TouchableOpacity>

        <Text style={{ color: '#fff', fontSize: 15 }}>
          Don't have an account?{' '}
          <Text
            style={{ fontWeight: 'bold', fontSize: 18, color: '#480402ff' }}
            onPress={() => router.replace('/access/SignUp')}
          >
            Sign Up
          </Text>
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%', // fixed 0% to 100%
  },
  pageTitle: {
    fontSize: 65,
    fontWeight: 'bold',
    color: '#ffffffff',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 0,
    fontFamily: 'Cursive',
  },
   logo: {
    width: 200,
    height: 200,
    marginBottom: 0,
  },
  card: {
    backgroundColor: 'transparent',
    padding: 0,
    borderRadius: 10,
    width: '65%',
    alignItems: 'center',
    marginBottom: 35,
  },
  header: {
    fontSize: 35,
    fontWeight: 'bold',
    marginBottom: 8,
    fontFamily: 'Cursive',
    color: 'white',
  },
  subHeader: {
    fontSize: 25,
    marginBottom: 20,
    color: 'white',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    backgroundColor: 'white',
  },
  loginBtn: {
    backgroundColor: '#6e0a0aff',
    paddingVertical: 10,
    borderRadius: 5,
    width: '100%',
    marginBottom: 10,
  },
  btnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  switchLink: {
    marginTop: 10,
  },
});
