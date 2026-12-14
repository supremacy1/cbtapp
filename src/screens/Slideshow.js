import React from 'react';
import { ImageBackground, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../theme';

export default function Slideshow() {
  const { width } = useWindowDimensions();
  const compact = width < 380;

  return (
    <ImageBackground
      source={require('../assets/cbt2.jpeg')}
      resizeMode="cover"
      style={[styles.banner, compact && styles.compactBanner]}
      imageStyle={styles.image}
    >
      <View style={[styles.overlay, compact && styles.compactOverlay]}>
        <View style={styles.brandRow}>
          <View style={[styles.mark, compact && styles.compactMark]}>
            <Text style={styles.markText}>J</Text>
          </View>
          <View style={styles.brandText}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.brand}>JAMBSharp</Text>
            <Text numberOfLines={2} adjustsFontSizeToFit style={styles.tagline}>
              YOUR CBT PREPARATION PORTAL
            </Text>
          </View>
        </View>
        <Text
          numberOfLines={2}
          adjustsFontSizeToFit
          style={[styles.bannerMessage, compact && styles.compactBannerMessage]}
        >
          Prepare with focus.{"\n"}Walk in with confidence.
        </Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 190,
    marginHorizontal: 20,
    marginTop: 16,
    overflow: 'hidden',
    borderRadius: 22,
  },
  compactBanner: { height: 170, marginHorizontal: 12, borderRadius: 18 },
  image: { borderRadius: 22 },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'rgba(11, 31, 51, 0.78)',
  },
  compactOverlay: { padding: 16 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandText: { flex: 1 },
  mark: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 13,
    backgroundColor: colors.gold,
  },
  compactMark: { width: 38, height: 38 },
  markText: { color: colors.navy, fontSize: 24, fontWeight: '900' },
  brand: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 0.2 },
  tagline: { marginTop: 2, color: '#D5E2EA', fontSize: 9, fontWeight: '700', letterSpacing: 1.1 },
  bannerMessage: { color: '#fff', fontSize: 20, lineHeight: 26, fontWeight: '700' },
  compactBannerMessage: { fontSize: 18, lineHeight: 23 },
});
