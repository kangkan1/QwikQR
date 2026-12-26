import { Link } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import QRCode from 'react-native-qrcode-svg';
import { useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Svg from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

const types = ['UPI', 'Website', 'Text', 'Email', 'Phone'] as const;
type ContentType = (typeof types)[number];

function decodeBase64(base64: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let output = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = alphabet.indexOf(clean[i]);
    const b = alphabet.indexOf(clean[i + 1]);
    const c = alphabet.indexOf(clean[i + 2]);
    const d = alphabet.indexOf(clean[i + 3]);
    bytes[output++] = (a << 2) | (b >> 4);
    if (clean[i + 2] !== undefined) bytes[output++] = ((b & 15) << 4) | (c >> 2);
    if (clean[i + 3] !== undefined) bytes[output++] = ((c & 3) << 6) | d;
  }
  return bytes.subarray(0, output);
}

export default function CreateQrScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [type, setType] = useState<ContentType>('Website');
  const [value, setValue] = useState('');
  const [upiId, setUpiId] = useState('');
  const [amount, setAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sharing, setSharing] = useState(false);
  const qrRef = useRef<Svg | null>(null);
  const isValid = useMemo(() => {
    if (type === 'UPI') return /^[\w.-]+@[\w.-]+$/.test(upiId.trim()) && /^\d+(\.\d{1,2})?$/.test(amount) && Number(amount) > 0;
    const content = value.trim();
    if (!content) return false;
    if (type === 'Website') return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#][^\s]*)?$/i.test(content);
    if (type === 'Email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content);
    if (type === 'Phone') return /^[+\d\s().-]{7,20}$/.test(content);
    return true;
  }, [amount, type, upiId, value]);

  const prompt = type === 'Website' ? 'https://example.com' : type === 'Email' ? 'name@example.com' : type === 'Phone' ? '+1 555 123 4567' : 'Enter your text';
  const label = type === 'Website' ? 'Website address' : type === 'Email' ? 'Email address' : type === 'Phone' ? 'Phone number' : 'Your text';
  const qrValue = useMemo(() => {
    if (type === 'UPI') return `upi://pay?pa=${encodeURIComponent(upiId.trim())}&am=${encodeURIComponent(amount)}&cu=INR`;
    const content = value.trim();
    if (type === 'Website' && content && !/^https?:\/\//i.test(content)) return `https://${content}`;
    if (type === 'Email' && content) return `mailto:${content}`;
    if (type === 'Phone' && content) return `tel:${content.replace(/[\s()-]/g, '')}`;
    return content;
  }, [amount, type, upiId, value]);

  const shareQr = async () => {
    if (!qrRef.current || sharing) return;
    setSharing(true);
    try {
      const base64 = await new Promise<string>((resolve) => qrRef.current?.toDataURL(resolve));
      const file = new File(Paths.cache, `qwikqr-${Date.now()}.png`);
      await file.write(decodeBase64(base64));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'image/png', dialogTitle: 'Share QR code' });
      } else {
        Alert.alert('Sharing unavailable', 'Sharing is not available on this device.');
      }
    } catch {
      Alert.alert('Could not share QR code', 'Please try again.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: width < 360 ? 16 : 22 }]} keyboardShouldPersistTaps="handled">
          <Link href="/" asChild>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to home" style={styles.backButton}>
              <ThemedText style={styles.backArrow}>‹</ThemedText>
              <ThemedText type="smallBold">Home</ThemedText>
            </Pressable>
          </Link>
          <View style={styles.headingBlock}>
            <ThemedText type="title" style={styles.title}>Create QR Code</ThemedText>
            <ThemedText themeColor="textSecondary">Choose what your QR code should contain.</ThemedText>
          </View>

          <View style={styles.typeGrid}>
            {types.map((item) => {
              const selected = type === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => { setType(item); setSubmitted(false); }}
                  style={StyleSheet.flatten([styles.typeButton, { backgroundColor: selected ? '#1769E0' : theme.backgroundElement }])}
                >
                  <ThemedText style={[styles.typeText, selected && styles.selectedTypeText]}>{item}</ThemedText>
                </Pressable>
              );
            })}
          </View>

          {type === 'UPI' ? (
            <View style={styles.upiFields}>
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Your UPI ID</ThemedText>
                <TextInput accessibilityLabel="Your UPI ID" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" onChangeText={(text) => { setUpiId(text); setSubmitted(false); }} placeholder="name@bank" placeholderTextColor={theme.textSecondary} style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]} value={upiId} />
              </View>
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Amount to receive (₹)</ThemedText>
                <TextInput accessibilityLabel="Amount to receive" keyboardType="decimal-pad" onChangeText={(text) => { setAmount(text.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')); setSubmitted(false); }} placeholder="0.00" placeholderTextColor={theme.textSecondary} style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]} value={amount} />
              </View>
            </View>
          ) : (
          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold">{label}</ThemedText>
            <TextInput
              accessibilityLabel={label}
              autoCapitalize={type === 'Website' || type === 'Email' ? 'none' : 'sentences'}
              autoCorrect={type === 'Text'}
              keyboardType={type === 'Email' ? 'email-address' : type === 'Phone' ? 'phone-pad' : 'default'}
              multiline={type === 'Text'}
              numberOfLines={type === 'Text' ? 5 : 1}
              onChangeText={(text) => { setValue(text); setSubmitted(false); }}
              placeholder={prompt}
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
              textAlignVertical={type === 'Text' ? 'top' : 'center'}
              value={value}
            />
          </View>
          )}
          {type !== 'UPI' && (
            <View style={styles.validationError}>
            {submitted && !isValid && <ThemedText style={styles.error}>Enter a valid {type.toLowerCase()} to continue.</ThemedText>}
            </View>
          )}
          {type === 'UPI' && submitted && !isValid && <ThemedText style={styles.error}>Enter a valid UPI ID and an amount greater than zero.</ThemedText>}

          <Pressable
            accessibilityRole="button"
            onPress={() => setSubmitted(true)}
            style={[styles.createButton, !isValid && styles.createButtonDisabled]}
          >
            <ThemedText style={styles.createButtonText}>Create QR Code</ThemedText>
          </Pressable>

          {submitted && isValid && (
            <View style={[styles.preview, { backgroundColor: theme.backgroundElement }]}>
              <View style={styles.qrFrame}>
                <QRCode getRef={(ref) => { qrRef.current = ref as Svg | null; }} value={qrValue} size={Math.min(width - 104, 240)} color="#111827" backgroundColor="#FFFFFF" ecl="M" />
              </View>
              <ThemedText type="smallBold">Content is ready</ThemedText>
              {type !== 'UPI' && <ThemedText themeColor="textSecondary" style={styles.previewValue} numberOfLines={3}>{value.trim()}</ThemedText>}
              {type === 'UPI' && <ThemedText themeColor="textSecondary" style={styles.previewValue}>₹{amount} · {upiId.trim()}</ThemedText>}
              <Pressable accessibilityRole="button" disabled={sharing} onPress={shareQr} style={[styles.shareButton, sharing && styles.shareButtonBusy]}>
                <ThemedText style={styles.shareButtonText}>{sharing ? 'Preparing…' : 'Share QR Code'}</ThemedText>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 }, safe: { flex: 1 }, content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingTop: 12, paddingBottom: 32, gap: 22 },
  backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 }, backArrow: { fontSize: 28, lineHeight: 30 },
  headingBlock: { gap: 8 }, title: { fontSize: 32, lineHeight: 38 }, typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, typeButton: { minWidth: 82, minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 15 }, typeText: { fontSize: 14, fontWeight: '600' }, selectedTypeText: { color: '#FFFFFF' },
  upiFields: { gap: 18 }, fieldGroup: { gap: 9 }, input: { minHeight: 54, maxHeight: 150, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, borderWidth: 1, borderColor: 'rgba(127,127,127,0.18)' }, error: { color: '#C62828', fontSize: 13 }, validationError: { minHeight: 0 },
  createButton: { minHeight: 54, borderRadius: 16, backgroundColor: '#1769E0', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 }, createButtonDisabled: { opacity: 0.55 }, createButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  preview: { alignItems: 'center', gap: 10, padding: 22, borderRadius: 20 }, qrFrame: { maxWidth: '100%', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 18 }, previewValue: { textAlign: 'center' }, shareButton: { minHeight: 48, minWidth: 160, borderRadius: 15, backgroundColor: '#1769E0', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginTop: 8 }, shareButtonBusy: { opacity: 0.65 }, shareButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
