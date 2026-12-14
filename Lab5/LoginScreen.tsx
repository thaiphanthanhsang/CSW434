import {
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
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
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { SafeAreaView } from 'react-native-safe-area-context';

GoogleSignin.configure({
  webClientId:
    '784129957631-v1niipcdnte6trau53fdvn37588lecth.apps.googleusercontent.com',
});

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function login() {
    if (!email || !password) {
      Alert.alert('Sign in', 'Hãy nhập email và mật khẩu.');
      return;
    }
    signInWithEmailAndPassword(getAuth(), email, password)
      .then(userCredential => {
        console.log('Signed in:', userCredential.user.email);
      })
      .catch(error => {
        Alert.alert('Sign in', error.message);
      });
  }

  async function onGoogleButtonPress() {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      throw new Error('Google Sign-In was canceled');
    }
    const idToken = response.data.idToken;
    if (!idToken) {
      throw new Error('No ID token found');
    }
    const googleCredential = GoogleAuthProvider.credential(idToken);
    return signInWithCredential(getAuth(), googleCredential);
  }

  function forgotPassword() {
    if (!email) {
      Alert.alert('Forgot Password', 'Hãy nhập email trước.');
      return;
    }
    sendPasswordResetEmail(getAuth(), email)
      .then(() =>
        Alert.alert(
          'Forgot Password',
          'Hãy kiểm tra email để đặt lại mật khẩu.',
        ),
      )
      .catch(error => Alert.alert('Forgot Password', error.message));
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Welcome</Text>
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

      <Pressable style={styles.forgot} onPress={forgotPassword}>
        <Text style={styles.smallText}>Forgot Password ?</Text>
      </Pressable>

      <Pressable style={styles.signin} onPress={login}>
        <Text style={styles.signinText}>Sign in</Text>
      </Pressable>

      <View style={styles.divider}>
        <View style={styles.line} />
        <Pressable onPress={() => navigation.navigate('Register')}>
          <Text style={styles.smallText}>Or Sign up With</Text>
        </Pressable>
        <View style={styles.line} />
      </View>

      <Pressable
        style={styles.google}
        onPress={() =>
          onGoogleButtonPress()
            .then(() => console.log('Signed in with Google!'))
            .catch(error => Alert.alert('Google Sign-In', error.message))
        }
      >
        <Text style={styles.googleText}>G</Text>
      </Pressable>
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
    marginTop: 48,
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
  forgot: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  smallText: {
    fontSize: 14,
    color: '#333',
  },
  signin: {
    marginTop: 48,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#ee9cec',
    alignItems: 'center',
  },
  signinText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 32,
    gap: 10,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#ee9cec',
  },
  google: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f1ecf4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4285f4',
  },
});
