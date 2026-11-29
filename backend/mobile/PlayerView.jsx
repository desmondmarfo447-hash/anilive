// mobile/src/components/PlayerView.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

export default function PlayerView({ route, navigation }) {
  const { titleId, userId } = route.params;
  const [streamData, setStreamData] = useState(null);
  const [selectedLang, setSelectedLang] = useState('en_sub');
  const [loading, setLoading] = useState(true);

  // Fetch streaming permissions & subtitle links from backend
  useEffect(() => {
    fetch('https://your-anilive-backend.com/api/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, titleId, episodeNum: 1 })
    })
    .then(res => res.json())
    .then(data => {
      setStreamData(data);
      setLoading(false);
    })
    .catch(err => console.error(err));
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading Anilive Cinematic Player...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cinematic Video Player Mockup */}
      <View style={styles.playerWrapper}>
        <Text style={styles.playerPlaceholder}>
          [ Playing: {streamData.tier.toUpperCase()} Stream ]
        </Text>
        {streamData.adsEnabled && <Text style={styles.adBadge}>Ad Playing (15s)...</Text>}
      </View>

      {/* Subtitle Selector Bar */}
      <View style={styles.subContainer}>
        <Text style={styles.label}>Subtitles:</Text>
        {Object.keys(streamData.subtitles).map(lang => (
          <TouchableOpacity
            key={lang}
            style={[styles.langBtn, selectedLang === lang && styles.activeLang]}
            onPress={() => setSelectedLang(lang)}
          >
            <Text style={styles.langText}>{lang.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Free Tier Upgrade Banner (Only shows if Free) */}
      {streamData.tier === 'free' && (
        <TouchableOpacity style={styles.upgradeBanner} onPress={() => navigation.navigate('UpgradeModal')}>
          <Text style={styles.upgradeText}>⚡ Enjoy ad-free, 4K & offline for a one-time $4.99 →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0E', padding: 16 },
  loader: { flex: 1, backgroundColor: '#0B0B0E', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#A1A1AA', marginTop: 12 },
  playerWrapper: { width: '100%', height: 220, backgroundColor: '#16161C', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  playerPlaceholder: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  adBadge: { color: '#06B6D4', marginTop: 8, fontSize: 12 },
  subContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  label: { color: '#A1A1AA', marginRight: 12 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#16161C', marginRight: 8 },
  activeLang: { backgroundColor: '#8B5CF6' },
  langText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  upgradeBanner: { backgroundColor: '#16161C', borderColor: '#8B5CF6', borderWidth: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  upgradeText: { color: '#8B5CF6', fontWeight: 'bold', fontSize: 14 }
});
