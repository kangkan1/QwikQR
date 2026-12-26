import { Link } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { styles } from "@/styles/home-screen-styles";

const actions = [
  {
    title: "Scan QR / Barcode",
    detail: "Read a code with your camera",
    icon: "⌗",
    primary: true,
    href: "/explore" as const,
  },
  { title: "Create QR Code", detail: "Make a code to share", icon: "▦", href: "/create-qr" as const },
  { title: "Generate Barcode", detail: "Create a product barcode", icon: "▥", href: "/explore" as const },
  { title: "Scan from Gallery", detail: "Decode a saved image", icon: "▧", href: "/explore" as const },
];

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isTabletLayout = width >= 700;
  const horizontalPadding = width < 360 ? 16 : isTabletLayout ? 32 : 22;
  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.brand}>QwikQR</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.tagline}>
                Scan. Create. Share.
              </ThemedText>
            </View>
            <View
              style={[
                styles.mark,
                { backgroundColor: theme.backgroundElement },
              ]}
            >
              <ThemedText style={styles.markText}>⌗</ThemedText>
            </View>
          </View>
          <View style={styles.intro}>
            <ThemedText type="title" style={styles.heading}>
              What would you like to do?
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Your quick tools for QR codes and barcodes.
            </ThemedText>
          </View>
          <View
            style={[styles.actions, isTabletLayout && styles.tabletActions]}
          >
            {actions.map((action) => (
              <Link key={action.title} href={action.href} asChild>
                <Pressable
                  accessibilityRole="button"
                  style={StyleSheet.flatten([
                    styles.card,
                    isTabletLayout && styles.tabletCard,
                    { backgroundColor: theme.backgroundElement },
                    action.primary && styles.primaryCard,
                  ])}
                >
                  <View
                    style={[styles.icon, action.primary && styles.primaryIcon]}
                  >
                    <ThemedText
                      style={[
                        styles.iconText,
                        action.primary && styles.primaryIconText,
                      ]}
                    >
                      {action.icon}
                    </ThemedText>
                  </View>
                  <View style={styles.cardCopy}>
                    <ThemedText
                      style={[
                        styles.cardTitle,
                        action.primary && styles.primaryText,
                      ]}
                    >
                      {action.title}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.cardDetail,
                        action.primary && styles.primaryDetail,
                      ]}
                    >
                      {action.detail}
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[styles.arrow, action.primary && styles.primaryText]}
                  >
                    ›
                  </ThemedText>
                </Pressable>
              </Link>
            ))}
          </View>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Your library</ThemedText>
          </View>
          <View style={styles.library}>
            <Link href="/explore" asChild>
              <Pressable accessibilityRole="button" style={styles.libraryItem}>
                <ThemedText style={styles.libraryIcon}>◷</ThemedText>
                <ThemedText style={styles.libraryLabel}>
                  Scan history
                </ThemedText>
                <ThemedText themeColor="textSecondary">›</ThemedText>
              </Pressable>
            </Link>
            <View
              style={[
                styles.separator,
                { backgroundColor: theme.backgroundSelected },
              ]}
            />
            <Link href="/explore" asChild>
              <Pressable accessibilityRole="button" style={styles.libraryItem}>
                <ThemedText style={styles.libraryIcon}>☆</ThemedText>
                <ThemedText style={styles.libraryLabel}>Favourites</ThemedText>
                <ThemedText themeColor="textSecondary">›</ThemedText>
              </Pressable>
            </Link>
          </View>
          <ThemedText themeColor="textSecondary" style={styles.footer}>
            Private by design · Your codes stay on this device
          </ThemedText>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
