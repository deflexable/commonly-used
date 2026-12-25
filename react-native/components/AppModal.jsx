import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Dimensions, View } from "react-native";
import { Colors } from '@/src/utils/values';
import listeners, { EVENT_NAMES } from '../listeners';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SnapSheetModal } from 'react-native-snap-sheet';
import { useDarkMode } from '../theme_helper';

/**
 * @typedef {object} SnapSheetModalExtraProps
 * @property {string} [modalName]
 * @property {number | ((dim: import("react-native").ScaledSize) => number) | [import("react-native").ScaledSize, Array<>]} [modalHeight]
 * @property {[string, string] | undefined} [modalBackGround]
 */

/**
 * @type {React.FC<React.ComponentProps<typeof import('react-native-snap-sheet').SnapSheetModal> & SnapSheetModalExtraProps>}
 */
const AppModal = forwardRef(({
  onStateChanged,
  children,
  disabled,
  modalName,
  modalBackGround,
  centered,
  style,
  disableBackHandler,
  modalHeight,
  ...restProps
}, ref) => {
  const isDarkMode = useDarkMode();

  const [isOpen, setOpen] = useState(false);

  const isFocused = modalName || useIsFocused();
  const navigation = !modalName && useNavigation();

  const [sizing, setSizing] = useState(() => Dimensions.get('window'));

  const isHeightFunc = typeof modalHeight === 'function';
  const isHeightArray = Array.isArray(modalHeight);

  const thisHeight =
    useMemo(() => {
      if (isHeightFunc) {
        return [modalHeight(sizing)];
      } else if (isHeightArray) {
        return [modalHeight[0](sizing)];
      }
    },
      isHeightFunc ? [sizing, undefined]
        : isHeightArray ? [sizing, ...modalHeight[1]]
          : [undefined, undefined]
    );

  if (thisHeight) {
    modalHeight = thisHeight[0];
  }

  useEffect(() => {
    if (!thisHeight) return;
    const listener = Dimensions.addEventListener('change', ({ window }) => {
      setSizing(window);
    });
    return () => {
      listener.remove();
    }
  }, [!thisHeight]);

  const toggleGestureEnabled = (enabled) => {
    if (navigation) {
      navigation.setOptions({ gestureEnabled: !!enabled && undefined });
    } else if (modalName) {
      listeners.dispatch(EVENT_NAMES.lockedModalListener);
    }
  }

  useEffect(() => {
    if (isOpen && isFocused) {
      if (disabled) {
        if (modalName) LockedFixedModal[modalName] = true;
        toggleGestureEnabled(false);
      }

      return () => {
        if (disabled) {
          if (modalName && Object.hasOwn(LockedFixedModal, modalName)) {
            delete LockedFixedModal[modalName];
          }
          toggleGestureEnabled(true);
        }
      }
    }
  }, [isOpen, !!disabled, isFocused]);

  if (!centered && modalBackGround === undefined)
    modalBackGround = [Colors.white, Colors.modalBlack];

  const modalStyle = useMemo(() => ({
    ...centered ? {} : {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      width: '100%',
      maxWidth: MaxModalWidth,
      alignSelf: 'center'
      // overflow: 'hidden'
    },
    ...modalBackGround ? { backgroundColor: modalBackGround[isDarkMode ? 1 : 0] } : {},
    ...style,
  }), [isDarkMode, `${modalBackGround}`, style]);

  return (
    <SnapSheetModal
      backdropColor={isDarkMode ? 'rgba(0, 0, 0, 0.7)' : undefined}
      {...restProps}
      {...(restProps.fillScreen && !modalName && !isFocused) ? { containerStyle: fillScreenStyle } : {}}
      ref={ref}
      disabled={disabled}
      disableBackHandler={disableBackHandler || !isFocused}
      style={modalStyle}
      centered={centered}
      handleColor={isDarkMode ? Colors.gray : Colors.borderColor}
      modalHeight={modalHeight}
      onStateChanged={s => {
        setOpen(s !== 'closed');
        onStateChanged?.(s);
      }}>
      {children}
    </SnapSheetModal>
  );
});

const fillScreenStyle = { opacity: 0, zIndex: -99, elevation: 0 };

export const LockedFixedModal = {
  loadingTrans: false
};

export default AppModal;

export const PlainModalBG = [Colors.appBackgroundColor, Colors.black];
export const MaxModalWidth = 750;

/**
 * @type {AppModal}
 */
export const ModalScreen = forwardRef(({ onClosed, autoOpen = true, ...restProps }, ref) => {
  const navigation = useNavigation();
  const modalRef = useRef();

  useImperativeHandle(ref, () => ({
    open: () => modalRef.current.open(),
    close: () => modalRef.current.close(),
    middleSnap: () => modalRef.current.middleSnap()
  }), []);

  useEffect(() => {
    if (autoOpen)
      requestAnimationFrame(() => {
        modalRef.current.open();
      });
  }, []);

  return (
    <View style={styling.flexer}>
      <AppModal
        {...restProps}
        ref={modalRef}
        onClosed={() => {
          navigation.goBack();
          onClosed?.();
        }} />
    </View>
  );
});

const styling = {
  flexer: { flex: 1 }
};

export const MODAL_HANDLER_HEIGHT = 19;