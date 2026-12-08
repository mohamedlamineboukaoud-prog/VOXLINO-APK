import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createClient } from '@supabase/supabase-js';
import * as ImagePicker from 'expo-image-picker';

const LOCAL_SERIES_IMAGE = require('./esref.jpg');

let WebView = null;
if (Platform.OS !== 'web') {
  try {
    WebView = require('react-native-webview').WebView;
  } catch (e) {
    WebView = null;
  }
}

let VideoView = null;
let useVideoPlayer = null;
if (Platform.OS !== 'web') {
  try {
    const expoVideo = require('expo-video');
    VideoView = expoVideo.VideoView;
    useVideoPlayer = expoVideo.useVideoPlayer;
  } catch (e) {
    VideoView = null;
    useVideoPlayer = null;
  }
}

const SUPABASE_URL = 'https://fomddxihjbykvbfuujuu.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvbWRkeGloamJ5a3ZiZnV1anV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNjMwMjcsImV4cCI6MjA4OTgzOTAyN30.8sV9oV-6C_u2V_qS5-J_u2V_qS5-J_u2V_qS5-J_u2V_qS5-J';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DEFAULT_SERIES = [
  {
    id: 'default-1',
    title: 'مسلسل أشرف',
    subtitle: 'دراما • تشويق • حصري VOXLINO',
    schedule: 'كل أربعاء الساعة 20:00',
    description:
      'عمل درامي مشوّق يجمع بين الغموض والصراعات الإنسانية ضمن إنتاجات VOXLINO.',
    imageUrl: '',
    isFeatured: true,
  },
];

function DirectVideoPlayer({ uri, style }) {
  const player = useVideoPlayer
    ? useVideoPlayer(uri, (p) => {
        p.loop = false;
        p.play();
      })
    : null;

  if (VideoView && player) {
    return (
      <VideoView
        player={player}
        style={style}
        allowsFullscreen
        allowsPictureInPicture
      />
    );
  }

  return null;
}

