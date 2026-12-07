import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Image,
  ImageBackground,
  Platform,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { createClient } from '@supabase/supabase-js';
let WebView = null;
if (Platform.OS !== 'web') {
  WebView = require('react-native-webview').WebView;
  }import { VideoView, useVideoPlayer } from 'expo-video';

function DirectVideoPlayer({ uri, style }) {
  const player = useVideoPlayer(uri, (p) => {
      p.loop = false;
        });

          return (
              <VideoView
                    player={player}
                          style={style}
                                nativeControls
                                      contentFit="contain"
                                          />
                                            );
                                            }


  

import esrefBackground from './esref.jpg';

const SUPABASE_URL = 'https://terbpuqeqwfccsvbzkff.supabase.co';
const SUPABASE_KEY =
  'sb_publishable_F2NPh7AU6EyzZbPo9C3Adg_4LrJsC7Z';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const DEFAULT_SERIES = [
  {
    id: 'default-1',
    title: 'إشرف رؤيا',
    subtitle: 'إشرف ونيسان — قصة حب ودراما وتشويق',
    description:
      'عمل درامي مشوّق يجمع بين إشرف ونيسان في صراعات عاطفية وقرارات مصيرية تغيّر مجرى حياتهما.',
    schedule: 'كل أربعاء — الساعة 20:00',
    imageUrl: null,
    localImage: esrefBackground,
    isFeatured: true,
  },
  {
    id: 'default-2',
    title: 'مسلسل جديد قادم',
    subtitle: 'قريباً على VOXLINO',
    description:
      'إنتاج درامي مرتقب يجمع بين الغموض والتشويق بمشاركة نخبة من النجوم.',
    schedule: 'قريباً',
    imageUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800',
    localImage: null,
    isFeatured: false,
  },
  {
    id: 'default-3',
    title: 'أسرار الماضي',
    subtitle: 'دراما وتشويق',
    description:
      'أسرار مدفونة منذ سنوات تعود إلى السطح لتكشف حقائق لم تكن في الحسبان.',
    schedule: 'كل جمعة — الساعة 21:00',
    imageUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800',
    localImage: null,
    isFeatured: false,
  },
];

function getImageSource(item) {
  if (item?.localImage) return item.localImage;
  if (item?.imageUrl && item.imageUrl.trim()) {
    return { uri: item.imageUrl.trim() };
  }
  return esrefBackground;
}

function parseServerUrls(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return [];
  return rawUrl
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter((u) => u.length > 0);
}

