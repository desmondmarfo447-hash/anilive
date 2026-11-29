// backend/src/server.js
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config(); // Loads variables from hidden .env file

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  storageBucket: 'anilive-media.appspot.com'
});

const db = admin.firestore();
const app = express();
app.use(express.json());
app.use(cors());

// 1️⃣ GET TITLE METADATA & SUBTITLES (e.g., Log Horizon)
app.get('/api/titles/:id', async (req, res) => {
  try {
    const titleDoc = await db.collection('titles').doc(req.params.id).get();
    if (!titleDoc.exists) {
      return res.status(404).json({ error: 'Anime not found' });
    }
    res.json(titleDoc.data());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2️⃣ CHECK STREAMING ACCESS & SERVE MANIFEST (Free vs Premium)
app.post('/api/stream', async (req, res) => {
  const { userId, titleId, episodeNum } = req.body;
  
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.exists ? userDoc.data() : { premiumFlag: false };

    const titleDoc = await db.collection('titles').doc(titleId).get();
    const titleData = titleDoc.data();

    if (userData.premiumFlag) {
      // PREMIUM: Serve 1080p/4K, No Ads, Full Subtitle URLs
      res.json({
        tier: 'premium',
        videoUrl: titleData.manifest_1080p,
        subtitles: titleData.subtitles,
        adsEnabled: false
      });
    } else {
      // FREE: Serve 720p, Inject Ad Tag, Include Subtitles
      res.json({
        tier: 'free',
        videoUrl: titleData.manifest_720p,
        subtitles: titleData.subtitles,
        adsEnabled: true,
        adTagUrl: 'https://pubads.g.doubleclick.net/gampad/ads...'
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3️⃣ GENERATE OFFLINE DOWNLOAD URL (Premium Only)
app.post('/api/download', async (req, res) => {
  const { userId, titleId } = req.body;
  const userDoc = await db.collection('users').doc(userId).get();
  
  if (!userDoc.exists || !userDoc.data().premiumFlag) {
    return res.status(403).json({ error: 'Upgrade to Premium to download episodes offline.' });
  }

  const bucket = admin.storage().bucket();
  const file = bucket.file(`media/${titleId}/episode_1.mp4`);
  const [url] = await file.getSignedUrl({
    version: 'v4',
    action: 'read',
    expires: Date.now() + 30 * 24 * 60 * 60 * 1000,
  });

  res.json({ downloadUrl: url });
});

// 4️⃣ CREATOR BYPASS / VIP CODE REDEEM
const CREATOR_MASTER_KEY = process.env.CREATOR_MASTER_KEY || "SuperSecretRandomKey12345!";

app.post('/api/redeem-code', async (req, res) => {
  const { userId, promoCode } = req.body;

  try {
    if (!promoCode || promoCode !== CREATOR_MASTER_KEY) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid code. Regular users must purchase Premium for $4.99.' 
      });
    }

    await db.collection('users').doc(userId).set({
      premiumFlag: true,
      role: 'CREATOR',
      purchaseTimestamp: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    res.json({ 
      success: true, 
      message: '👑 Creator Mode Activated! Welcome back, boss.' 
    });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Anilive backend running on port ${PORT}`));
