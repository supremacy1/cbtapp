import React, { useState, useEffect, useRef } from 'react';
import { View, FlatList, Image, Dimensions, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

const { width } = Dimensions.get('window');

const SLIDES = [
  { id: '1', title: 'Welcome', image: require('../assets/cbt1.jpeg') },
  { id: '2', title: 'Practice', image: require('../assets/cbt2.jpeg') },
  { id: '3', title: 'Succeed', image: require('../assets/cbt3.jpeg') },
];

export default function Slideshow() {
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
  );
}

const styles = StyleSheet.create({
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
});