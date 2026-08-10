import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from 'react-native-reanimated';

import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';

const HEADER_HEIGHT = 250;

type Props = PropsWithChildren<{
  headerImage: ReactElement;
  headerBackgroundColor: { dark: string; light: string };
  headerImageForeground?: ReactElement;
  headerImageForeground2?: ReactElement;
}>;

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
  headerImageForeground,
  headerImageForeground2
}: Props) {
  const backgroundColor = useThemeColor({}, 'background');
  const colorScheme = useColorScheme() ?? 'light';
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [0, HEADER_HEIGHT, 500],
            [0, HEADER_HEIGHT, 500]
          ),
        },
        {
          scale: interpolate(scrollOffset.value, [-HEADER_HEIGHT, 0, HEADER_HEIGHT], [2, 1, 0]),
        },
      ], opacity: interpolate(
      scrollOffset.value,
      [0, 100],
      [1, 0] )
    };
  });

    const headerForegroundAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
     {
        translateX: interpolate(
          scrollOffset.value,
          [0, 100, HEADER_HEIGHT],
          [0, -300, -600], 
          'clamp'
        ),
      },
        {
          scale: interpolate(scrollOffset.value, [-HEADER_HEIGHT, 0, HEADER_HEIGHT], [2, 1, 0.5]),
        },
      ], opacity: interpolate(
      scrollOffset.value,
      [0, HEADER_HEIGHT],
      [1, 0] )
    };
  });

      const headerForeground2AnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
     {
        translateX: interpolate(
          scrollOffset.value,
          [0, 100, HEADER_HEIGHT],
          [0, 500, 1000], 
          'clamp'
        ),
      },
        {
          scale: interpolate(scrollOffset.value, [-HEADER_HEIGHT, 0, HEADER_HEIGHT], [2, 1, 0.5]),
        },
      ], opacity: interpolate(
      scrollOffset.value,
      [0, HEADER_HEIGHT],
      [1, 0] )
    };
  });

  return (
    <Animated.ScrollView
      ref={scrollRef}
      style={{ backgroundColor, flex: 1 }}
      scrollEventThrottle={16}>
      <Animated.View
        style={[
          styles.header,
          { backgroundColor: headerBackgroundColor[colorScheme] },
          headerAnimatedStyle,
        ]}>
        {headerImage}
      </Animated.View>
      <Animated.View style={[ styles.icon, headerForegroundAnimatedStyle]}>
              {headerImageForeground}
          </Animated.View>
       <Animated.View style={[ styles.icon, headerForeground2AnimatedStyle]}>
              {headerImageForeground2}
          </Animated.View>  
      <ThemedView style={styles.content}>{children}</ThemedView>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  icon:{
    position: 'absolute',
    zIndex: 10,
    top: '20%',
    height: 100,
    width: 100,
    left: '20%' ,
  },
  content: {
    flex: 1,
    padding: 32,
    gap: 16,
    overflow: 'hidden',
  },
});
