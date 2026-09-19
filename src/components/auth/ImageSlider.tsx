import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface ImageSliderProps {
  image: ImageSourcePropType;
  height?: number;
}

export const ImageSlider: React.FC<ImageSliderProps> = ({
  image,
  height: sliderHeight = height * 0.4,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { height: sliderHeight }]}>
      <Image source={image} style={styles.image} resizeMode="cover" />

      {/* Gradient overlay for smooth transition to form */}
      <LinearGradient
        colors={['transparent', theme.colors.background]}
        style={styles.gradient}
        pointerEvents="none"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width,
    position: 'relative',
  },
  image: {
    width: width,
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
});