function isDirectVideoFile(url) {
  if (!url) return false;
  return /\.(mp4|m3u8|webm|ogg|mov)(\?.*)?$/i.test(url.trim());
}
export default function App() {
  const [page, setPage] = useState('home');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [news, setNews] = useState([]);
  const [seriesList, setSeriesList] = useState(DEFAULT_SERIES);
  const [adsList, setAdsList] = useState([]);
  const [episodesList, setEpisodesList] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState(DEFAULT_SERIES[0]);

  const [playerVisible, setPlayerVisible] = useState(false);
  const [playerTitle, setPlayerTitle] = useState('');
  const [playerServers, setPlayerServers] = useState([]);
  const [activeServerIndex, setActiveServerIndex] = useState(0);

  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');

  const [seriesTitle, setSeriesTitle] = useState('');
  const [seriesSubtitle, setSeriesSubtitle] = useState('');
  const [seriesDescription, setSeriesDescription] = useState('');
  const [seriesSchedule, setSeriesSchedule] = useState('');
  const [seriesImageUrl, setSeriesImageUrl] = useState('');
  const [seriesFeatured, setSeriesFeatured] = useState(false);

  const [adTitle, setAdTitle] = useState('');
  const [adSeriesName, setAdSeriesName] = useState('');
  const [adDescription, setAdDescription] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adVideoUrl, setAdVideoUrl] = useState('');

  const [epSeriesId, setEpSeriesId] = useState(DEFAULT_SERIES[0].id);
  const [epNumber, setEpNumber] = useState('37');
  const [epTitle, setEpTitle] = useState('');
  const [epDuration, setEpDuration] = useState('45 دقيقة');
  const [epVideoUrl, setEpVideoUrl] = useState('');
  const [epImageUrl, setEpImageUrl] = useState('');

  const [searchText, setSearchText] = useState('');
  const [adminTab, setAdminTab] = useState('news');

  useEffect(() => {
    loadAllData();
    checkSession();
  }, []);

  async function loadAllData() {
    await Promise.all([
      loadHomeNews(),
      loadSeries(),
      loadAds(),
      loadEpisodes(),
    ]);
  }

  async function checkSession() {
    const { data, error } = await supabase.auth.getSession();

    if (!error && data && data.session) {
      setUser(data.session.user);
      const { data: adminResult, error: adminError } = await supabase.rpc(
        'is_voxlino_admin'
      );
      if (!adminError && adminResult === true) {
        setIsAdmin(true);
      }
    }
  }

  async function loadHomeNews() {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      setNews(data || []);
    }
  }

  async function loadSeries() {
    const { data, error } = await supabase
      .from('series')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      const normalized = data.map((row) => ({
        id: String(row.id),
        title: row.title || 'مسلسل بدون عنوان',
        subtitle: row.subtitle || 'دراما VOXLINO',
        description:
          row.description || 'تابع أحدث حلقات المسلسل وتفاصيله عبر VOXLINO.',
        schedule: row.schedule || 'مواعيد العرض قريباً',
        imageUrl: row.image_url || row.imageUrl || null,
        localImage: null,
        isFeatured: Boolean(row.is_featured ?? row.isFeatured),
      }));
      setSeriesList(normalized);
      const featuredItem =
        normalized.find((item) => item.isFeatured) || normalized[0];
      setSelectedSeries(featuredItem);
      setEpSeriesId(featuredItem.id);
    } else {
      setSeriesList(DEFAULT_SERIES);
      setSelectedSeries(DEFAULT_SERIES[0]);
      setEpSeriesId(DEFAULT_SERIES[0].id);
    }
  }

  async function loadAds() {
    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const normalized = data.map((row) => ({
        id: String(row.id),
        title: row.title || 'إعلان جديد',
        seriesName: row.series_name || row.seriesName || 'VOXLINO',
        description: row.description || '',
        imageUrl: row.image_url || row.imageUrl || null,
        videoUrl: row.video_url || row.videoUrl || null,
      }));
      setAdsList(normalized);
    }
  }

  async function loadEpisodes() {
    const { data, error } = await supabase
      .from('episodes')
      .select('*')
      .order('episode_number', { ascending: true });

    if (!error && Array.isArray(data)) {
      const normalized = data.map((row) => ({
        id: String(row.id),
        seriesId: String(row.series_id || row.seriesId || ''),
        episodeNumber: Number(row.episode_number ?? row.episodeNumber ?? 1),
        title: row.title || 'حلقة جديدة',
        duration: row.duration || '45 دقيقة',
        videoUrl: row.video_url || row.videoUrl || '',
        imageUrl: row.image_url || row.imageUrl || null,
      }));
      setEpisodesList(normalized);
    }
  }

  async function pickAndUploadVideo(target = 'episode') {
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('تنبيه', 'يرجى السماح بالوصول إلى المعرض لاختيار الفيديو.');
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

      const response = await fetch(asset.uri);
      const arrayBuffer = await response.arrayBuffer();

      const rawName = asset.fileName || `video-${Date.now()}.mp4`;
      const extMatch = rawName.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1].toLowerCase() : 'mp4';
      const filePath = `${target}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;
      const contentType =
        asset.mimeType || `video/${ext === 'mov' ? 'quicktime' : ext}`;

      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(filePath, arrayBuffer, {
          contentType,
          upsert: false,
        });

      setUploadingVideo(false);

      if (uploadError) {
        Alert.alert('فشل رفع الفيديو', uploadError.message);
        return;
      }

      const { data: pubData } = supabase.storage
        .from('videos')
        .getPublicUrl(filePath);

      const publicUrl = pubData?.publicUrl || '';
      if (target === 'ad') {
        setAdVideoUrl((prev) => (prev ? `${prev}\n${publicUrl}` : publicUrl));
      } else {
        setEpVideoUrl((prev) => (prev ? `${prev}\n${publicUrl}` : publicUrl));
      }

      Alert.alert('تم الرفع', 'تم رفع الفيديو إلى Supabase وإرفاق رابطه بنجاح.');
    } catch (err) {
      setUploadingVideo(false);
      Alert.alert('خطأ أثناء الرفع', err?.message || 'تعذر رفع الفيديو من الجهاز.');
    }
  }
   function openVideoPlayer(title, rawUrl) {
    const servers = parseServerUrls(rawUrl);
    if (servers.length === 0) {
      Alert.alert('تنبيه', 'لا يوجد رابط فيديو أو سيرفر مرفق لهذا العنصر.');
      return;
    }
    setPlayerTitle(title || 'مشاهدة الفيديو');
    setPlayerServers(servers);
    setActiveServerIndex(0);
    setPlayerVisible(true);
  }

  async function confirmAction(title, message, onConfirm) {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' && window.confirm(`${title}\n${message}`);
      if (ok) {
        await onConfirm();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'تأكيد', style: 'destructive', onPress: onConfirm },
    ]);
  }

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('تنبيه', 'أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) {
      setLoading(false);
      Alert.alert('فشل الدخول', error.message);
      return;
    }

    const { data: adminResult, error: adminError } = await supabase.rpc(
      'is_voxlino_admin'
    );

    setLoading(false);

    if (adminError || adminResult !== true) {
      await supabase.auth.signOut();
      setIsAdmin(false);
      Alert.alert('غير مسموح', 'هذا الحساب ليس حساب مشرف');
      return;
    }

    setUser(data.user);
    setIsAdmin(true);
    setPage('admin');
    setPassword('');
    await loadAllData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setPage('home');
  }

  async function publishNews() {
    if (!newsTitle.trim() || !newsContent.trim()) {
      Alert.alert('تنبيه', 'اكتب عنوان الخبر ومحتواه');
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('news').insert([
      {
        title: newsTitle.trim(),
        content: newsContent.trim(),
      },
    ]);
    setLoading(false);

    if (error) {
      Alert.alert('خطأ', error.message);
      return;
    }

    setNewsTitle('');
    setNewsContent('');
    await loadHomeNews();
    Alert.alert('نجاح', 'تم نشر الخبر بنجاح');
  }

  async function deleteNews(id) {
    await confirmAction(
      'حذف الخبر',
      'هل تريد حذف هذا الخبر؟',
      async () => {
        const { error } = await supabase.from('news').delete().eq('id', id);
        if (error) {
          Alert.alert('خطأ', error.message);
        } else {
          await loadHomeNews();
        }
      }
    );
  }

  async function publishSeries() {
    if (!seriesTitle.trim()) {
      Alert.alert('تنبيه', 'اكتب اسم المسلسل');
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('series').insert([
      {
        title: seriesTitle.trim(),
        subtitle: seriesSubtitle.trim() || 'دراما VOXLINO',
        description:
          seriesDescription.trim() ||
          'تابع أحداث المسلسل ومواعيد حلقاته عبر VOXLINO.',
        schedule: seriesSchedule.trim() || 'قريباً',
        image_url: seriesImageUrl.trim() || null,
        is_featured: seriesFeatured,
      },
    ]);
    setLoading(false);

    if (error) {
      Alert.alert(
        'تنبيه قاعدة البيانات',
        'تأكد من إنشاء جدول series في Supabase أولاً.\nالتفاصيل: ' +
          error.message
      );
      return;
    }

    setSeriesTitle('');
    setSeriesSubtitle('');
    setSeriesDescription('');
    setSeriesSchedule('');
    setSeriesImageUrl('');
    setSeriesFeatured(false);
    await loadSeries();
    Alert.alert('نجاح', 'تمت إضافة المسلسل بنجاح');
  }

  async function deleteSeries(id) {
    if (String(id).startsWith('default-')) {
      Alert.alert('تنبيه', 'هذا المسلسل افتراضي من الكود ولا يمكن حذفه مباشرة.');
      return;
    }

    await confirmAction(
      'حذف المسلسل',
      'هل تريد حذف هذا المسلسل؟',
      async () => {
        const { error } = await supabase.from('series').delete().eq('id', id);
        if (error) {
          Alert.alert('خطأ', error.message);
        } else {
          await loadSeries();
        }
      }
    );
  }

  async function publishEpisode() {
    const servers = parseServerUrls(epVideoUrl);
    if (!epTitle.trim() || servers.length === 0) {
      Alert.alert('تنبيه', 'اكتب عنوان الحلقة وأرفق أو الصق رابط سيرفر واحد على الأقل');
      return;
    }

    const parsedNum = parseInt(epNumber, 10);
    setLoading(true);
    const { error } = await supabase.from('episodes').insert([
      {
        series_id: epSeriesId || seriesList[0]?.id || 'default-1',
        episode_number: Number.isNaN(parsedNum) ? 1 : parsedNum,
        title: epTitle.trim(),
        duration: epDuration.trim() || '45 دقيقة',
        video_url: servers.join('\n'),
        image_url: epImageUrl.trim() || null,
      },
    ]);
    setLoading(false);

    if (error) {
      Alert.alert('خطأ', error.message);
      return;
    }

    setEpTitle('');
    setEpVideoUrl('');
    setEpImageUrl('');
    setEpNumber(String((Number.isNaN(parsedNum) ? 1 : parsedNum) + 1));
    await loadEpisodes();
    Alert.alert('نجاح', 'تمت إضافة الحلقة بنجاح');
  }

  async function deleteEpisode(id) {
    await confirmAction(
      'حذف الحلقة',
      'هل تريد حذف هذه الحلقة؟',
      async () => {
        const { error } = await supabase.from('episodes').delete().eq('id', id);
        if (error) {
          Alert.alert('خطأ', error.message);
        } else {
          await loadEpisodes();
        }
      }
    );
  }

  async function publishAd() {
    if (!adTitle.trim()) {
      Alert.alert('تنبيه', 'اكتب عنوان الإعلان');
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('ads').insert([
      {
        title: adTitle.trim(),
        series_name: adSeriesName.trim() || 'VOXLINO',
        description: adDescription.trim() || '',
        image_url: adImageUrl.trim() || null,
        video_url: adVideoUrl.trim() || null,
      },
    ]);
    setLoading(false);

    if (error) {
      Alert.alert(
        'تنبيه قاعدة البيانات',
        'تأكد من تحديث جدول ads في Supabase أولاً.\nالتفاصيل: ' +
          error.message
      );
      return;
    }

    setAdTitle('');
    setAdSeriesName('');
    setAdDescription('');
    setAdImageUrl('');
    setAdVideoUrl('');
    await loadAds();
    Alert.alert('نجاح', 'تم نشر الإعلان بنجاح');
  }

  async function deleteAd(id) {
    await confirmAction(
      'حذف الإعلان',
      'هل تريد حذف هذا الإعلان؟',
      async () => {
        const { error } = await supabase.from('ads').delete().eq('id', id);
        if (error) {
          Alert.alert('خطأ', error.message);
        } else {
          await loadAds();
        }
      }
    );
  }

  function openSeriesDetails(item) {
    setSelectedSeries(item);
    setPage('seriesDetails');
  }
  function renderHeader() {
    return (
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setPage('home')}>
          <Text style={styles.logo}>
            VOX<Text style={styles.logoRed}>LINO</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => setPage(isAdmin ? 'admin' : 'login')}
        >
          <Ionicons
            name={isAdmin ? 'shield-checkmark' : 'lock-closed'}
            size={14}
            color="#FFFFFF"
          />
          <Text style={styles.headerLink}>
            {isAdmin ? 'لوحة المشرف' : 'دخول المشرف'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderHome() {
    const featuredSeries =
      seriesList.find((item) => item.isFeatured) || seriesList[0];

    return (
      <ScrollView style={styles.container}>
        <ImageBackground
          source={getImageSource(featuredSeries)}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            {renderHeader()}

            <View style={styles.heroText}>
              <Text style={styles.featured}>المسلسل المميز</Text>

              <Text style={styles.heroTitle}>{featuredSeries.title}</Text>

              <Text style={styles.heroSubtitle}>{featuredSeries.subtitle}</Text>

              <View style={styles.heroButtons}>
                <TouchableOpacity
                  style={styles.watchButton}
                  onPress={() => openSeriesDetails(featuredSeries)}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.watchText}>اكتشف المسلسل</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.infoButton}
                  onPress={() => setPage('visitorNews')}
                >
                  <Ionicons name="newspaper-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.infoText}>آخر الأخبار</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        <Text style={styles.sectionTitle}>الأكثر انتظاراً</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {seriesList.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.seriesCard}
              onPress={() => openSeriesDetails(item)}
            >
              <Image source={getImageSource(item)} style={styles.seriesImage} />

              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>أحدث الأخبار</Text>

          <TouchableOpacity onPress={() => setPage('visitorNews')}>
            <Text style={styles.moreText}>عرض الكل ←</Text>
          </TouchableOpacity>
        </View>

        {news.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد أخبار حالياً</Text>
        ) : (
          news.slice(0, 5).map((item) => (
            <View style={styles.newsCard} key={item.id}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsContent}>{item.content}</Text>
            </View>
          ))
        )}

        <Text style={styles.footer}>VOXLINO ORIGINAL</Text>
      </ScrollView>
    );
  }

  function renderSeriesDetails() {
    const item = selectedSeries || seriesList[0];
    const seriesEpisodes = episodesList.filter(
      (ep) => String(ep.seriesId) === String(item.id)
    );

    return (
      <ScrollView style={styles.container}>
        <ImageBackground
          source={getImageSource(item)}
          style={styles.detailsHero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => setPage('visitorSeries')}
              >
                <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
                <Text style={styles.headerLink}>المسلسلات</Text>
              </TouchableOpacity>

              <Text style={styles.logo}>
                VOX<Text style={styles.logoRed}>LINO</Text>
              </Text>
            </View>

            <View style={styles.heroText}>
              <Text style={styles.featured}>تفاصيل العمل</Text>
              <Text style={styles.heroTitle}>{item.title}</Text>
              <Text style={styles.heroSubtitle}>{item.subtitle}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.detailsBox}>
          <View style={styles.scheduleBadge}>
            <Ionicons name="time-outline" size={18} color="#D9AE55" />
            <Text style={styles.scheduleText}>
              موعد العرض: {item.schedule || 'قريباً'}
            </Text>
          </View>

          <Text style={styles.sectionTitleNoMargin}>القصة والملخص</Text>
          <Text style={styles.detailsDescription}>
            {item.description ||
              'عمل درامي متكامل يقدّم تجربة مشاهدة مميزة عبر منصة VOXLINO.'}
          </Text>

          <Text style={styles.sectionTitleNoMargin}>
            الحلقات ({seriesEpisodes.length})
          </Text>

          {seriesEpisodes.length === 0 ? (
            <Text style={styles.emptyText}>
              لا توجد حلقات مضافة لهذا المسلسل حالياً
            </Text>
          ) : (
            seriesEpisodes.map((ep) => {
              const serverCount = parseServerUrls(ep.videoUrl).length;
              return (
                <TouchableOpacity
                  key={ep.id}
                  style={styles.episodeCard}
                  onPress={() =>
                    openVideoPlayer(
                      `${item.title} — الحلقة ${ep.episodeNumber}: ${ep.title}`,
                      ep.videoUrl
                    )
                  }
                >
                  <Image
                    source={
                      ep.imageUrl ? { uri: ep.imageUrl } : getImageSource(item)
                    }
                    style={styles.episodeThumb}
                  />

                  <View style={styles.episodeInfo}>
                    <Text style={styles.episodeBadge}>
                      الحلقة {ep.episodeNumber} • {ep.duration}
                      {serverCount > 1 ? ` • ${serverCount} سيرفرات` : ''}
                    </Text>
                    <Text style={styles.newsTitle} numberOfLines={1}>
                      {ep.title}
                    </Text>
                  </View>

                  <View style={styles.playCircle}>
                    <Ionicons name="play" size={18} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          <TouchableOpacity
            style={styles.primaryButtonNoMargin}
            onPress={() => setPage('visitorAds')}
          >
            <Text style={styles.primaryButtonText}>مشاهدة الإعلانات</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  function renderSeries() {
    return (
      <ScrollView style={styles.container}>
        {renderHeader()}

        <Text style={styles.pageTitle}>المسلسلات</Text>

        {seriesList.map((item) => (
          <TouchableOpacity
            style={styles.largeCard}
            key={item.id}
            onPress={() => openSeriesDetails(item)}
          >
            <Image source={getImageSource(item)} style={styles.largeImage} />

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            <Text style={styles.scheduleMiniText}>
              {item.schedule || 'مواعيد العرض قريباً'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  function renderAds() {
    return (
      <ScrollView style={styles.container}>
        {renderHeader()}

        <Text style={styles.pageTitle}>الإعلانات</Text>

        {adsList.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد إعلانات حالياً</Text>
        ) : (
          adsList.map((ad) => (
            <View style={styles.largeCard} key={ad.id}>
              {ad.imageUrl ? (
                <Image
                  source={{ uri: ad.imageUrl }}
                  style={styles.largeImage}
                />
              ) : null}
              <Text style={styles.featured}>{ad.seriesName}</Text>
              <Text style={styles.cardTitle}>{ad.title}</Text>
              {ad.description ? (
                <Text style={styles.newsContent}>{ad.description}</Text>
              ) : null}

              {ad.videoUrl ? (
                <TouchableOpacity
                  style={styles.watchButton}
                  onPress={() => openVideoPlayer(ad.title, ad.videoUrl)}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.watchText}>مشاهدة فيديو الإعلان</Text>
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
        {renderHeader()}

        <Text style={styles.pageTitle}>أحدث الأخبار</Text>

        {news.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد أخبار حالياً</Text>
        ) : (
          news.map((item) => (
            <View style={styles.newsCard} key={item.id}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsContent}>{item.content}</Text>
            </View>
          ))
        )}
      </ScrollView>
    );
  }
  function renderSearch() {
    const query = searchText.trim().toLowerCase();

    const matchedSeries = !query
      ? seriesList
      : seriesList.filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.subtitle.toLowerCase().includes(query)
        );

    const matchedNews = !query
      ? []
      : news.filter(
          (item) =>
            (item.title || '').toLowerCase().includes(query) ||
            (item.content || '').toLowerCase().includes(query)
        );

    return (
      <ScrollView style={styles.container}>
        {renderHeader()}

        <Text style={styles.pageTitle}>البحث</Text>

        <TextInput
          style={styles.input}
          placeholder="ابحث عن مسلسل أو خبر..."
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
        />

        <Text style={styles.sectionTitle}>المسلسلات</Text>
        {matchedSeries.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد مسلسلات مطابقة</Text>
        ) : (
          matchedSeries.map((item) => (
            <TouchableOpacity
              style={styles.searchResultCard}
              key={item.id}
              onPress={() => openSeriesDetails(item)}
            >
              <Image
                source={getImageSource(item)}
                style={styles.searchThumb}
              />
              <View style={styles.searchTextCol}>
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        {query ? (
          <>
            <Text style={styles.sectionTitle}>الأخبار</Text>
            {matchedNews.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد أخبار مطابقة</Text>
            ) : (
              matchedNews.map((item) => (
                <View style={styles.newsCard} key={item.id}>
                  <Text style={styles.newsTitle}>{item.title}</Text>
                  <Text style={styles.newsContent}>{item.content}</Text>
                </View>
              ))
            )}
          </>
        ) : null}
      </ScrollView>
    );
  }

  function renderLogin() {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.logoCenter}>
          VOX<Text style={styles.logoRed}>LINO</Text>
        </Text>

        <Text style={styles.pageTitle}>دخول المشرف</Text>

        <TextInput
          style={styles.input}
          placeholder="البريد الإلكتروني"
          placeholderTextColor="#777"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="كلمة المرور"
          placeholderTextColor="#777"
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
          <Text style={styles.moreText}>العودة للرئيسية</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderAdmin() {
    if (!isAdmin) return renderLogin();

    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>
            VOX<Text style={styles.logoRed}>LINO</Text>
          </Text>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={16} color="#FF5367" />
            <Text style={styles.deleteText}>تسجيل الخروج</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.pageTitle}>لوحة المشرف</Text>

        <View style={styles.adminTabs}>
          <TouchableOpacity
            style={[
              styles.adminTab,
              adminTab === 'news' && styles.adminTabActive,
            ]}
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
            style={[
              styles.adminTab,
              adminTab === 'ads' && styles.adminTabActive,
            ]}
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
                <Ionicons name="cloud-upload-outline" size={18} color="#D9AE55" />
                <Text style={styles.uploadButtonText}>
                  {uploadingVideo
                    ? 'جارٍ رفع الفيديو إلى Supabase...'
                    : 'اختيار فيديو من الهاتف ورفعه'}
                </Text>
              </TouchableOpacity>

              <TextInput
                style={[styles.inputNoMargin, styles.textArea]}
                placeholder={
                  'روابط السيرفرات أو الفيديو (يمكن وضع أكثر من رابط في أسطر منفصلة أو مفصولة بفاصلة)'
                }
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
                    الحلقة {ep.episodeNumber}: {ep.title}
                  </Text>
                  <Text style={styles.cardSubtitle}>
                    {ep.duration} • {count} {count === 1 ? 'سيرفر' : 'سيرفرات'}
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
                <Ionicons name="cloud-upload-outline" size={18} color="#D9AE55" />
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
                              style={styles.webview || { flex: 1, width: '100%', height: 260, backgroundColor: '#000000' }}
                                />
                                ) : (

              
                                             

              
                                                       

              
                                                       
                                                            <WebView
                                                                key={currentUrl}
                                                                    source={{ uri: currentUrl }}
                                                                        javaScriptEnabled={true}
                                                                            domStorageEnabled={true}
                                                                                allowsInlineMediaPlayback={true}
                                                                                    mediaPlaybackRequiresUserAction={false}
                                                                                        style={styles.webview || { flex: 1, backgroundColor: '#000000' }}
                                                                                          />
                                                                                          )
                                                                                          
              )
            
             : (
              <View style={styles.mobilePlayerBox}>
                <Ionicons name="film-outline" size={48} color="#D9AE55" />
                <Text style={styles.newsTitle}>{playerTitle}</Text>
                <TouchableOpacity
                  style={styles.primaryButtonNoMargin}
                  onPress={() => Linking.openURL(currentUrl)}
                >
                  <Text style={styles.primaryButtonText}>تشغيل الرابط</Text>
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
    borderColor: '#2B2B2B',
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
                                    