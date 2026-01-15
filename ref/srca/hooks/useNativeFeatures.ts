import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, Token, PushNotificationSchema } from '@capacitor/push-notifications';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Filesystem, Directory, WriteFileResult } from '@capacitor/filesystem';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { useToast } from '@/hooks/use-toast';

export interface NativeFeatures {
  isNative: boolean;
  // Push Notifications
  pushToken: string | null;
  requestPushPermission: () => Promise<boolean>;
  // Camera
  takePhoto: () => Promise<Photo | null>;
  pickFromGallery: () => Promise<Photo | null>;
  // Location
  getCurrentLocation: () => Promise<Position | null>;
  watchLocation: (callback: (position: Position) => void) => Promise<string | null>;
  clearLocationWatch: (watchId: string) => Promise<void>;
  // Files
  saveFile: (fileName: string, data: string) => Promise<WriteFileResult | null>;
  readFile: (fileName: string) => Promise<string | null>;
  // Haptics
  hapticImpact: (style?: 'light' | 'medium' | 'heavy') => Promise<void>;
  hapticNotification: (type?: 'success' | 'warning' | 'error') => Promise<void>;
  hapticSelection: () => Promise<void>;
}

export function useNativeFeatures(): NativeFeatures {
  const { toast } = useToast();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const isNative = Capacitor.isNativePlatform();

  // Initialize push notifications
  useEffect(() => {
    if (!isNative) return;

    const setupPush = async () => {
      // Add listeners
      await PushNotifications.addListener('registration', (token: Token) => {
        console.log('Push registration success:', token.value);
        setPushToken(token.value);
      });

      await PushNotifications.addListener('registrationError', (error) => {
        console.error('Push registration error:', error);
      });

      await PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
        console.log('Push notification received:', notification);
        toast({
          title: notification.title || 'إشعار جديد',
          description: notification.body || '',
        });
      });

      await PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('Push notification action performed:', notification);
      });
    };

    setupPush();

    return () => {
      PushNotifications.removeAllListeners();
    };
  }, [isNative, toast]);

  // Request push permission
  const requestPushPermission = useCallback(async (): Promise<boolean> => {
    if (!isNative) {
      console.log('Push notifications not available on web');
      return false;
    }

    try {
      const permission = await PushNotifications.requestPermissions();
      
      if (permission.receive === 'granted') {
        await PushNotifications.register();
        return true;
      }
      
      toast({
        title: 'تم رفض الإذن',
        description: 'يرجى السماح بالإشعارات من إعدادات الجهاز',
        variant: 'destructive'
      });
      return false;
    } catch (error) {
      console.error('Error requesting push permission:', error);
      return false;
    }
  }, [isNative, toast]);

  // Take photo with camera
  const takePhoto = useCallback(async (): Promise<Photo | null> => {
    try {
      const permission = await Camera.requestPermissions({ permissions: ['camera'] });
      
      if (permission.camera !== 'granted') {
        toast({
          title: 'تم رفض إذن الكاميرا',
          description: 'يرجى السماح بالوصول للكاميرا من الإعدادات',
          variant: 'destructive'
        });
        return null;
      }

      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });

      return photo;
    } catch (error) {
      console.error('Error taking photo:', error);
      return null;
    }
  }, [toast]);

  // Pick from gallery
  const pickFromGallery = useCallback(async (): Promise<Photo | null> => {
    try {
      const permission = await Camera.requestPermissions({ permissions: ['photos'] });
      
      if (permission.photos !== 'granted') {
        toast({
          title: 'تم رفض إذن المعرض',
          description: 'يرجى السماح بالوصول للصور من الإعدادات',
          variant: 'destructive'
        });
        return null;
      }

      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos
      });

      return photo;
    } catch (error) {
      console.error('Error picking from gallery:', error);
      return null;
    }
  }, [toast]);

  // Get current location
  const getCurrentLocation = useCallback(async (): Promise<Position | null> => {
    try {
      const permission = await Geolocation.requestPermissions();
      
      if (permission.location !== 'granted') {
        toast({
          title: 'تم رفض إذن الموقع',
          description: 'يرجى السماح بالوصول للموقع من الإعدادات',
          variant: 'destructive'
        });
        return null;
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });

      return position;
    } catch (error) {
      console.error('Error getting location:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في تحديد الموقع',
        variant: 'destructive'
      });
      return null;
    }
  }, [toast]);

  // Watch location
  const watchLocation = useCallback(async (callback: (position: Position) => void): Promise<string | null> => {
    try {
      const permission = await Geolocation.requestPermissions();
      
      if (permission.location !== 'granted') {
        return null;
      }

      const watchId = await Geolocation.watchPosition(
        { enableHighAccuracy: true },
        (position, err) => {
          if (err) {
            console.error('Watch position error:', err);
            return;
          }
          if (position) {
            callback(position);
          }
        }
      );

      return watchId;
    } catch (error) {
      console.error('Error watching location:', error);
      return null;
    }
  }, []);

  // Clear location watch
  const clearLocationWatch = useCallback(async (watchId: string): Promise<void> => {
    await Geolocation.clearWatch({ id: watchId });
  }, []);

  // Save file
  const saveFile = useCallback(async (fileName: string, data: string): Promise<WriteFileResult | null> => {
    try {
      const result = await Filesystem.writeFile({
        path: fileName,
        data: data,
        directory: Directory.Documents
      });

      toast({
        title: 'تم الحفظ',
        description: `تم حفظ الملف: ${fileName}`
      });

      return result;
    } catch (error) {
      console.error('Error saving file:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في حفظ الملف',
        variant: 'destructive'
      });
      return null;
    }
  }, [toast]);

  // Read file
  const readFile = useCallback(async (fileName: string): Promise<string | null> => {
    try {
      const result = await Filesystem.readFile({
        path: fileName,
        directory: Directory.Documents
      });

      return typeof result.data === 'string' ? result.data : null;
    } catch (error) {
      console.error('Error reading file:', error);
      return null;
    }
  }, []);

  // Haptic impact feedback
  const hapticImpact = useCallback(async (style: 'light' | 'medium' | 'heavy' = 'medium'): Promise<void> => {
    if (!isNative) {
      // Fallback for web - use Vibration API if available
      if ('vibrate' in navigator) {
        navigator.vibrate(style === 'light' ? 10 : style === 'medium' ? 20 : 30);
      }
      return;
    }

    try {
      const impactStyle = style === 'light' ? ImpactStyle.Light : style === 'heavy' ? ImpactStyle.Heavy : ImpactStyle.Medium;
      await Haptics.impact({ style: impactStyle });
    } catch (error) {
      console.error('Error with haptic impact:', error);
    }
  }, [isNative]);

  // Haptic notification feedback
  const hapticNotification = useCallback(async (type: 'success' | 'warning' | 'error' = 'success'): Promise<void> => {
    if (!isNative) {
      if ('vibrate' in navigator) {
        navigator.vibrate(type === 'error' ? [50, 50, 50] : type === 'warning' ? [30, 30] : 20);
      }
      return;
    }

    try {
      const notificationType = type === 'success' ? NotificationType.Success : type === 'error' ? NotificationType.Error : NotificationType.Warning;
      await Haptics.notification({ type: notificationType });
    } catch (error) {
      console.error('Error with haptic notification:', error);
    }
  }, [isNative]);

  // Haptic selection feedback (light tap)
  const hapticSelection = useCallback(async (): Promise<void> => {
    if (!isNative) {
      if ('vibrate' in navigator) {
        navigator.vibrate(5);
      }
      return;
    }

    try {
      await Haptics.selectionStart();
      await Haptics.selectionEnd();
    } catch (error) {
      console.error('Error with haptic selection:', error);
    }
  }, [isNative]);

  return {
    isNative,
    pushToken,
    requestPushPermission,
    takePhoto,
    pickFromGallery,
    getCurrentLocation,
    watchLocation,
    clearLocationWatch,
    saveFile,
    readFile,
    hapticImpact,
    hapticNotification,
    hapticSelection
  };
}
