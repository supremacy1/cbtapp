import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, Image, Dimensions, ScrollView, FlatList } from 'react-native';
import { Text, Button } from 'react-native-paper';

const { width } = Dimensions.get('window');

const SLIDES = [
  { id: '1', title: 'Welcome', image: require('../assets/cbt1.jpeg') },
  { id: '2', title: 'Practice', image: require('../assets/cbt2.jpeg') },
  { id: '3', title: 'Succeed', image: require('../assets/cbt3.jpeg') },
];

export default function Landing({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      let nextIndex = currentIndex + 1;
      if (nextIndex >= SLIDES.length) {
        nextIndex = 0;
      }
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const onMomentumScrollEnd = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const renderSlide = ({ item }) => (
    <View style={styles.slide}>
      <Image source={item.image} style={styles.slideImage} resizeMode="cover" />
      <View style={styles.slideOverlay}>
        <Text variant="headlineSmall" style={styles.slideText}>{item.title}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Slideshow Header */}
      <View style={styles.slideshowContainer}>
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          getItemLayout={(data, index) => ({ length: width, offset: width * index, index })}
        />
      </View>

      <ScrollView style={styles.middleScroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text variant="headlineMedium" style={styles.centerText}>
            CBT Mobile App
          </Text>

          <Text style={[styles.centerText, styles.subtitle]}>
            Practice • Test • Succeed
          </Text>

          {/* Middle Section with Border and Image */}
          <View style={styles.infoSection}>
            <Image
              source={require('../assets/cbt5.jpg')}
              style={styles.infoImage}
            />
            <Text style={styles.infoDescription}>
              Access thousands of past questions and take timed tests to improve your speed and accuracy.
            </Text>
            
          </View>
          <View style={styles.infoSection}>
            <Image
              source={require('../assets/cbt6.jpg')}
              style={styles.infoImage}
            />
            <Text style={styles.infoDescription}>
              Access thousands of past questions and take timed tests to improve your speed and accuracy.
            </Text>
            
          </View>
          <View style={styles.infoSection}>
            <Image
              source={require('../assets/cbt4.jpg')}
              style={styles.infoImage}
            />
            <Text style={styles.infoDescription}>
              Access thousands of past questions and take timed tests to improve your speed and accuracy.
            </Text>
            
          </View>
          <View style={styles.infoSection}>
            <Image
              source={require('../assets/cbt5.jpg')}
              style={styles.infoImage}
            />
            <Text style={styles.infoDescription}>
              Access thousands of past questions and take timed tests to improve your speed and accuracy.
            </Text>
            
          </View>
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          style={styles.registerButton}
          onPress={() => navigation.navigate('Register')}
        >
          Register
        </Button>

        <Button
          mode="outlined"
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          Login
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  middleScroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  slideshowContainer: {
    height: 200,
  },
  slide: {
    width: width,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideImage: {
    ...StyleSheet.absoluteFillObject,
  },
  slideOverlay: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 10,
    borderRadius: 5,
  },
  slideText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  centerText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
  subtitle: {
    marginVertical: 10,
    color: '#666',
  },
  infoSection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 15,
    backgroundColor: '#fafafa',
    alignItems: 'center',
  },
  infoImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: 12,
  },
  infoDescription: {
    textAlign: 'center',
    lineHeight: 20,
    color: '#444',
  },
  buttonContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  registerButton: {
    marginBottom: 15,
    paddingVertical: 6,
  },
  loginButton: {
    paddingVertical: 6,
  },
});
