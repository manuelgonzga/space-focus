import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import Starfield from '../components/Starfield';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useStore } from '../store/useStore';
import { useT } from '../i18n/LanguageContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Options'>;

export default function OptionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const resetAllData = useStore((s) => s.resetAllData);
  const setLanguage = useStore((s) => s.setLanguage);
  const language = useStore((s) => s.language);
  const t = useT();

  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showStudio, setShowStudio] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);

  const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.manuglezg.SpaceFocus';

  const handleRateApp = async () => {
    const marketUrl = 'market://details?id=com.manuglezg.SpaceFocus';
    const canOpenMarket = await Linking.canOpenURL(marketUrl);
    await Linking.openURL(canOpenMarket ? marketUrl : PLAY_STORE_URL);
  };

  const handleContact = async () => {
    const email = 'contactomglezg@gmail.com';
    const subject = encodeURIComponent(t.contactSubject);
    const body = encodeURIComponent(t.contactBody);
    const url = `mailto:${email}?subject=${subject}&body=${body}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert(t.contactError, t.contactErrorMsg);
      return;
    }
    await Linking.openURL(url);
  };

  const handleClearAllData = () => {
    Alert.alert(
      t.deleteTitle,
      t.deleteMsg,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.deleteBtn,
          style: 'destructive',
          onPress: () => {
            resetAllData();
            navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Starfield speed="slow" density={45} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>OPTIONS</Text>
            <View style={{ width: 40 }} />
          </View>

          <Text style={styles.subtitle}>{t.manageSettings}</Text>

          <View style={styles.card}>
            {/* Language toggle */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowLangModal(true)}
              activeOpacity={0.85}
            >
              <View style={styles.langRow}>
                <View>
                  <Text style={styles.actionTitle}>{t.language}</Text>
                  <Text style={styles.actionSubtitle}>{t.languageSub}</Text>
                </View>
                <View style={styles.langBadge}>
                  <Text style={styles.langBadgeLabel}>{language.toUpperCase()}</Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, styles.separator]} onPress={handleRateApp} activeOpacity={0.85}>
              <Text style={styles.actionTitle}>{t.rateApp}</Text>
              <Text style={styles.actionSubtitle}>{t.rateAppSub}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, styles.separator]} onPress={handleContact} activeOpacity={0.85}>
              <Text style={styles.actionTitle}>{t.contact}</Text>
              <Text style={styles.actionSubtitle}>{t.contactSub}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.separator]}
              onPress={() => setShowPrivacy(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.actionTitle}>{t.privacyPolicy}</Text>
              <Text style={styles.actionSubtitle}>{t.privacyPolicySub}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.separator]}
              onPress={handleClearAllData}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionTitle, styles.dangerTitle]}>{t.deleteAllData}</Text>
              <Text style={styles.actionSubtitle}>{t.deleteAllDataSub}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.studioButton}
            onPress={() => setShowStudio(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.studioLabel}>{t.madeBy}</Text>
            <Text style={styles.studioText}>GLERIA STUDIO ↗</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Language Modal */}
      <Modal visible={showLangModal} transparent animationType="fade" onRequestClose={() => setShowLangModal(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowLangModal(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t.language}</Text>

            <TouchableOpacity
              style={[styles.langOption, language === 'en' && styles.langOptionActive]}
              onPress={() => { setLanguage('en'); setShowLangModal(false); }}
              activeOpacity={0.8}
            >
              <Text style={[styles.langOptionText, language === 'en' && styles.langOptionTextActive]}>English</Text>
              {language === 'en' && <Text style={styles.langCheckmark}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOption, styles.separator, language === 'es' && styles.langOptionActive]}
              onPress={() => { setLanguage('es'); setShowLangModal(false); }}
              activeOpacity={0.8}
            >
              <Text style={[styles.langOptionText, language === 'es' && styles.langOptionTextActive]}>Español</Text>
              {language === 'es' && <Text style={styles.langCheckmark}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.closeButton, { marginTop: 20 }]} onPress={() => setShowLangModal(false)}>
              <Text style={styles.closeButtonText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Privacy Modal */}
      <Modal visible={showPrivacy} transparent animationType="fade" onRequestClose={() => setShowPrivacy(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t.privacyPolicy}</Text>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.policyText}>
                {t.privacyLastUpdated}{`\n\n`}
                {t.privacy1Title}{`\n`}
                {t.privacy1Body}{`\n\n`}
                {t.privacy2Title}{`\n`}
                {t.privacy2Body}{`\n\n`}
                {t.privacy3Title}{`\n`}
                {t.privacy3Body}{`\n\n`}
                {t.privacy4Title}{`\n`}
                {t.privacy4Body}{`\n\n`}
                {t.privacy5Title}{`\n`}
                {t.privacy5Body}{`\n\n`}
                {t.privacy6Title}{`\n`}
                {t.privacy6Body}
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowPrivacy(false)}>
              <Text style={styles.closeButtonText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Studio Modal */}
      <Modal visible={showStudio} transparent animationType="fade" onRequestClose={() => setShowStudio(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowStudio(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Gleria Studio</Text>
            <Text style={[styles.policyText, { marginBottom: 20 }]}>{t.whereGoTitle}</Text>
            <TouchableOpacity
              style={styles.studioLinkBtn}
              onPress={() => { setShowStudio(false); Linking.openURL('https://manuelgonzga.github.io/'); }}
              activeOpacity={0.8}
            >
              <Text style={styles.studioLinkTitle}>{t.website}</Text>
              <Text style={styles.studioLinkSub}>manuelgonzga.github.io</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.studioLinkBtn, styles.separator]}
              onPress={() => { setShowStudio(false); Linking.openURL('https://play.google.com/store/apps/developer?id=Gleria+Studio&hl=es_419'); }}
              activeOpacity={0.8}
            >
              <Text style={styles.studioLinkTitle}>{t.googlePlay}</Text>
              <Text style={styles.studioLinkSub}>{t.ourApps}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.closeButton, { marginTop: 20 }]} onPress={() => setShowStudio(false)}>
              <Text style={styles.closeButtonText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  safeArea: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 14 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: '#fff', fontSize: 18 },
  title: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 3 },
  subtitle: {
    marginTop: 14,
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    letterSpacing: 1,
    textAlign: 'center',
  },
  card: {
    marginTop: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },
  actionButton: {
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  separator: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  actionTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  actionSubtitle: {
    marginTop: 4,
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },
  dangerTitle: { color: '#ff6b6b' },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langBadge: {
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  langBadgeLabel: {
    color: '#00e5ff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 16,
    gap: 14,
  },
  langOptionActive: {},
  langOptionText: {
    flex: 1,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    fontWeight: '600',
  },
  langOptionTextActive: { color: '#fff', fontWeight: '800' },
  langCheckmark: {
    color: '#00e5ff',
    fontSize: 18,
    fontWeight: '800',
  },
  studioLinkBtn: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  studioLinkTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  studioLinkSub: { color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 3 },
  studioButton: {
    marginTop: 28,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  studioLabel: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 2,
  },
  studioText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    letterSpacing: 2,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
    backgroundColor: '#111122',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 12,
  },
  modalScroll: { marginBottom: 16 },
  policyText: {
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 22,
    fontSize: 13,
  },
  closeButton: {
    alignSelf: 'center',
    backgroundColor: '#00e5ff',
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 999,
  },
  closeButtonText: {
    color: '#050510',
    fontWeight: '800',
    letterSpacing: 2,
    fontSize: 12,
  },
});
