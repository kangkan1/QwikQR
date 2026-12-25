import { Link } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

const actions = [
  { title: 'Scan QR / Barcode', detail: 'Read a code with your camera', icon: '⌗', primary: true },
  { title: 'Create QR Code', detail: 'Make a code to share', icon: '▦' },
  { title: 'Generate Barcode', detail: 'Create a product barcode', icon: '▥' },
  { title: 'Scan from Gallery', detail: 'Decode a saved image', icon: '▧' },
];

export default function HomeScreen() {
  const theme = useTheme();
  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.brand}>QwikQR</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.tagline}>Scan. Create. Share.</ThemedText>
            </View>
            <View style={[styles.mark, { backgroundColor: theme.backgroundElement }]}><ThemedText style={styles.markText}>⌗</ThemedText></View>
          </View>
          <View style={styles.intro}>
            <ThemedText type="title" style={styles.heading}>What would you like to do?</ThemedText>
            <ThemedText themeColor="textSecondary">Your quick tools for QR codes and barcodes.</ThemedText>
          </View>
          <View style={styles.actions}>
            {actions.map((action) => (
              <Link key={action.title} href="/explore" asChild>
                <View style={[styles.card, { backgroundColor: theme.backgroundElement }, action.primary && styles.primaryCard]}>
                  <View style={[styles.icon, action.primary && styles.primaryIcon]}><ThemedText style={[styles.iconText, action.primary && styles.primaryIconText]}>{action.icon}</ThemedText></View>
                  <View style={styles.cardCopy}>
                    <ThemedText style={[styles.cardTitle, action.primary && styles.primaryText]}>{action.title}</ThemedText>
                    <ThemedText style={[styles.cardDetail, action.primary && styles.primaryDetail]}>{action.detail}</ThemedText>
                  </View>
                  <ThemedText style={[styles.arrow, action.primary && styles.primaryText]}>›</ThemedText>
                </View>
              </Link>
            ))}
          </View>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Your library</ThemedText>
          </View>
          <View style={styles.library}>
            <Link href="/explore" asChild><View style={styles.libraryItem}><ThemedText style={styles.libraryIcon}>◷</ThemedText><ThemedText style={styles.libraryLabel}>Scan history</ThemedText><ThemedText themeColor="textSecondary">›</ThemedText></View></Link>
            <View style={[styles.separator, { backgroundColor: theme.backgroundSelected }]} />
            <Link href="/explore" asChild><View style={styles.libraryItem}><ThemedText style={styles.libraryIcon}>☆</ThemedText><ThemedText style={styles.libraryLabel}>Favourites</ThemedText><ThemedText themeColor="textSecondary">›</ThemedText></View></Link>
          </View>
          <ThemedText themeColor="textSecondary" style={styles.footer}>Private by design · Your codes stay on this device</ThemedText>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 }, safe: { flex: 1 }, content: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 30, gap: 26 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, brand: { fontSize: 25, fontWeight: '800', letterSpacing: -0.8 }, tagline: { fontSize: 13, marginTop: 2 },
  mark: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, markText: { fontSize: 28, fontWeight: '700' },
  intro: { gap: 7 }, heading: { fontSize: 26, lineHeight: 32, letterSpacing: -0.6 }, actions: { gap: 12 },
  card: { minHeight: 86, borderRadius: 20, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 14 }, primaryCard: { backgroundColor: '#1769E0' }, icon: { width: 48, height: 48, borderRadius: 15, backgroundColor: 'rgba(23,105,224,0.10)', alignItems: 'center', justifyContent: 'center' }, primaryIcon: { backgroundColor: 'rgba(255,255,255,0.18)' }, iconText: { fontSize: 25, color: '#1769E0' }, primaryIconText: { color: '#FFFFFF' },
  cardCopy: { flex: 1, gap: 3 }, cardTitle: { fontSize: 16, fontWeight: '700' }, cardDetail: { fontSize: 13, color: '#707782' }, primaryText: { color: '#FFFFFF' }, primaryDetail: { color: 'rgba(255,255,255,0.78)' }, arrow: { fontSize: 26, color: '#828894' },
  sectionHeader: { marginBottom: -14 }, library: { borderRadius: 18, overflow: 'hidden' }, libraryItem: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15 }, libraryIcon: { fontSize: 20, width: 25, textAlign: 'center' }, libraryLabel: { flex: 1, fontSize: 15, fontWeight: '600' }, separator: { height: StyleSheet.hairlineWidth, marginLeft: 53 }, footer: { textAlign: 'center', fontSize: 12, marginTop: -8 },
});
