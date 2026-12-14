import {
  createUserWithEmailAndPassword,
  getAuth,
} from '@react-native-firebase/auth';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function register() {
    if (!email || !password) {
      Alert.alert('Register', 'Hãy nhập email và mật khẩu.');
      return;
    }
    createUserWithEmailAndPassword(getAuth(), email, password)
      .then(() => {
        console.log('User account created & signed in!');
      })
      .catch(error => {
        const messages: Record<string, string> = {
          'auth/email-already-in-use': 'Email này đã được sử dụng.',
          'auth/invalid-email': 'Email không hợp lệ.',
          'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
        };
        Alert.alert('Register', messages[error.code] ?? error.message);
      });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View>
        <Text style={styles.title}>Register</Text>
        <Text style={styles.subtitle}>Taking - Note</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#777"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#777"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Pressable style={styles.signup} onPress={register}>
          <Text style={styles.signupText}>Sign up</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  title: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 48,
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    height: 56,
    marginBottom: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f1f1f1',
    color: '#222',
  },
  smallText: {
    fontSize: 14,
    color: '#333',
  },
  signup: {
    marginTop: 48,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#ee9cec',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
});
