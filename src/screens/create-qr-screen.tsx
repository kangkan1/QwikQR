import { File, Paths } from "expo-file-system";
import { Link } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg from "react-native-svg";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { findUpiIdSuggestions, getRecentUpiIds, saveUpiId } from "@/database/upi-history";
import { styles } from "@/styles/create-qr-screen-styles";
import {
  validateAmount,
  validateQrContent,
  validateUpiId,
} from "@/utils/qr-validation";

const types = ["UPI", "Website", "Text", "Email", "Phone"] as const;
type ContentType = (typeof types)[number];

function decodeBase64(base64: string): Uint8Array {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
  const bytes = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let output = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = alphabet.indexOf(clean[i]);
    const b = alphabet.indexOf(clean[i + 1]);
    const c = alphabet.indexOf(clean[i + 2]);
    const d = alphabet.indexOf(clean[i + 3]);
    bytes[output++] = (a << 2) | (b >> 4);
    if (clean[i + 2] !== undefined)
      bytes[output++] = ((b & 15) << 4) | (c >> 2);
    if (clean[i + 3] !== undefined) bytes[output++] = ((c & 3) << 6) | d;
  }
  return bytes.subarray(0, output);
}

export default function CreateQrScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [type, setType] = useState<ContentType>("UPI");
  const [value, setValue] = useState("");
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [upiSuggestions, setUpiSuggestions] = useState<string[]>([]);
  const [showUpiSuggestions, setShowUpiSuggestions] = useState(false);
  const qrRef = useRef<Svg | null>(null);
  useEffect(() => {
    if (type !== "UPI" || !showUpiSuggestions) return;
    let active = true;
    const suggestions = upiId.trim()
      ? findUpiIdSuggestions(upiId)
      : getRecentUpiIds();
    suggestions
      .then((items) => {
        if (active) setUpiSuggestions(items);
      })
      .catch(() => {
        if (active) setUpiSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [showUpiSuggestions, type, upiId]);
  const contentError = useMemo(
    () => (type === "UPI" ? null : validateQrContent(type, value)),
    [type, value],
  );
  const upiIdError = useMemo(
    () => (type === "UPI" ? validateUpiId(upiId) : null),
    [type, upiId],
  );
  const amountError = useMemo(
    () => (type === "UPI" ? validateAmount(amount) : null),
    [amount, type],
  );
  const isValid = type === "UPI" ? !upiIdError && !amountError : !contentError;

  const prompt =
    type === "Website"
      ? "https://example.com"
      : type === "Email"
        ? "name@example.com"
        : type === "Phone"
          ? "+1 555 123 4567"
          : "Enter your text";
  const label =
    type === "Website"
      ? "Website address"
      : type === "Email"
        ? "Email address"
        : type === "Phone"
          ? "Phone number"
          : "Your text";
  const qrValue = useMemo(() => {
    if (type === "UPI")
      return `upi://pay?pa=${encodeURIComponent(upiId.trim())}&am=${encodeURIComponent(amount)}&cu=INR`;
    const content = value.trim();
    if (type === "Website" && content && !/^https?:\/\//i.test(content))
      return `https://${content}`;
    if (type === "Email" && content) return `mailto:${content}`;
    if (type === "Phone" && content)
      return `tel:${content.replace(/[\s()-]/g, "")}`;
    return content;
  }, [amount, type, upiId, value]);

  const shareQr = async () => {
    if (!qrRef.current || sharing) return;
    setSharing(true);
    try {
      const base64 = await new Promise<string>((resolve) =>
        qrRef.current?.toDataURL(resolve),
      );
      const file = new File(Paths.cache, `qwikqr-${Date.now()}.png`);
      await file.write(decodeBase64(base64));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "image/png",
          dialogTitle: "Share QR code",
        });
      } else {
        Alert.alert(
          "Sharing unavailable",
          "Sharing is not available on this device.",
        );
      }
    } catch {
      Alert.alert("Could not share QR code", "Please try again.");
    } finally {
      setSharing(false);
    }
  };

  const handleCreate = async () => {
    setSubmitted(true);
    if (!isValid) return;
    if (type === "UPI") {
      try {
        await saveUpiId(upiId);
        setShowUpiSuggestions(false);
      } catch {
        Alert.alert(
          "Could not save UPI ID",
          "Your QR can still be created, but this ID was not saved.",
        );
      }
    }
  };

  const chooseLogo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (!result.canceled) setLogoUri(result.assets[0]?.uri ?? null);
    } catch {
      Alert.alert("Could not open photos", "Please try selecting a logo again.");
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={["top"]} style={styles.safe}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: width < 360 ? 16 : 22 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Link href="/" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to home"
              style={styles.backButton}
            >
              <ThemedText style={styles.backArrow}>‹</ThemedText>
              <ThemedText type="smallBold">Home</ThemedText>
            </Pressable>
          </Link>
          <View style={styles.headingBlock}>
            <ThemedText type="title" style={styles.title}>
              Create QR Code
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Choose what your QR code should contain.
            </ThemedText>
          </View>

          <View style={styles.typeGrid}>
            {types.map((item) => {
              const selected = type === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setType(item);
                    setSubmitted(false);
                  }}
                  style={StyleSheet.flatten([
                    styles.typeButton,
                    {
                      backgroundColor: selected
                        ? "#1769E0"
                        : theme.backgroundElement,
                    },
                  ])}
                >
                  <ThemedText
                    style={[
                      styles.typeText,
                      selected && styles.selectedTypeText,
                    ]}
                  >
                    {item}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {type === "UPI" ? (
            <View style={styles.upiFields}>
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Your UPI ID</ThemedText>
                <TextInput
                  accessibilityLabel="Your UPI ID"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  onFocus={() => setShowUpiSuggestions(true)}
                  onChangeText={(text) => {
                    setUpiId(text);
                    setSubmitted(false);
                  }}
                  placeholder="name@bank"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  value={upiId}
                />
                {submitted && upiIdError && (
                  <ThemedText style={styles.error}>{upiIdError}</ThemedText>
                )}
                {showUpiSuggestions && upiSuggestions.length > 0 && (
                  <View
                    style={[
                      styles.suggestions,
                      { backgroundColor: theme.backgroundElement },
                    ]}
                  >
                    {upiSuggestions.map((suggestion) => (
                      <Pressable
                        key={suggestion}
                        accessibilityRole="button"
                        onPress={() => {
                          setUpiId(suggestion);
                          setSubmitted(false);
                          setShowUpiSuggestions(false);
                        }}
                        style={styles.suggestionRow}
                      >
                        <ThemedText>{suggestion}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Amount to receive (₹)</ThemedText>
                <TextInput
                  accessibilityLabel="Amount to receive"
                  keyboardType="decimal-pad"
                  onChangeText={(text) => {
                    setAmount(
                      text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"),
                    );
                    setSubmitted(false);
                  }}
                  placeholder="0.00"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  value={amount}
                />
                {submitted && amountError && (
                  <ThemedText style={styles.error}>{amountError}</ThemedText>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.fieldGroup}>
              <ThemedText type="smallBold">{label}</ThemedText>
              <TextInput
                accessibilityLabel={label}
                autoCapitalize={
                  type === "Website" || type === "Email" ? "none" : "sentences"
                }
                autoCorrect={type === "Text"}
                keyboardType={
                  type === "Email"
                    ? "email-address"
                    : type === "Phone"
                      ? "phone-pad"
                      : "default"
                }
                multiline={type === "Text"}
                numberOfLines={type === "Text" ? 5 : 1}
                onChangeText={(text) => {
                  setValue(text);
                  setSubmitted(false);
                }}
                placeholder={prompt}
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                  },
                ]}
                textAlignVertical={type === "Text" ? "top" : "center"}
                value={value}
              />
            </View>
          )}
          {type !== "UPI" && submitted && contentError && (
            <ThemedText style={styles.error}>{contentError}</ThemedText>
          )}

          <View style={styles.logoSection}>
            <ThemedText type="smallBold">Center logo (optional)</ThemedText>
            <View style={styles.logoActions}>
              <Pressable
                accessibilityRole="button"
                onPress={chooseLogo}
                style={[
                  styles.logoPicker,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                {logoUri ? (
                  <Image
                    source={{ uri: logoUri }}
                    contentFit="cover"
                    style={styles.logoThumbnail}
                  />
                ) : (
                  <ThemedText style={styles.logoPlus}>＋</ThemedText>
                )}
                <ThemedText type="smallBold">
                  {logoUri ? "Change logo" : "Choose image"}
                </ThemedText>
              </Pressable>
              {logoUri && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setLogoUri(null)}
                  style={styles.clearLogo}
                >
                  <ThemedText style={styles.clearLogoText}>Remove</ThemedText>
                </Pressable>
              )}
            </View>
            <ThemedText themeColor="textSecondary" style={styles.logoHint}>
              A square image works best.
            </ThemedText>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void handleCreate();
            }}
            style={[
              styles.createButton,
              !isValid && styles.createButtonDisabled,
            ]}
          >
            <ThemedText style={styles.createButtonText}>
              Create QR Code
            </ThemedText>
          </Pressable>

          {submitted && isValid && (
            <View
              style={[
                styles.preview,
                { backgroundColor: theme.backgroundElement },
              ]}
            >
              <View style={styles.qrFrame}>
                <QRCode
                  getRef={(ref) => {
                    qrRef.current = ref as Svg | null;
                  }}
                  value={qrValue}
                  size={Math.min(width - 104, 240)}
                  color="#111827"
                  backgroundColor="#FFFFFF"
                  ecl={logoUri ? "H" : "M"}
                  logo={logoUri ? { uri: logoUri } : undefined}
                  logoSize={logoUri ? 48 : undefined}
                  logoBackgroundColor="#FFFFFF"
                  logoMargin={3}
                />
              </View>
              <ThemedText type="smallBold">Content is ready</ThemedText>
              {type !== "UPI" && (
                <ThemedText
                  themeColor="textSecondary"
                  style={styles.previewValue}
                  numberOfLines={3}
                >
                  {value.trim()}
                </ThemedText>
              )}
              {type === "UPI" && (
                <ThemedText
                  themeColor="textSecondary"
                  style={styles.previewValue}
                >
                  ₹{amount} · {upiId.trim()}
                </ThemedText>
              )}
              <Pressable
                accessibilityRole="button"
                disabled={sharing}
                onPress={shareQr}
                style={[styles.shareButton, sharing && styles.shareButtonBusy]}
              >
                <ThemedText style={styles.shareButtonText}>
                  {sharing ? "Preparing…" : "Share QR Code"}
                </ThemedText>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
