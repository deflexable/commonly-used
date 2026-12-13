import { useEffect, useMemo } from 'react';
import { Animated, StyleSheet, useAnimatedValue, View } from 'react-native';
import { usePrefferedSettings } from '../page_helper';
import { useTranslation } from '../locale';
import TextView from './TextView';
import { useIsOnline } from '../client_server';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDarkMode } from '../theme_helper';

const NoticeColor = {
  color: ['rgba(206, 163, 90, 1)', 'rgba(255, 215, 146, 1)'],
  blurNormal: 'rgba(244, 181, 72, 0.2)',
  medium: 'rgba(244, 181, 72, 0.15)',
  blurry: 'rgba(244, 181, 72, 0.1)'
}

export default function ({
  customMessage,
  style,
  statusHeight,
  makeStatusBarStyle,
  onBannerToggle,
  disable,
  forceShow,
  renderStatusTint,
  blinking
}) {
  const isDarkMode = useDarkMode();
  const { top: topSpacing } = useSafeAreaInsets();
  if (statusHeight === undefined) statusHeight = topSpacing;

  const settings = usePrefferedSettings();
  const isConnected = useIsOnline();
  const bannerVisible = !settings?.hide_net && !isConnected && typeof isConnected === 'boolean';
  const { translations } = useTranslation();

  const opacity = useAnimatedValue(1);

  const willShowTag = (bannerVisible && !disable) || forceShow;

  useEffect(() => {
    if (!blinking || !willShowTag) return;
    let hide;

    const timer =
      setInterval(() => {
        Animated.timing(opacity, {
          toValue: (hide = !hide) ? 0 : 1,
          duration: 900,
          delay: hide ? 300 : 0,
          useNativeDriver: false
        }).start();
      }, 1000);

    return () => {
      clearInterval(timer);
    }
  }, [!blinking, !willShowTag]);

  useEffect(() => {
    onBannerToggle?.(!!bannerVisible);
  }, [bannerVisible]);

  const bannerConStyle = useMemo(() => ({
    ...StyleSheet.flatten(makeStatusBarStyle),
    ...StyleSheet.flatten(style)
  }), [makeStatusBarStyle, style]);

  const bannerTxtStyle = useMemo(() => {
    return {
      alignSelf: 'center',
      marginTop: statusHeight,
      paddingHorizontal: 10,
      paddingVertical: 2,
      borderRadius: 10,
      backgroundColor: isDarkMode ? NoticeColor.medium : NoticeColor.blurry,
      borderWidth: 1,
      borderColor: NoticeColor.medium
    };
  }, [statusHeight, isDarkMode]);

  const bannerPlaceholderStyle = useMemo(() => {
    return {
      height: statusHeight,
      ...StyleSheet.flatten(makeStatusBarStyle),
      ...StyleSheet.flatten(style)
    };
  }, [statusHeight, makeStatusBarStyle, style]);

  if (willShowTag)
    return (
      <View style={bannerConStyle}>
        {renderStatusTint?.(true)}

        <Animated.View style={{ opacity }}>
          <TextView
            bold
            center
            uppercase
            forceColor={NoticeColor.color[isDarkMode ? 1 : 0]}
            forceSize={12}
            style={bannerTxtStyle}>
            {customMessage ? customMessage : translations.server_is_unreachable}
          </TextView>
        </Animated.View>
      </View>
    );

  return <>
    {renderStatusTint?.()}
    <View style={bannerPlaceholderStyle} />
  </>;
}