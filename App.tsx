/**
 * Zoloz React Native Demo
 * Modern UI with TypeScript and Auto-Save
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  StatusBar,
  NativeModules,
} from 'react-native';
import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

const {ZolozKit} = NativeModules;

// Storage keys
const STORAGE_KEYS = {
  HOST: '@zoloz_demo_host',
  API: '@zoloz_demo_api',
  DOC: '@zoloz_demo_doc',
  LEVEL: '@zoloz_demo_level',
};

// Default values
const DEFAULT_CONFIG = {
  host: 'http://lan_ip:lan_port',
  api: '/api/realid/initialize',
  doc: '00000001003',
  level: 'REALID0002',
};

// Type definitions
interface ZolozKitConstants {
  ZLZ_LOCAL_KEY: string;
  ZLZ_CHAMELEON_KEY: string;
  ZLZ_PUB_KEY: string;
}

interface ZolozKitModule {
  getMetaInfo(callback: (metainfo: string) => void): void;
  getConstants(): ZolozKitConstants;
  start(
    clientCfg: string,
    params: Record<string, string>,
    callback: (result: string | boolean) => void,
  ): void;
}

interface RequestData {
  metaInfo: string;
  serviceLevel: string;
  docType: string;
}

interface FetchOptions {
  method: string;
  body: string;
  headers: {
    Accept: string;
    'Content-Type': string;
  };
}

interface ApiResponse {
  clientCfg?: string;
  [key: string]: unknown;
}

// Input field component
interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'url' | 'numeric';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'none',
}) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  </View>
);

const App: React.FC = () => {
  const [host, setHost] = useState<string>(DEFAULT_CONFIG.host);
  const [api, setApi] = useState<string>(DEFAULT_CONFIG.api);
  const [doc, setDoc] = useState<string>(DEFAULT_CONFIG.doc);
  const [level, setLevel] = useState<string>(DEFAULT_CONFIG.level);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState<boolean>(true);

  // Load saved configuration on mount
  useEffect(() => {
    loadSavedConfig();
  }, []);

  const loadSavedConfig = async (): Promise<void> => {
    try {
      const [savedHost, savedApi, savedDoc, savedLevel] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.HOST),
        AsyncStorage.getItem(STORAGE_KEYS.API),
        AsyncStorage.getItem(STORAGE_KEYS.DOC),
        AsyncStorage.getItem(STORAGE_KEYS.LEVEL),
      ]);

      if (savedHost) setHost(savedHost);
      if (savedApi) setApi(savedApi);
      if (savedDoc) setDoc(savedDoc);
      if (savedLevel) setLevel(savedLevel);
    } catch (error) {
      console.error('Failed to load saved config:', error);
    } finally {
      setIsLoadingConfig(false);
    }
  };

  const saveConfig = async (): Promise<boolean> => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.HOST, host),
        AsyncStorage.setItem(STORAGE_KEYS.API, api),
        AsyncStorage.setItem(STORAGE_KEYS.DOC, doc),
        AsyncStorage.setItem(STORAGE_KEYS.LEVEL, level),
      ]);
      return true;
    } catch (error) {
      console.error('Failed to save config:', error);
      return false;
    }
  };

  const handleStart = async (): Promise<void> => {
    if (!host || !api) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Auto-save configuration before starting
    const saved = await saveConfig();
    if (!saved) {
      Alert.alert('Warning', 'Failed to save configuration, but continuing...');
    }

    setLoading(true);
    try {
      (ZolozKit as ZolozKitModule).getMetaInfo(async (metainfo: string) => {
        try {
          const requestData: RequestData = {
            metaInfo: metainfo,
            serviceLevel: level,
            docType: doc,
          };

          const url = `${host}${api}`;
          const opts: FetchOptions = {
            method: 'POST',
            body: JSON.stringify(requestData),
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
          };

          let chameleonPath: string;
          if (Platform.OS === 'android') {
            chameleonPath = `${RNFS.DocumentDirectoryPath}/config_realId.zip`;
            const result = await RNFS.copyFileAssets(
              'config_realId.zip',
              chameleonPath,
            );
            console.log(`${chameleonPath}, copy result: ${result}`);
          } else {
            chameleonPath = `${RNFS.MainBundlePath}/config_realId.zip`;
            console.log(`bundle path==${chameleonPath}`);
            const result = await RNFS.readFile(chameleonPath, 'base64');
            console.log(
              `${chameleonPath}, read result length: ${result.length}`,
            );
          }

          const exists = await RNFS.exists(chameleonPath);
          if (!exists) {
            Alert.alert('Error', 'Chameleon file not found');
            setLoading(false);
            return;
          }

          const response = await fetch(url, opts);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const jsonData: ApiResponse = await response.json();
          console.log(jsonData);

          const {ZLZ_LOCAL_KEY, ZLZ_CHAMELEON_KEY} = (
            ZolozKit as ZolozKitModule
          ).getConstants();
          const clientCfg = jsonData.clientCfg;

          if (!clientCfg) {
            Alert.alert('Error', 'Invalid response: clientCfg not found');
            setLoading(false);
            return;
          }

          (ZolozKit as ZolozKitModule).start(
            clientCfg,
            {
              [ZLZ_LOCAL_KEY]: 'en',
              [ZLZ_CHAMELEON_KEY]: chameleonPath,
            },
            (result: string | boolean) => {
              setLoading(false);
              Alert.alert('Result', String(result), [
                {text: 'OK', onPress: () => console.log('OK Pressed!')},
              ]);
              console.log(result);
            },
          );
        } catch (error: unknown) {
          setLoading(false);
          const errorMessage =
            error instanceof Error ? error.message : String(error);
          Alert.alert('Error', errorMessage);
          console.error(error);
        }
      });
    } catch (error: unknown) {
      setLoading(false);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      Alert.alert('Error', errorMessage);
      console.error(error);
    }
  };

  if (isLoadingConfig) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading configuration...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>ZOLOZ Demo</Text>
              <Text style={styles.headerSubtitle}>
                Real ID Verification SDK
              </Text>
            </View>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Configuration</Text>
            <Text style={styles.cardDescription}>
              Configure the server endpoint and verification parameters
            </Text>

            <InputField
              label="Server Host"
              value={host}
              onChangeText={setHost}
              placeholder="https://your-server.com"
              keyboardType="url"
            />

            <InputField
              label="API Endpoint"
              value={api}
              onChangeText={setApi}
              placeholder="/api/realid/initialize"
            />

            <InputField
              label="Document Type"
              value={doc}
              onChangeText={setDoc}
              placeholder="00000001003"
            />

            <InputField
              label="Service Level"
              value={level}
              onChangeText={setLevel}
              placeholder="REALID0002"
            />

            {/* Start Button */}
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleStart}
              disabled={loading}
              activeOpacity={0.8}>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.buttonText}>Start Verification</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ZOLOZ SDK Demo v{require('./package.json').version}
            </Text>
            <Text style={styles.footerPlatform}>
              {Platform.OS === 'ios' ? 'iOS' : 'Android'} Platform
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#667eea',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: '#667eea',
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    paddingBottom: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -30,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  inputWrapper: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1a1a2e',
  },
  button: {
    backgroundColor: '#667eea',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#667eea',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    backgroundColor: '#a5b4fc',
    shadowOpacity: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  footerPlatform: {
    fontSize: 12,
    color: '#667eea',
    fontWeight: '600',
  },
});

export default App;
