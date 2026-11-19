import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import NativeNfc, { type TagEvent } from './specs/NativeNfc';

export default function App() {
  const [tag, setTag] = useState<TagEvent | null>(null);
  const supported = NativeNfc.isSupported();
  const enabled = NativeNfc.isEnabled();

  useEffect(() => {
    if (!supported) return;

    // TODO 1: đăng ký listener: const sub = NativeNfc.onTag(t => ...)  -> setTag(t)
    const sub = NativeNfc.onTag(t => setTag(t));
    // TODO 2: gọi NativeNfc.startScan()
    NativeNfc.startScan();

    return () => {
      // TODO 3: sub.remove() và NativeNfc.stopScan()
      sub.remove();
      NativeNfc.stopScan();
    };
  }, [supported]);

  if (!supported) {
    return (
      <View style={s.center}>
        <Text>Thiết bị này không hỗ trợ NFC</Text>
      </View>
    );
  }

  return (
    <View style={s.center}>
      {!enabled && (
        <Text style={s.error}>NFC đang tắt. Hãy bật trong Cài đặt.</Text>
      )}
      <Text style={s.hint}>Đưa thẻ NFC lại gần mặt lưng điện thoại</Text>

      {tag && (
        <View style={s.card}>
          <Text>ID: {tag.id}</Text>
          <Text>Công nghệ: {tag.techs}</Text>
          <Text>Nội dung: {tag.text || '(không có NDEF)'}</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  error: { color: 'red', marginBottom: 8 },
  hint: { marginBottom: 16 },
  card: {
    alignSelf: 'stretch',
    backgroundColor: '#eee',
    padding: 16,
    borderRadius: 8,
  },
});