function parseServerUrls(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function isDirectVideoFile(url) {
  if (!url) return false;
  return /\.(mp4|m3u8|webm|mov)(\?.*)?$/i.test(url.trim());
          }
 export default function App() {
  const [page, setPage] = useState('home');
  const [adminTab, setAdminTab] = useState('news');
  const [isAdmin, setIsAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [news, setNews] = useState([]);
  const [seriesList, setSeriesList] = useState(DEFAULT_SERIES);
  const [episodesList, setEpisodesList] = useState([]);
  const [adsList, setAdsList] = useState([]);

  const [selectedSeries, setSelectedSeries] = useState(null);
  const [searchText, setSearchText] = useState('');

  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');

  const [seriesTitle, setSeriesTitle] = useState('');
  const [seriesSubtitle, setSeriesSubtitle] = useState('');
  const [seriesSchedule, setSeriesSchedule] = useState('');
  const [seriesImageUrl, setSeriesImageUrl] = useState('');
  const [seriesDescription, setSeriesDescription] = useState('');
  const [seriesFeatured, setSeriesFeatured] = useState(false);

  const [epSeriesId, setEpSeriesId] = useState('default-1');
  const [epNumber, setEpNumber] = useState('');
  const [epTitle, setEpTitle] = useState('');
  const [epDuration, setEpDuration] = useState('');
  const [epVideoUrl, setEpVideoUrl] = useState('');
  const [epImageUrl, setEpImageUrl] = useState('');

  const [adTitle, setAdTitle] = useState('');
  const [adSeriesName, setAdSeriesName] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adVideoUrl, setAdVideoUrl] = useState('');
  const [adDescription, setAdDescription] = useState('');

  const [playerVisible, setPlayerVisible] = useState(false);
  const [playerTitle, setPlayerTitle] = useState('');
  const [playerServers, setPlayerServers] = useState([]);
  const [activeServerIndex, setActiveServerIndex] = useState(0);

  useEffect(() => {
    checkSession();
    loadAllData();
  }, []);

  async function checkSession() {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        setIsAdmin(true);
      }
    } catch (e) {
      // تجاهل أخطاء الجلسة الأولية
    }
  }

  async function loadAllData() {
    await Promise.all([
      loadNews(),
      loadSeries(),
      loadEpisodes(),
      loadAds(),
    ]);
  }

  async function loadNews() {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('id', { ascending: false });
      if (!error && Array.isArray(data)) {
        setNews(data);
      }
    } catch (e) {
      // تجاهل خطأ الشبكة المؤقت
    }
  }

  async function loadSeries() {
    try {
      const { data, error } = await supabase
        .from('series')
        .select('*')
        .order('id', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        setSeriesList(data);
        setEpSeriesId((prev) => prev || data[0].id);
      } else {
        setSeriesList(DEFAULT_SERIES);
      }
    } catch (e) {
      setSeriesList(DEFAULT_SERIES);
    }
  }

  async function loadEpisodes() {
    try {
      const { data, error } = await supabase
        .from('episodes')
        .select('*')
        .order('id', { ascending: false });
      if (!error && Array.isArray(data)) {
        setEpisodesList(data);
      }
    } catch (e) {
      // تجاهل خطأ الشبكة المؤقت
    }
  }

  async function loadAds() {
    try {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .order('id', { ascending: false });
      if (!error && Array.isArray(data)) {
        setAdsList(data);
      }
    } catch (e) {
      // تجاهل خطأ الشبكة المؤقت
    }
  }

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('تنبيه', 'يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        Alert.alert('خطأ في الدخول', error.message);
      } else {
        setIsAdmin(true);
        setEmail('');
        setPassword('');
        setPage('admin');
        await loadAllData();
      }
    } catch (e) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // تجاهل
    }
    setIsAdmin(false);
    setPage('home');
}
     async function pickAndUploadVideo(targetType) {
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('تنبيه', 'يرجى السماح بالوصول إلى معرض الفيديو');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      setUploadingVideo(true);

      const ext =
        (asset.fileName && asset.fileName.split('.').pop()) ||
        (asset.uri && asset.uri.split('.').pop()?.split('?')[0]) ||
        'mp4';
      const cleanExt = ext.length <= 5 ? ext.toLowerCase() : 'mp4';
      const fileName = `${targetType}-${Date.now()}.${cleanExt}`;

      const response = await fetch(asset.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(fileName, blob, {
          contentType: asset.mimeType || `video/${cleanExt}`,
          upsert: false,
        });

      if (uploadError) {
        Alert.alert('خطأ في الرفع', uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('videos')
        .getPublicUrl(fileName);

      const uploadedUrl = publicUrlData?.publicUrl || '';

      if (targetType === 'episode') {
        setEpVideoUrl((prev) =>
          prev.trim() ? `${prev.trim()}\n${uploadedUrl}` : uploadedUrl
        );
      } else if (targetType === 'ad') {
        setAdVideoUrl(uploadedUrl);
      }

      Alert.alert('تم الرفع', 'تم رفع الفيديو بنجاح وإضافة الرابط');
    } catch (e) {
      Alert.alert('خطأ', 'حدث
   function renderHeader(showBack = false, onBackPress = null) {
    return (
      <View style={styles.header}>
        {showBack ? (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={onBackPress || (() => setPage('home'))}
          >
            <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            <Text style={styles.headerLink}>رجوع</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setPage(isAdmin ? 'admin' : 'login')}
          >
            <Ionicons
              name={isAdmin ? 'settings-outline' : 'lock-closed-outline'}
              size={16}
              color="#D9AE55"
            />
            <Text style={styles.headerLink}>
              {isAdmin ? 'لوحة الإدارة' : 'دخول الإدارة'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={() => setPage('home')}>
          <Text style={styles.logo}>
            VOX<Text style={styles.logoRed}>LINO</Text>
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderHome() {
    const featuredEpisodes = episodesList.filter(
      (ep) => String(ep.seriesId) === String(featuredSeries?.id)
    );
    const latestEpisode = featuredEpisodes[0] || episodesList[0] || null;

    return (
      <ScrollView style={styles.container}>
        <ImageBackground
          source={getSeriesImageSource(featuredSeries)}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            {renderHeader(false)}

            <View style={styles.heroText}>
              <Text style={styles.featured}>★ مسلسل مميز على VOXLINO</Text>
              <Text style={styles.heroTitle}>{featuredSeries.title}</Text>
              <Text style={styles.heroSubtitle}>
                {featuredSeries.subtitle}
              </Text>

              <View style={styles.heroButtons}>
                <TouchableOpacity
                  style={styles.watchButton}
                  onPress={() => {
                    if (latestEpisode?.videoUrl) {
                      openPlayer(
                        `${featuredSeries.title} - حلقة ${latestEpisode.episodeNumber}`,
                        latestEpisode.videoUrl
                      );
                    } else {
                      openSeriesDetails(featuredSeries);
                    }
                  }}
                >
                  <Ionicons name="play" size={18} color="#FFFFFF" />
                  <Text style={styles.watchText}>شاهد الآن</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.infoButton}
                  onPress={() => openSeriesDetails(featuredSeries)}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={18}
                    color="#D9AE55"
                  />
                  <Text style={styles.infoText}>التفاصيل والحلقات</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        <Text style={styles.sectionTitle}>المسلسلات</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {seriesList.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.seriesCard}
              onPress={() => openSeriesDetails(s)}
            >
              <Image
                source={getSeriesImageSource(s)}
                style={styles.seriesImage}
              />
              <Text style={styles.cardTitle} numberOfLines={1}>
                {s.title}
              </Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                {s.subtitle}
              </Text>
              <Text style={styles.scheduleMiniText} numberOfLines={1}>
                {s.schedule}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>أحدث الحلقات</Text>
        {episodesList.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد حلقات مضافة حالياً</Text>
        ) : (
          episodesList.slice(0, 5).map((ep) => {
            const parentSeries =
              seriesList.find((s) => String(s.id) === String(ep.seriesId)) ||
              featuredSeries;
            return (
              <TouchableOpacity
                key={ep.id}
                style={styles.episodeCard}
                onPress={() =>
                  openPlayer(
                    `${parentSeries?.title || 'VOXLINO'} - حلقة ${ep.episodeNumber}`,
                    ep.videoUrl
                  )
                }
              >
                <Image
                  source={
                    ep.imageUrl && ep.imageUrl.trim()
                      ? { uri: ep.imageUrl.trim() }
                      : getSeriesImageSource(parentSeries)
                  }
                  style={styles.episodeThumb}
                />
                <View style={styles.episodeInfo}>
                  <Text style={styles.episodeBadge}>
                    {parentSeries?.title} • حلقة {ep.episodeNumber}
                  </Text>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {ep.title}
                  </Text>
                  <Text style={styles.cardSubtitle}>{ep.duration}</Text>
                </View>
                <View style={styles.playCircle}>
                  <Ionicons name="play" size={18} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <Text style={styles.sectionTitle}>الإعلانات والتشويق</Text>
        {adsList.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد إعلانات حالياً</Text>
        ) : (
          adsList.slice(0, 3).map((ad) => (
            <View key={ad.id} style={styles.largeCard}>
              <Image
                source={
                  ad.imageUrl && ad.imageUrl.trim()
                    ? { uri: ad.imageUrl.trim() }
                    : LOCAL_SERIES_IMAGE
                }
                style={styles.largeImage}
              />
              <Text style={styles.cardTitle}>{ad.title}</Text>
              <Text style={styles.cardSubtitle}>{ad.seriesName}</Text>
              {ad.videoUrl ? (
                <TouchableOpacity
                  style={styles.watchButton}
                  onPress={() => openPlayer(ad.title, ad.videoUrl)}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.watchText}>مشاهدة الإعلان</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>آخر الأخبار</Text>
        {news.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد أخبار حالياً</Text>
        ) : (
          news.slice(0, 3).map((item) => (
            <View key={item.id} style={styles.newsCard}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsContent}>{item.content}</Text>
            </View>
          ))
        )}

        <Text style={styles.footer}>VOXLINO</Text>
      </ScrollView>
    );
  }

  function renderSeriesDetails() {
    const current = selectedSeries || featuredSeries;
    const seriesEpisodes = episodesList.filter(
      (ep) => String(ep.seriesId) === String(current.id)
    );

    return (
      <ScrollView style={styles.container}>
        <ImageBackground
          source={getSeriesImageSource(current)}
          style={styles.detailsHero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            {renderHeader(true, () => setPage('home'))}
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>{current.title}</Text>
              <Text style={styles.heroSubtitle}>{current.subtitle}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.detailsBox}>
          <View style={styles.scheduleBadge}>
            <Ionicons name="time-outline" size={18} color="#D9AE55" />
            <Text style={styles.scheduleText}>
              موعد العرض: {current.schedule || 'قريباً'}
            </Text>
          </View>

          <Text style={styles.detailsDescription}>
            {current.description || 'لا يوجد وصف متاح لهذا المسلسل حالياً.'}
          </Text>

          <Text style={styles.sectionTitleNoMargin}>الحلقات المتاحة</Text>
          {seriesEpisodes.length === 0 ? (
            <Text style={styles.emptyText}>
              لم تتم إضافة حلقات لهذا المسلسل بعد
            </Text>
          ) : (
            seriesEpisodes.map((ep) => (
              <TouchableOpacity
                key={ep.id}
                style={styles.episodeCard}
                onPress={() =>
                  openPlayer(`${current.title} - حلقة ${ep.episodeNumber}`, ep.videoUrl)
                }
              >
                <Image
                  source={
                    ep.imageUrl && ep.imageUrl.trim()
                      ? { uri: ep.imageUrl.trim() }
                      : getSeriesImageSource(current)
                  }
                  style={styles.episodeThumb}
                />
                <View style={styles.episodeInfo}>
                  <Text style={styles.episodeBadge}>حلقة {ep.episodeNumber}</Text>
                  <Text style={styles.cardTitle}>{ep.title}</Text>
                  <Text style={styles.cardSubtitle}>{ep.duration}</Text>
                </View>
                <View style={styles.playCircle}>
                  <Ionicons name="play" size={18} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    );
  }

  function renderSeries() {
    return (
      <ScrollView style={styles.container}>
        {renderHeader(true, () => setPage('home'))}
        <Text style={styles.pageTitle}>المسلسلات</Text>
        {seriesList.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={styles.largeCard}
            onPress={() => openSeriesDetails(s)}
          >
            <Image source={getSeriesImageSource(s)} style={styles.largeImage} />
            <Text style={styles.cardTitle}>{s.title}</Text>
            <Text style={styles.cardSubtitle}>{s.subtitle}</Text>
            <Text style={styles.scheduleMiniText}>{s.schedule}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  function renderAds() {
    return (
      <ScrollView style={styles.container}>
        {renderHeader(true, () => setPage('home'))}
        <Text style={styles.pageTitle}>الإعلانات</Text>
        {adsList.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد إعلانات متاحة حالياً</Text>
        ) : (
          adsList.map((ad) => (
            <View key={ad.id} style={styles.largeCard}>
              <Image
                source={
                  ad.imageUrl && ad.imageUrl.trim()
                    ? { uri: ad.imageUrl.trim() }
                    : LOCAL_SERIES_IMAGE
                }
                style={styles.largeImage}
              />
              <Text style={styles.cardTitle}>{ad.title}</Text>
              <Text style={styles.cardSubtitle}>{ad.seriesName}</Text>
              {ad.description ? (
                <Text style={styles.newsContent}>{ad.description}</Text>
              ) : null}
              {ad.videoUrl ? (
                <TouchableOpacity
                  style={styles.watchButton}
                  onPress={() => openPlayer(ad.title, ad.videoUrl)}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.watchText}>مشاهدة الإعلان</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>
    );
  }

  function renderNews() {
    return (
      <ScrollView style={styles.container}>
        {renderHeader(true, () => setPage('home'))}
        <Text style={styles.pageTitle}>الأخبار</Text>
        {news.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد أخبار حالياً</Text>
        ) : (
          news.map((item) => (
            <View key={item.id} style={styles.newsCard}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsContent}>{item.content}</Text>
            </View>
          ))
        )}
      </ScrollView>
    );
  }

  function renderSearch() {
    const q = searchText.trim().toLowerCase();
    const matchedSeries = q
      ? seriesList.filter(
          (s) =>
            (s.title && s.title.toLowerCase().includes(q)) ||
            (s.subtitle && s.subtitle.toLowerCase().includes(q))
        )
      : [];
    const matchedEpisodes = q
      ? episodesList.filter(
          (ep) =>
            (ep.title && ep.title.toLowerCase().includes(q)) ||
            String(ep.episodeNumber || '').includes(q)
        )
      : [];

    return (
      <ScrollView style={styles.container}>
        {renderHeader(true, () => setPage('home'))}
        <Text style={styles.pageTitle}>بحث</Text>
        <TextInput
          style={styles.input}
          placeholder="ابحث عن مسلسل أو حلقة..."
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
        />

        {q.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>المسلسلات المطابقة</Text>
            {matchedSeries.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد مسلسلات مطابقة</Text>
            ) : (
              matchedSeries.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={styles.searchResultCard}
                  onPress={() => openSeriesDetails(s)}
                >
                  <Image
                    source={getSeriesImageSource(s)}
                    style={styles.searchThumb}
                  />
                  <View style={styles.searchTextCol}>
                    <Text style={styles.cardTitle}>{s.title}</Text>
                    <Text style={styles.cardSubtitle}>{s.subtitle}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}

            <Text style={styles.sectionTitle}>الحلقات المطابقة</Text>
            {matchedEpisodes.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد حلقات مطابقة</Text>
            ) : (
              matchedEpisodes.map((ep) => (
                <TouchableOpacity
                  key={ep.id}
                  style={styles.searchResultCard}
                  onPress={() =>
                    openPlayer(`حلقة ${ep.episodeNumber} - ${ep.title}`, ep.videoUrl)
                  }
                >
                  <View style={styles.searchTextCol}>
                    <Text style={styles.cardTitle}>
                      حلقة {ep.episodeNumber}: {ep.title}
                    </Text>
                    <Text style={styles.cardSubtitle}>{ep.duration}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>
    );
  }

  function renderLogin() {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.logoCenter}>
          VOX<Text style={styles.logoRed}>LINO</Text>
        </Text>
        <Text style={styles.pageTitle}>دخول الإدارة</Text>

        <TextInput
          style={styles.input}
          placeholder="البريد الإلكتروني"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="كلمة المرور"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setPage('home')}>
          <Text style={styles.moreText}>العودة إلى الرئيسية</Text>
        </TouchableOpacity>
      </View>
    );
      }
  function renderAdmin() {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={18} color="#FF5367" />
            <Text style={styles.headerLink}>خروج</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setPage('home')}>
            <Text style={styles.logo}>
              VOX<Text style={styles.logoRed}>LINO</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.pageTitle}>لوحة الإدارة</Text>

        <View style={styles.adminTabs}>
          <TouchableOpacity
            style={[styles.adminTab, adminTab === 'news' && styles.adminTabActive]}
            onPress={() => setAdminTab('news')}
          >
            <Text style={styles.adminTabText}>الأخبار</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.adminTab,
              adminTab === 'series' && styles.adminTabActive,
            ]}
            onPress={() => setAdminTab('series')}
          >
            <Text style={styles.adminTabText}>المسلسلات</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.adminTab,
              adminTab === 'episodes' && styles.adminTabActive,
            ]}
            onPress={() => setAdminTab('episodes')}
          >
            <Text style={styles.adminTabText}>الحلقات</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.adminTab, adminTab === 'ads' && styles.adminTabActive]}
            onPress={() => setAdminTab('ads')}
          >
            <Text style={styles.adminTabText}>الإعلانات</Text>
          </TouchableOpacity>
        </View>

        {adminTab === 'news' && (
          <>
            <View style={styles.adminCard}>
              <Text style={styles.sectionTitleNoMargin}>إضافة خبر جديد</Text>
              <TextInput
                style={styles.inputNoMargin}
                placeholder="عنوان الخبر"
                placeholderTextColor="#888"
                value={newsTitle}
                onChangeText={setNewsTitle}
              />

              <TextInput
                style={[styles.inputNoMargin, styles.textArea]}
                placeholder="محتوى الخبر"
                placeholderTextColor="#888"
                multiline
                value={newsContent}
                onChangeText={setNewsContent}
              />

              <TouchableOpacity
                style={styles.primaryButtonNoMargin}
                onPress={publishNews}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'جارٍ النشر...' : 'نشر الخبر'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>الأخبار المنشورة</Text>
            {news.map((item) => (
              <View style={styles.newsCard} key={item.id}>
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.newsContent}>{item.content}</Text>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteNews(item.id)}
                >
                  <Text style={styles.deleteText}>حذف الخبر</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {adminTab === 'series' && (
          <>
            <View style={styles.adminCard}>
              <Text style={styles.sectionTitleNoMargin}>إضافة مسلسل جديد</Text>

              <TextInput
                style={styles.inputNoMargin}
                placeholder="اسم المسلسل"
                placeholderTextColor="#888"
                value={seriesTitle}
                onChangeText={setSeriesTitle}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="العنوان الفرعي / الأبطال"
                placeholderTextColor="#888"
                value={seriesSubtitle}
                onChangeText={setSeriesSubtitle}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="موعد العرض (مثال: كل أربعاء 20:00)"
                placeholderTextColor="#888"
                value={seriesSchedule}
                onChangeText={setSeriesSchedule}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="رابط صورة المسلسل (اختياري)"
                placeholderTextColor="#888"
                autoCapitalize="none"
                value={seriesImageUrl}
                onChangeText={setSeriesImageUrl}
              />

              <TextInput
                style={[styles.inputNoMargin, styles.textArea]}
                placeholder="قصة المسلسل"
                placeholderTextColor="#888"
                multiline
                value={seriesDescription}
                onChangeText={setSeriesDescription}
              />

              <TouchableOpacity
                style={styles.featuredToggle}
                onPress={() => setSeriesFeatured(!seriesFeatured)}
              >
                <Ionicons
                  name={seriesFeatured ? 'checkbox' : 'square-outline'}
                  size={22}
                  color="#D9AE55"
                />
                <Text style={styles.featuredToggleText}>
                  جعله المسلسل المميز في الرئيسية
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButtonNoMargin}
                onPress={publishSeries}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'جارٍ الإضافة...' : 'إضافة المسلسل'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>المسلسلات الحالية</Text>
            {seriesList.map((item) => (
              <View style={styles.newsCard} key={item.id}>
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                {!String(item.id).startsWith('default-') && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteSeries(item.id)}
                  >
                    <Text style={styles.deleteText}>حذف المسلسل</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </>
        )}

        {adminTab === 'episodes' && (
          <>
            <View style={styles.adminCard}>
              <Text style={styles.sectionTitleNoMargin}>إضافة حلقة جديدة</Text>
              <Text style={styles.cardSubtitle}>اختر المسلسل:</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.seriesChipsRow}
              >
                {seriesList.map((s) => {
                  const active = String(epSeriesId) === String(s.id);
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.seriesChip,
                        active && styles.seriesChipActive,
                      ]}
                      onPress={() => setEpSeriesId(s.id)}
                    >
                      <Text style={styles.seriesChipText}>{s.title}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <TextInput
                style={styles.inputNoMargin}
                placeholder="رقم الحلقة (مثال: 37)"
                placeholderTextColor="#888"
                keyboardType="numeric"
                value={epNumber}
                onChangeText={setEpNumber}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="عنوان الحلقة"
                placeholderTextColor="#888"
                value={epTitle}
                onChangeText={setEpTitle}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="مدة الحلقة (مثال: 45 دقيقة)"
                placeholderTextColor="#888"
                value={epDuration}
                onChangeText={setEpDuration}
              />

              <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => pickAndUploadVideo('episode')}
                disabled={uploadingVideo}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={18}
                  color="#D9AE55"
                />
                <Text style={styles.uploadButtonText}>
                  {uploadingVideo
                    ? 'جارٍ رفع الفيديو إلى Supabase...'
                    : 'اختيار فيديو من الهاتف ورفعه'}
                </Text>
              </TouchableOpacity>

              <TextInput
                style={[styles.inputNoMargin, styles.textArea]}
                placeholder="روابط السيرفرات أو الفيديو (يمكن وضع أكثر من رابط في أسطر منفصلة أو مفصولة بفاصلة)"
                placeholderTextColor="#888"
                multiline
                autoCapitalize="none"
                value={epVideoUrl}
                onChangeText={setEpVideoUrl}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="رابط صورة الحلقة (اختياري)"
                placeholderTextColor="#888"
                autoCapitalize="none"
                value={epImageUrl}
                onChangeText={setEpImageUrl}
              />

              <TouchableOpacity
                style={styles.primaryButtonNoMargin}
                onPress={publishEpisode}
                disabled={loading || uploadingVideo}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'جارٍ الحفظ...' : 'إضافة الحلقة'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>الحلقات المضافة</Text>
            {episodesList.map((ep) => {
              const count = parseServerUrls(ep.videoUrl).length;
              return (
                <View style={styles.newsCard} key={ep.id}>
                  <Text style={styles.newsTitle}>
                    حلقة {ep.episodeNumber}: {ep.title}
                  </Text>
                  <Text style={styles.cardSubtitle}>
                    {ep.duration} •{' '}
                    {count === 1 ? 'سيرفر واحد' : `${count} سيرفرات`}
                  </Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteEpisode(ep.id)}
                  >
                    <Text style={styles.deleteText}>حذف الحلقة</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </>
        )}

        {adminTab === 'ads' && (
          <>
            <View style={styles.adminCard}>
              <Text style={styles.sectionTitleNoMargin}>إضافة إعلان جديد</Text>

              <TextInput
                style={styles.inputNoMargin}
                placeholder="عنوان الإعلان (مثال: إعلان الحلقة 37)"
                placeholderTextColor="#888"
                value={adTitle}
                onChangeText={setAdTitle}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="اسم المسلسل المرتبط (اختياري)"
                placeholderTextColor="#888"
                value={adSeriesName}
                onChangeText={setAdSeriesName}
              />

              <TextInput
                style={styles.inputNoMargin}
                placeholder="رابط صورة الإعلان (اختياري)"
                placeholderTextColor="#888"
                autoCapitalize="none"
                value={adImageUrl}
                onChangeText={setAdImageUrl}
              />

              <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => pickAndUploadVideo('ad')}
                disabled={uploadingVideo}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={18}
                  color="#D9AE55"
                />
                <Text style={styles.uploadButtonText}>
                  {uploadingVideo
                    ? 'جارٍ رفع الفيديو...'
                    : 'اختيار فيديو إعلان من الهاتف ورفعه'}
                </Text>
              </TouchableOpacity>

              <TextInput
                style={styles.inputNoMargin}
                placeholder="رابط فيديو الإعلان (اختياري)"
                placeholderTextColor="#888"
                autoCapitalize="none"
                value={adVideoUrl}
                onChangeText={setAdVideoUrl}
              />

              <TextInput
                style={[styles.inputNoMargin, styles.textArea]}
                placeholder="تفاصيل الإعلان"
                placeholderTextColor="#888"
                multiline
                value={adDescription}
                onChangeText={setAdDescription}
              />

              <TouchableOpacity
                style={styles.primaryButtonNoMargin}
                onPress={publishAd}
                disabled={loading || uploadingVideo}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'جارٍ النشر...' : 'نشر الإعلان'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>الإعلانات المنشورة</Text>
            {adsList.map((ad) => (
              <View style={styles.newsCard} key={ad.id}>
                <Text style={styles.newsTitle}>{ad.title}</Text>
                <Text style={styles.cardSubtitle}>{ad.seriesName}</Text>
                {ad.description ? (
                  <Text style={styles.newsContent}>{ad.description}</Text>
                ) : null}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteAd(ad.id)}
                >
                  <Text style={styles.deleteText}>حذف الإعلان</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    );
}
  function renderVideoModal() {
    const currentUrl = playerServers[activeServerIndex] || '';

    return (
      <Modal
        visible={playerVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setPlayerVisible(false)}
      >
        <View style={styles.playerContainer}>
          <View style={styles.playerHeader}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setPlayerVisible(false)}
            >
              <Ionicons name="close" size={18} color="#FFFFFF" />
              <Text style={styles.headerLink}>إغلاق</Text>
            </TouchableOpacity>

            <Text style={styles.playerTitle} numberOfLines={1}>
              {playerTitle}
            </Text>
          </View>

          {playerServers.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.serversBar}
              contentContainerStyle={styles.serversBarContent}
            >
              {playerServers.map((_, idx) => {
                const isSelected = idx === activeServerIndex;
                return (
                  <TouchableOpacity
                    key={`${idx}`}
                    style={[
                      styles.serverButton,
                      isSelected && styles.serverButtonActive,
                    ]}
                    onPress={() => setActiveServerIndex(idx)}
                  >
                    <Ionicons
                      name="server-outline"
                      size={14}
                      color={isSelected ? '#FFFFFF' : '#D9AE55'}
                    />
                    <Text
                      style={[
                        styles.serverButtonText,
                        isSelected && styles.serverButtonTextActive,
                      ]}
                    >
                      سيرفر {idx + 1}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.playerBody}>
            {Platform.OS === 'web' ? (
              isDirectVideoFile(currentUrl) ? (
                <video
                  key={currentUrl}
                  src={currentUrl}
                  controls
                  autoPlay
                  style={{
                    width: '100%',
                    maxHeight: '72vh',
                    backgroundColor: '#000000',
                    borderRadius: 8,
                  }}
                />
              ) : (
                <iframe
                  key={currentUrl}
                  src={currentUrl}
                  title={playerTitle}
                  allowFullScreen
                  style={{
                    width: '100%',
                    height: '72vh',
                    border: 'none',
                    backgroundColor: '#000000',
                    borderRadius: 8,
                  }}
                />
              )
            ) : currentUrl ? (
              isDirectVideoFile(currentUrl) ? (
                <DirectVideoPlayer
                  key={currentUrl}
                  uri={currentUrl}
                  style={
                    styles.webview || {
                      flex: 1,
                      width: '100%',
                      height: 260,
                      backgroundColor: '#000000',
                    }
                  }
                />
              ) : WebView ? (
                <WebView
                  key={currentUrl}
                  source={{ uri: currentUrl }}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  allowsInlineMediaPlayback={true}
                  mediaPlaybackRequiresUserAction={false}
                  style={styles.webview}
                />
              ) : null
            ) : (
              <View style={styles.mobilePlayerBox}>
                <Ionicons name="film-outline" size={48} color="#D9AE55" />
                <Text style={styles.newsTitle}>{playerTitle}</Text>
                <TouchableOpacity
                  style={styles.primaryButtonNoMargin}
                  onPress={() => Linking.openURL(currentUrl)}
                >
                  <Text style={styles.primaryButtonText}>فتح الرابط</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  }

  function renderBottomNav() {
    if (page === 'login' || page === 'admin') return null;

    const navItems = [
      { key: 'home', label: 'الرئيسية', icon: 'home', iconOutline: 'home-outline' },
      {
        key: 'visitorSeries',
        label: 'المسلسلات',
        icon: 'tv',
        iconOutline: 'tv-outline',
      },
      {
        key: 'visitorAds',
        label: 'الإعلانات',
        icon: 'megaphone',
        iconOutline: 'megaphone-outline',
      },
      {
        key: 'visitorNews',
        label: 'الأخبار',
        icon: 'newspaper',
        iconOutline: 'newspaper-outline',
      },
      {
        key: 'visitorSearch',
        label: 'بحث',
        icon: 'search',
        iconOutline: 'search-outline',
      },
    ];

    return (
      <View style={styles.bottomNav}>
        {navItems.map((nav) => {
          const isActive =
            page === nav.key ||
            (nav.key === 'visitorSeries' && page === 'seriesDetails');
          return (
            <TouchableOpacity
              key={nav.key}
              style={styles.navItem}
              onPress={() => setPage(nav.key)}
            >
              <Ionicons
                name={isActive ? nav.icon : nav.iconOutline}
                size={20}
                color={isActive ? '#E50914' : '#AAAAAA'}
              />
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {nav.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.app}>
      <StatusBar barStyle="light-content" backgroundColor="#080808" />

      {page === 'home' && renderHome()}
      {page === 'seriesDetails' && renderSeriesDetails()}
      {page === 'visitorSeries' && renderSeries()}
      {page === 'visitorAds' && renderAds()}
      {page === 'visitorNews' && renderNews()}
      {page === 'visitorSearch' && renderSearch()}
      {page === 'login' && renderLogin()}
      {page === 'admin' && renderAdmin()}

      {renderVideoModal()}
      {renderBottomNav()}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: '#080808',
  },
  container: {
    flex: 1,
    backgroundColor: '#080808',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#080808',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 35,
    paddingBottom: 15,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#252525',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 2,
    fontStyle: 'italic',
  },
  logoCenter: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  logoRed: {
    color: '#E50914',
  },
  headerLink: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#261014',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
  },
  hero: {
    height: 520,
    justifyContent: 'space-between',
    backgroundColor: '#171717',
  },
  detailsHero: {
    height: 360,
    justifyContent: 'space-between',
    backgroundColor: '#171717',
  },
  heroImage: {
    resizeMode: 'cover',
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'space-between',
  },
  heroText: {
    padding: 22,
    paddingBottom: 35,
  },
  featured: {
    color: '#D9AE55',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'right',
    marginTop: 6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
    textAlign: 'right',
    marginTop: 6,
  },
  heroSubtitle: {
    color: '#EEEEEE',
    fontSize: 14,
    textAlign: 'right',
    marginVertical: 12,
  },
  heroButtons: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  watchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E50914',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 5,
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  watchText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#333333',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#D9AE55',
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  infoText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'right',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 13,
  },
  sectionTitleNoMargin: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: 15,
  },
  moreText: {
    color: '#D9AE55',
    textAlign: 'center',
    margin: 12,
  },
  seriesCard: {
    width: 145,
    marginHorizontal: 7,
    marginBottom: 12,
  },
  seriesImage: {
    width: 145,
    height: 195,
    borderRadius: 6,
    backgroundColor: '#222222',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 8,
  },
  cardSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  scheduleMiniText: {
    color: '#D9AE55',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
  },
  detailsBox: {
    padding: 18,
  },
  scheduleBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#191919',
    borderColor: '#333333',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 18,
  },
  scheduleText: {
    color: '#D9AE55',
    fontWeight: 'bold',
    fontSize: 14,
  },
  detailsDescription: {
    color: '#DDDDDD',
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'right',
    marginBottom: 20,
  },
  episodeCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#171717',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: '#262626',
  },
  episodeThumb: {
    width: 90,
    height: 62,
    borderRadius: 6,
    backgroundColor: '#222222',
  },
  episodeInfo: {
    flex: 1,
  },
  episodeBadge: {
    color: '#D9AE55',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 4,
  },
  playCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E50914',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 20,
  },
  largeCard: {
    backgroundColor: '#171717',
    margin: 12,
    padding: 10,
    borderRadius: 8,
  },
  largeImage: {
    width: '100%',
    height: 230,
    borderRadius: 6,
    backgroundColor: '#222222',
  },
  newsCard: {
    backgroundColor: '#191919',
    marginHorizontal: 14,
    marginVertical: 7,
    padding: 15,
    borderRadius: 8,
    borderRightWidth: 3,
    borderRightColor: '#E50914',
  },
  newsTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 8,
  },
  newsContent: {
    color: '#CCCCCC',
    textAlign: 'right',
    lineHeight: 23,
  },
  searchResultCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#171717',
    marginHorizontal: 14,
    marginVertical: 6,
    padding: 10,
    borderRadius: 8,
    gap: 12,
  },
  searchThumb: {
    width: 64,
    height: 84,
    borderRadius: 6,
    backgroundColor: '#222222',
  },
  searchTextCol: {
    flex: 1,
  },
  emptyText: {
    color: '#888888',
    textAlign: 'center',
    padding: 15,
  },
  input: {
    backgroundColor: '#191919',
    borderWidth: 1,
    borderColor: '#444444',
    borderRadius: 7,
    color: '#FFFFFF',
    padding: 13,
    marginHorizontal: 15,
    marginVertical: 8,
    textAlign: 'right',
  },
  inputNoMargin: {
    backgroundColor: '#191919',
    borderWidth: 1,
    borderColor: '#444444',
    borderRadius: 7,
    color: '#FFFFFF',
    padding: 13,
    marginVertical: 7,
    textAlign: 'right',
  },
  textArea: {
    height: 110,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: '#E50914',
    borderRadius: 7,
    padding: 14,
    margin: 15,
    alignItems: 'center',
  },
  primaryButtonNoMargin: {
    backgroundColor: '#E50914',
    borderRadius: 7,
    padding: 14,
    marginTop: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  uploadButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#211C12',
    borderWidth: 1,
    borderColor: '#D9AE55',
    borderRadius: 7,
    padding: 12,
    marginTop: 8,
  },
  uploadButtonText: {
    color: '#D9AE55',
    fontWeight: 'bold',
    fontSize: 14,
  },
  seriesChipsRow: {
    marginVertical: 8,
  },
  seriesChip: {
    backgroundColor: '#1F1F1F',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#333333',
  },
  seriesChipActive: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  seriesChipText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  adminTabs: {
    flexDirection: 'row-reverse',
    marginHorizontal: 12,
    marginBottom: 10,
    gap: 6,
  },
  adminTab: {
    flex: 1,
    backgroundColor: '#171717',
    paddingVertical: 11,
    borderRadius: 7,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#282828',
  },
  adminTabActive: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  adminTabText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  adminCard: {
    backgroundColor: '#171717',
    margin: 12,
    padding: 14,
    borderRadius: 8,
  },
  featuredToggle: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    marginBottom: 4,
  },
  featuredToggleText: {
    color: '#EEEEEE',
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#301015',
    borderRadius: 7,
    padding: 12,
    marginTop: 15,
  },
  deleteText: {
    color: '#FF5367',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  playerContainer: {
    flex: 1,
    backgroundColor: '#080808',
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 38,
    paddingBottom: 14,
    backgroundColor: '#121212',
    gap: 12,
  },
  playerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  serversBar: {
    maxHeight: 54,
    backgroundColor: '#121212',
    borderBottomWidth: 1,
    borderBottomColor: '#242424',
  },
  serversBarContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  serverButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E1E1E',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  serverButtonActive: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  serverButtonText: {
    color: '#DDDDDD',
    fontSize: 13,
    fontWeight: 'bold',
  },
  serverButtonTextActive: {
    color: '#FFFFFF',
  },
  playerBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  webview: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000000',
  },
  mobilePlayerBox: {
    width: '100%',
    backgroundColor: '#171717',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    gap: 8,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingVertical: 10,
  },
  navItem: {
    alignItems: 'center',
    gap: 3,
  },
  navText: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: 'bold',
  },
  navTextActive: {
    color: '#E50914',
  },
  footer: {
    color: '#777777',
    textAlign: 'center',
    padding: 20,
    letterSpacing: 3,
  },
});

                    
            
                   
                  
                
