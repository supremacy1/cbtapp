import React from 'react';
import {
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Text } from 'react-native-paper';
import { colors } from '../theme';

const FEATURES = [
  {
    number: '01',
    title: 'Practice by subject',
    description: 'Build confidence with focused question sets for your exam.',
  },
  {
    number: '02',
    title: 'Sit a timed CBT',
    description: 'Move between questions and keep track of your time.',
  },
  {
    number: '03',
    title: 'Learn from every result',
    description: 'See your corrections and explanations after submission.',
  },
];

export default function Landing({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.topBar}>
          <View style={styles.brandLockup}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>J</Text>
            </View>
            <View>
              <Text style={styles.brandName}>JAMBSharp</Text>
              <Text style={styles.brandCaption}>EXAM PREPARATION PORTAL</Text>
            </View>
          </View>
          <Button compact onPress={() => navigation.navigate('Login')}>
            Sign in
          </Button>
        </View>

        <ImageBackground
          source={require('../assets/cbt1.jpeg')}
          resizeMode="cover"
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            <View style={styles.heroCopy}>
              <View style={styles.eyebrow}>
                <Text style={styles.eyebrowText}>JAMB  ·  WAEC  ·  POST-UTME</Text>
              </View>
              <Text variant="headlineLarge" style={styles.heroTitle}>
                Your next exam starts here.
              </Text>
              <Text style={styles.heroDescription}>
                Prepare with focused practice, realistic timed exams, and clear corrections.
              </Text>
              <Button
                mode="contained"
                buttonColor={colors.gold}
                textColor={colors.navy}
                contentStyle={styles.heroButtonContent}
                style={styles.heroButton}
                onPress={() => navigation.navigate('Register')}
              >
                Create a free account
              </Button>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>exam tracks</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>40</Text>
            <Text style={styles.statLabel}>practice questions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>Live</Text>
            <Text style={styles.statLabel}>score corrections</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionEyebrow}>STUDY SMARTER</Text>
          <Text variant="headlineSmall" style={styles.sectionTitle}>
            Everything you need to prepare
          </Text>
        </View>

        {FEATURES.map(feature => (
          <View key={feature.number} style={styles.featureCard}>
            <View style={styles.featureNumber}>
              <Text style={styles.featureNumberText}>{feature.number}</Text>
            </View>
            <View style={styles.featureCopy}>
              <Text variant="titleMedium" style={styles.featureTitle}>
                {feature.title}
              </Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          </View>
        ))}

        <View style={styles.bottomCta}>
          <Text variant="titleLarge" style={styles.bottomTitle}>
            Ready to get started?
          </Text>
          <Text style={styles.bottomDescription}>
            Create an account, choose your exam, and start practising.
          </Text>
          <Button
            mode="contained"
            contentStyle={styles.bottomButtonContent}
            onPress={() => navigation.navigate('Register')}
          >
            Get started
          </Button>
          <Button onPress={() => navigation.navigate('Login')}>
            I already have an account
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.green,
  },
  brandMarkText: { color: '#fff', fontSize: 24, fontWeight: '900' },
  brandName: { color: colors.navy, fontSize: 17, fontWeight: '800' },
  brandCaption: { marginTop: 2, color: colors.muted, fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  hero: { minHeight: 355, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.navy },
  heroImage: { borderRadius: 24 },
  heroOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 22,
    backgroundColor: 'rgba(10, 29, 48, 0.78)',
  },
  heroCopy: { alignItems: 'flex-start' },
  eyebrow: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  eyebrowText: { color: '#F6DCA8', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  heroTitle: { marginTop: 18, color: '#fff', fontWeight: '800', lineHeight: 39 },
  heroDescription: { marginTop: 10, color: '#E1E9EF', fontSize: 15, lineHeight: 22 },
  heroButton: { marginTop: 20, borderRadius: 10 },
  heroButtonContent: { minHeight: 48, paddingHorizontal: 8 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.green, fontSize: 18, fontWeight: '800' },
  statLabel: { marginTop: 3, color: colors.muted, fontSize: 10, textAlign: 'center' },
  statDivider: { width: 1, height: 30, backgroundColor: colors.line },
  sectionHeading: { marginTop: 30, marginBottom: 12 },
  sectionEyebrow: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  sectionTitle: { marginTop: 6, color: colors.navy, fontWeight: '800' },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    padding: 15,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  featureNumber: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.greenLight,
  },
  featureNumberText: { color: colors.green, fontWeight: '800' },
  featureCopy: { flex: 1, marginLeft: 13 },
  featureTitle: { color: colors.navy, fontWeight: '700' },
  featureDescription: { marginTop: 3, color: colors.muted, fontSize: 13, lineHeight: 19 },
  bottomCta: {
    alignItems: 'center',
    marginTop: 24,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#E9F1EF',
  },
  bottomTitle: { color: colors.navy, fontWeight: '800' },
  bottomDescription: { marginTop: 6, marginBottom: 16, color: colors.muted, textAlign: 'center' },
  bottomButtonContent: { minHeight: 46, paddingHorizontal: 18 },
});
