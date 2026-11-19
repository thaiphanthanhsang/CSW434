import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import NativeCompass from './specs/NativeCompass';

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export default function App() {
  const [heading, setHeading] = useState(0);
  const available = NativeCompass.isAvailable();

  useEffect(() => {
    if (!available) return;

    const sub = NativeCompass.onHeading(e => {
      if (Number.isFinite(e.azimuth)) setHeading(e.azimuth);
    });
    NativeCompass.start();

    return () => {
      sub.remove();
      NativeCompass.stop();
    };
  }, [available]);

  if (!available) {
    return (
      <View style={s.center}>
        <Text>Thiết bị không có đủ cảm biến la bàn.</Text>
      </View>
    );
  }

  const degree = Math.round(heading) % 360;
  const label = DIRS[Math.round(heading / 45) % 8];

  return (
    <View style={s.center}>
      <Text style={s.title}>Compass</Text>

      <View style={s.dial}>
        {/* vòng quay NGƯỢC chiều góc */}
        <View style={[s.ring, { transform: [{ rotate: `${-heading}deg` }] }]}>
          {Array.from({ length: 36 }, (_, i) => (
            <View
              key={i}
              style={[s.tickWrap, { transform: [{ rotate: `${i * 10}deg` }] }]}
            >
              <View style={[s.tick, i % 9 === 0 && s.tickBig]} />
            </View>
          ))}
          <Text style={[s.dirText, s.north]}>N</Text>
          <Text style={[s.dirText, s.east]}>E</Text>
          <Text style={[s.dirText, s.south]}>S</Text>
          <Text style={[s.dirText, s.west]}>W</Text>
        </View>

        {/* mũi tên đỏ cố định: hướng đầu máy đang quay về */}
        <View style={s.pointer} />

        <Text style={s.degree}>{degree}°</Text>
        <Text style={s.label}>{label}</Text>
      </View>
    </View>
  );
}

const D = 280;

const s = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f8ff',
  },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 30 },
  dial: {
    width: D,
    height: D,
    borderRadius: D / 2,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  ring: { ...StyleSheet.absoluteFill },
  tickWrap: { ...StyleSheet.absoluteFill, alignItems: 'center' },
  tick: { width: 2, height: 8, marginTop: 4, backgroundColor: '#94a3b8' },
  tickBig: { height: 16, backgroundColor: '#e8590c' },
  dirText: {
    position: 'absolute',
    width: 24,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#334155',
  },
  north: { top: 26, left: D / 2 - 12, color: '#d0021b' },
  south: { bottom: 26, left: D / 2 - 12 },
  east: { right: 26, top: D / 2 - 12 },
  west: { left: 26, top: D / 2 - 12 },
  pointer: {
    position: 'absolute',
    top: -14,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#d0021b',
  },
  degree: { fontSize: 44, fontWeight: '700', color: '#334155' },
  label: { fontSize: 18, color: '#64748b' },
});
