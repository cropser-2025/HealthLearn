import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import * as Notifications from 'expo-notifications'; // ADDED: For daily notifications

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Keep splash screen visible while we load resources
SplashScreen.preventAutoHideAsync();

// UPDATED: Added 5 new health tips and marked them with new: true
const healthTips = [
  { 
    id: '1', 
    text: "Drink at least 8 glasses of water daily.", 
    category: "hydration", 
    views: 0, 
    favorites: [],
    completed: false, // NEW: Completion tracking
    author: "Health Institute",
    difficulty: "Easy",
    timeRequired: "Ongoing",
    icon: "💧"
  },
  { 
    id: '2', 
    text: "Get 7-8 hours of quality sleep each night.", 
    category: "sleep", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Sleep Foundation",
    difficulty: "Medium",
    timeRequired: "Daily",
    icon: "😴"
  },
  { 
    id: '3', 
    text: "Exercise for at least 30 minutes a day.", 
    category: "exercise", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "WHO",
    difficulty: "Medium",
    timeRequired: "30 mins",
    icon: "🏃"
  },
  { 
    id: '4', 
    text: "Eat a balanced diet with fruits and vegetables.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Nutritionist",
    difficulty: "Easy",
    timeRequired: "Daily",
    icon: "🥗"
  },
  { 
    id: '5', 
    text: "Take short breaks to rest your eyes when using screens.", 
    category: "eye-care", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Eye Care Specialist",
    difficulty: "Easy",
    timeRequired: "5 mins/hour",
    icon: "👁️"
  },
  { 
    id: '6', 
    text: "Wash your hands regularly to prevent infections.", 
    category: "hygiene", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "CDC",
    difficulty: "Easy",
    timeRequired: "20 secs",
    icon: "🧼"
  },
  { 
    id: '7', 
    text: "Practice meditation or deep breathing to reduce stress.", 
    category: "mental-health", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Mindfulness Coach",
    difficulty: "Medium",
    timeRequired: "10 mins",
    icon: "🧘"
  },
  { 
    id: '8', 
    text: "Avoid processed sugars and drink more water.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Nutritionist",
    difficulty: "Medium",
    timeRequired: "Ongoing",
    icon: "🚫🍬"
  },
  { 
    id: '9', 
    text: "Schedule regular health check-ups.", 
    category: "prevention", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Medical Association",
    difficulty: "Easy",
    timeRequired: "Annual",
    icon: "🏥"
  },
  { 
    id: '10', 
    text: "Maintain good posture while sitting and working.", 
    category: "posture", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Physiotherapist",
    difficulty: "Easy",
    timeRequired: "Continuous",
    icon: "💺"
  },
  { 
    id: '11', 
    text: "Walk 10,000 steps daily for heart health.", 
    category: "exercise", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Cardiologist",
    difficulty: "Medium",
    timeRequired: "60 mins",
    icon: "🚶"
  },
  { 
    id: '12', 
    text: "Include omega-3 rich foods like fish in your diet.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Nutritionist",
    difficulty: "Easy",
    timeRequired: "Weekly",
    icon: "🐟"
  },
  { 
    id: '13', 
    text: "Practice good dental hygiene - brush twice daily.", 
    category: "hygiene", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Dentist",
    difficulty: "Easy",
    timeRequired: "4 mins/day",
    icon: "🦷"
  },
  { 
    id: '14', 
    text: "Limit alcohol consumption for better liver health.", 
    category: "liver-health", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Hepatologist",
    difficulty: "Medium",
    timeRequired: "Ongoing",
    icon: "🍷"
  },
  { 
    id: '15', 
    text: "Get sunlight exposure for vitamin D synthesis.", 
    category: "vitamins", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Dermatologist",
    difficulty: "Easy",
    timeRequired: "15 mins/day",
    icon: "☀️"
  },
  { 
    id: '16', 
    text: "Laugh more - it reduces stress and boosts immunity.", 
    category: "mental-health", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Psychologist",
    difficulty: "Easy",
    timeRequired: "5 mins/day",
    icon: "😂"
  },
  { 
    id: '17', 
    text: "Read food labels to make healthier choices.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Nutritionist",
    difficulty: "Easy",
    timeRequired: "2 mins/shopping",
    icon: "🏷️"
  },
  { 
    id: '18', 
    text: "Stay socially connected for mental wellbeing.", 
    category: "mental-health", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Psychologist",
    difficulty: "Easy",
    timeRequired: "30 mins/day",
    icon: "👥"
  },
  { 
    id: '19', 
    text: "Practice portion control during meals.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Dietitian",
    difficulty: "Medium",
    timeRequired: "Per meal",
    icon: "🍽️"
  },
  { 
    id: '20', 
    text: "Take the stairs instead of the elevator when possible.", 
    category: "exercise", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Fitness Coach",
    difficulty: "Easy",
    timeRequired: "2 mins",
    icon: "🪜"
  },
  // NEW: Added 5 new health tips
  { 
    id: '21', 
    text: "Try intermittent fasting for metabolic health.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Metabolic Researcher",
    difficulty: "Hard",
    timeRequired: "Daily",
    icon: "⏰",
    new: true // Mark as new
  },
  { 
    id: '22', 
    text: "Practice gratitude journaling for mental wellbeing.", 
    category: "mental-health", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Positive Psychology Expert",
    difficulty: "Easy",
    timeRequired: "5 mins/day",
    icon: "📓",
    new: true // Mark as new
  },
  { 
    id: '23', 
    text: "Use standing desk to reduce sedentary time.", 
    category: "posture", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Ergonomics Specialist",
    difficulty: "Easy",
    timeRequired: "2 hours/day",
    icon: "🪑",
    new: true // Mark as new
  },
  { 
    id: '24', 
    text: "Do breathing exercises for better lung capacity.", 
    category: "exercise", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Pulmonologist",
    difficulty: "Easy",
    timeRequired: "10 mins/day",
    icon: "🌬️",
    new: true // Mark as new
  },
  { 
    id: '25', 
    text: "Eat fermented foods for gut health.", 
    category: "nutrition", 
    views: 0, 
    favorites: [],
    completed: false,
    author: "Gut Health Specialist",
    difficulty: "Medium",
    timeRequired: "Daily",
    icon: "🥫",
    new: true // Mark as new
  },
];

const categories = [
  { id: "all", name: "All", icon: "📋", color: "#4CAF50" },
  { id: "exercise", name: "Exercise", icon: "🏃", color: "#2196F3" },
  { id: "nutrition", name: "Nutrition", icon: "🥗", color: "#FF9800" },
  { id: "mental-health", name: "Mental Health", icon: "🧠", color: "#9C27B0" },
  { id: "hygiene", name: "Hygiene", icon: "🧼", color: "#00BCD4" },
  { id: "sleep", name: "Sleep", icon: "😴", color: "#3F51B5" },
  { id: "hydration", name: "Hydration", icon: "💧", color: "#03A9F4" },
  { id: "prevention", name: "Prevention", icon: "🛡️", color: "#FF5722" },
  { id: "eye-care", name: "Eye Care", icon: "👁️", color: "#673AB7" },
  { id: "posture", name: "Posture", icon: "💺", color: "#795548" },
  { id: "liver-health", name: "Liver Health", icon: "🍷", color: "#F44336" },
  { id: "vitamins", name: "Vitamins", icon: "💊", color: "#FFC107" }
];

// NEW: Achievements system
const achievements = [
  { id: 'first_tip', name: 'First Step', description: 'Viewed your first tip', icon: '👣', unlocked: false },
  { id: 'five_favorites', name: 'Health Enthusiast', description: 'Added 5 tips to favorites', icon: '❤️', unlocked: false },
  { id: 'streak_3', name: 'Consistent Learner', description: '3-day usage streak', icon: '🔥', unlocked: false },
  { id: 'complete_10', name: 'Dedicated Student', description: 'Completed 10 tips', icon: '🏆', unlocked: false },
  { id: 'all_categories', name: 'Well-Rounded', description: 'Viewed tips from all categories', icon: '🌐', unlocked: false },
];

export default function Layout() {
  const { width, height } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const isLandscape = width > height;
  
  const [selectedTip, setSelectedTip] = useState(healthTips[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTips, setFilteredTips] = useState(healthTips);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [completedTips, setCompletedTips] = useState([]); // NEW: Completed tips state
  const [viewedTips, setViewedTips] = useState([]);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false); // NEW: Achievements modal
  const [notificationsEnabled, setNotificationsEnabled] = useState(false); // NEW: Notifications toggle
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [achievementsList, setAchievementsList] = useState(achievements); // NEW: Achievements state
  const [stats, setStats] = useState({
    totalViews: 0,
    mostViewed: null,
    favoriteCategory: null,
    streakDays: 0,
    completionRate: 0,
    completedTips: 0, // NEW: Added completed tips count
  });
  
  const flatListRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Initialize with actual AsyncStorage
  useEffect(() => {
    loadAppData();
    setupNotifications(); // NEW: Setup notifications on load
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
      SplashScreen.hideAsync();
    }
  }, [loading]);

  // NEW: Setup daily notifications
  const setupNotifications = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        await Notifications.cancelAllScheduledNotificationsAsync();
        
        // Schedule daily notification at 9 AM
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "🌱 Daily Health Tip",
            body: "Your daily health tip is ready! Tap to learn something new.",
            data: { screen: 'home' },
          },
          trigger: {
            hour: 9,
            minute: 0,
            repeats: true,
          },
        });
        
        setNotificationsEnabled(true);
      }
    } catch (error) {
      console.log('Notification setup error:', error);
    }
  };

  // NEW: Toggle notifications
  const toggleNotifications = async () => {
    if (notificationsEnabled) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      setNotificationsEnabled(false);
      Alert.alert('Notifications Disabled', 'Daily tips notifications have been turned off.');
    } else {
      await setupNotifications();
      Alert.alert('Notifications Enabled', 'You will receive daily health tips at 9 AM!');
    }
  };

  const loadAppData = async () => {
    try {
      setLoading(true);
      
      // Load saved data from AsyncStorage
      const savedFavorites = await AsyncStorage.getItem('@healthlearn_favorites');
      const savedViews = await AsyncStorage.getItem('@healthlearn_views');
      const savedStreak = await AsyncStorage.getItem('@healthlearn_streak');
      const lastOpened = await AsyncStorage.getItem('@healthlearn_last_opened');
      const savedCompleted = await AsyncStorage.getItem('@healthlearn_completed'); // NEW: Load completed tips
      const savedAchievements = await AsyncStorage.getItem('@healthlearn_achievements'); // NEW: Load achievements
      
      // Parse saved data
      const parsedFavorites = savedFavorites ? JSON.parse(savedFavorites) : [];
      const parsedViews = savedViews ? JSON.parse(savedViews) : {};
      const parsedCompleted = savedCompleted ? JSON.parse(savedCompleted) : []; // NEW: Parse completed
      const parsedAchievements = savedAchievements ? JSON.parse(savedAchievements) : achievements; // NEW: Parse achievements
      
      // Update states
      setFavorites(parsedFavorites);
      setCompletedTips(parsedCompleted); // NEW: Set completed tips
      setAchievementsList(parsedAchievements); // NEW: Set achievements
      
      // Update views in tips
      const updatedTips = healthTips.map(tip => ({
        ...tip,
        views: parsedViews[tip.id] || 0,
        completed: parsedCompleted.includes(tip.id) // NEW: Mark as completed if in list
      }));
      
      setFilteredTips(updatedTips);
      
      // Calculate and update streak
      const today = new Date().toDateString();
      let streak = savedStreak ? parseInt(savedStreak) : 0;
      
      if (lastOpened) {
        const lastDate = new Date(lastOpened);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate.toDateString() === yesterday.toDateString()) {
          streak += 1;
        } else if (lastDate.toDateString() !== today) {
          streak = 1;
        }
      } else {
        streak = 1;
      }
      
      // Save today's date
      await AsyncStorage.setItem('@healthlearn_last_opened', new Date().toISOString());
      await AsyncStorage.setItem('@healthlearn_streak', streak.toString());
      
      // NEW: Check and update achievements
      await checkAchievements(parsedFavorites, parsedCompleted, streak, parsedViews);
      
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading app data:', error);
      setLoading(false);
    }
  };

  // NEW: Check and unlock achievements
  const checkAchievements = async (favorites, completed, streak, views) => {
    let updatedAchievements = [...achievementsList];
    let newAchievementUnlocked = false;
    
    // Check for first tip achievement
    if (Object.keys(views || {}).length > 0 && !updatedAchievements[0].unlocked) {
      updatedAchievements[0].unlocked = true;
      newAchievementUnlocked = true;
    }
    
    // Check for 5 favorites achievement
    if (favorites.length >= 5 && !updatedAchievements[1].unlocked) {
      updatedAchievements[1].unlocked = true;
      newAchievementUnlocked = true;
    }
    
    // Check for 3-day streak achievement
    if (streak >= 3 && !updatedAchievements[2].unlocked) {
      updatedAchievements[2].unlocked = true;
      newAchievementUnlocked = true;
    }
    
    // Check for 10 completed tips achievement
    if (completed.length >= 10 && !updatedAchievements[3].unlocked) {
      updatedAchievements[3].unlocked = true;
      newAchievementUnlocked = true;
    }
    
    // Check for all categories achievement
    const viewedCategories = new Set();
    Object.keys(views || {}).forEach(tipId => {
      const tip = healthTips.find(t => t.id === tipId);
      if (tip) viewedCategories.add(tip.category);
    });
    if (viewedCategories.size >= categories.length - 1 && !updatedAchievements[4].unlocked) {
      updatedAchievements[4].unlocked = true;
      newAchievementUnlocked = true;
    }
    
    if (newAchievementUnlocked) {
      Alert.alert('🎉 Achievement Unlocked!', 'Check your achievements to see what you earned!');
    }
    
    setAchievementsList(updatedAchievements);
    await AsyncStorage.setItem('@healthlearn_achievements', JSON.stringify(updatedAchievements));
  };

  const saveFavorites = async (newFavorites) => {
    try {
      await AsyncStorage.setItem('@healthlearn_favorites', JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  };

  // NEW: Save completed tips
  const saveCompletedTips = async (newCompleted) => {
    try {
      await AsyncStorage.setItem('@healthlearn_completed', JSON.stringify(newCompleted));
    } catch (error) {
      console.error('Error saving completed tips:', error);
    }
  };

  const saveViews = async (tipId, views) => {
    try {
      const savedViews = await AsyncStorage.getItem('@healthlearn_views');
      const parsedViews = savedViews ? JSON.parse(savedViews) : {};
      parsedViews[tipId] = views;
      await AsyncStorage.setItem('@healthlearn_views', JSON.stringify(parsedViews));
    } catch (error) {
      console.error('Error saving views:', error);
    }
  };

  const getRandomTip = () => {
    const randomIndex = Math.floor(Math.random() * healthTips.length);
    const tip = healthTips[randomIndex];
    setSelectedTip(tip);
    trackView(tip);
    scrollToTip(tip.id);
  };

  const trackView = (tip) => {
    const updatedTips = filteredTips.map(t => {
      if (t.id === tip.id) {
        const newViews = t.views + 1;
        saveViews(t.id, newViews);
        return { ...t, views: newViews };
      }
      return t;
    });
    
    setFilteredTips(updatedTips);
    
    if (!viewedTips.some(t => t.id === tip.id)) {
      setViewedTips(prev => [...prev, { ...tip, viewedAt: new Date().toISOString() }]);
    }
    
    // NEW: Check achievements after viewing
    setTimeout(() => {
      checkAchievements(favorites, completedTips, stats.streakDays, {...stats.views, [tip.id]: (stats.views?.[tip.id] || 0) + 1});
    }, 500);
  };

  // NEW: Mark tip as completed
  const toggleCompleted = async (tipId) => {
    let newCompleted;
    
    if (completedTips.includes(tipId)) {
      newCompleted = completedTips.filter(id => id !== tipId);
      Alert.alert('Marked as Not Completed', 'You can complete this tip again later!');
    } else {
      newCompleted = [...completedTips, tipId];
      Alert.alert('✅ Tip Completed!', 'Great job! This tip has been marked as completed.');
    }
    
    setCompletedTips(newCompleted);
    await saveCompletedTips(newCompleted);
    
    // Update the tip in filteredTips
    const updatedTips = filteredTips.map(tip => {
      if (tip.id === tipId) {
        return { ...tip, completed: newCompleted.includes(tipId) };
      }
      return tip;
    });
    
    setFilteredTips(updatedTips);
    
    // Check achievements
    setTimeout(() => {
      checkAchievements(favorites, newCompleted, stats.streakDays, stats.views);
    }, 500);
  };

  const toggleFavorite = async (tipId) => {
    let newFavorites;
    
    if (favorites.includes(tipId)) {
      newFavorites = favorites.filter(id => id !== tipId);
      Alert.alert('Removed', 'Tip removed from favorites');
    } else {
      newFavorites = [...favorites, tipId];
      Alert.alert('Added to Favorites', 'Tip has been added to your favorites!');
    }
    
    setFavorites(newFavorites);
    await saveFavorites(newFavorites);
    
    // Check achievements
    setTimeout(() => {
      checkAchievements(newFavorites, completedTips, stats.streakDays, stats.views);
    }, 500);
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    const filtered = healthTips.filter(tip => 
      tip.text.toLowerCase().includes(text.toLowerCase()) &&
      (selectedCategory === 'all' || tip.category === selectedCategory)
    );
    setFilteredTips(filtered);
  };

  const handleCategoryFilter = (categoryId) => {
    setSelectedCategory(categoryId);
    const filtered = healthTips.filter(tip => 
      (categoryId === 'all' || tip.category === categoryId) &&
      tip.text.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredTips(filtered);
  };

  const scrollToTip = (tipId) => {
    const index = filteredTips.findIndex(tip => tip.id === tipId);
    if (index >= 0 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  const calculateStats = () => {
    const totalViews = filteredTips.reduce((sum, tip) => sum + tip.views, 0);
    const mostViewed = filteredTips.reduce((max, tip) => 
      tip.views > max.views ? tip : max, filteredTips[0]
    );
    
    // Calculate favorite category
    const categoryCounts = {};
    favorites.forEach(favId => {
      const tip = healthTips.find(t => t.id === favId);
      if (tip) {
        categoryCounts[tip.category] = (categoryCounts[tip.category] || 0) + 1;
      }
    });
    
    const favoriteCategory = Object.keys(categoryCounts).length > 0 
      ? Object.keys(categoryCounts).reduce((a, b) => 
          categoryCounts[a] > categoryCounts[b] ? a : b
        )
      : null;

    // Get streak from storage
    AsyncStorage.getItem('@healthlearn_streak').then(streak => {
      const completionRate = Math.min(100, Math.round((viewedTips.length / healthTips.length) * 100));
      
      setStats({ 
        totalViews, 
        mostViewed, 
        favoriteCategory,
        streakDays: streak ? parseInt(streak) : 0,
        completionRate,
        completedTips: completedTips.length // NEW: Add completed tips count
      });
      setShowStatsModal(true);
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppData();
    setRefreshing(false);
  };

  const getCategoryByName = (categoryName) => {
    return categories.find(cat => cat.id === categoryName) || categories[0];
  };

  // NEW: Share tip function
  const shareTip = (tip) => {
    const shareMessage = `Health Tip: ${tip.text}\n\nFrom Health Learn App - Your daily health companion!`;
    Alert.alert(
      'Share This Tip',
      shareMessage,
      [
        { text: 'Copy', onPress: () => {
          // In a real app, you would use Clipboard API here
          Alert.alert('Copied!', 'Tip copied to clipboard');
        }},
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  // UPDATED: Responsive category chips with new category
  const renderCategoryChips = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={[
        styles.categoryContainer,
        isLargeScreen && { marginBottom: 25 }
      ]}
    >
      {categories.map(category => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.categoryChip,
            { backgroundColor: category.color + '20' },
            selectedCategory === category.id && { 
              backgroundColor: category.color,
              transform: [{ scale: isLargeScreen ? 1.1 : 1.05 }]
            }
          ]}
          onPress={() => handleCategoryFilter(category.id)}
        >
          <Text style={styles.categoryIcon}>{category.icon}</Text>
          <Text style={[
            styles.categoryText,
            selectedCategory === category.id && styles.selectedCategoryText,
            isLargeScreen && { fontSize: 15 }
          ]}>
            {category.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  // UPDATED: Responsive tip item renderer with new features
  const renderTipItem = ({ item, index }) => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{
          translateY: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [50 * (index + 1), 0]
          })
        }]
      }}
    >
      <TouchableOpacity 
        style={[
          styles.listItem,
          favorites.includes(item.id) && styles.favoriteItem,
          completedTips.includes(item.id) && styles.completedItem, // NEW: Completed style
          selectedTip.id === item.id && styles.selectedItem,
          isLargeScreen && { 
            padding: 20,
            marginBottom: 15,
            borderRadius: 16
          }
        ]}
        onPress={() => {
          setSelectedTip(item);
          trackView(item);
        }}
        onLongPress={() => toggleFavorite(item.id)}
      >
        <View style={styles.listItemHeader}>
          <View style={styles.tipIconContainer}>
            <Text style={[styles.tipIcon, isLargeScreen && { fontSize: 28 }]}>{item.icon}</Text>
            {/* NEW: "New" badge for recently added tips */}
            {item.new && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>NEW</Text>
              </View>
            )}
          </View>
          <View style={[styles.tipContent, isLargeScreen && { flex: 1 }]}>
            <Text style={[
              styles.listItemText,
              isLargeScreen && { fontSize: 17, lineHeight: 26 }
            ]}>{item.text}</Text>
            <View style={styles.tipMeta}>
              <Text style={[styles.tipAuthor, isLargeScreen && { fontSize: 13 }]}>By {item.author}</Text>
              <View style={styles.tipBadges}>
                <View style={[styles.badge, { backgroundColor: getCategoryByName(item.category).color + '20' }]}>
                  <Text style={[styles.badgeText, { color: getCategoryByName(item.category).color }]}>
                    {item.difficulty}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.timeRequired}</Text>
                </View>
                {/* NEW: Completed badge */}
                {completedTips.includes(item.id) && (
                  <View style={[styles.badge, { backgroundColor: '#4CAF50' }]}>
                    <Text style={[styles.badgeText, { color: 'white' }]}>✅ Done</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.favoriteButtonSmall}
            onPress={() => toggleFavorite(item.id)}
          >
            <Text style={[styles.favoriteIcon, isLargeScreen && { fontSize: 24 }]}>
              {favorites.includes(item.id) ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.listItemFooter}>
          <Text style={[styles.categoryTag, isLargeScreen && { fontSize: 13, paddingHorizontal: 10 }]}>
            #{item.category}
          </Text>
          <View style={styles.statsContainer}>
            <Text style={[styles.viewsText, isLargeScreen && { fontSize: 13 }]}>👁️ {item.views}</Text>
            {favorites.includes(item.id) && (
              <Text style={[styles.favoriteIndicator, isLargeScreen && { fontSize: 13 }]}>❤️</Text>
            )}
          </View>
        </View>
        {/* NEW: Action buttons for each tip */}
        <View style={styles.tipActions}>
          <TouchableOpacity 
            style={[styles.smallActionButton, completedTips.includes(item.id) && styles.completedActionButton]}
            onPress={() => toggleCompleted(item.id)}
          >
            <Text style={styles.smallActionButtonText}>
              {completedTips.includes(item.id) ? '✅ Completed' : 'Mark as Done'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.smallActionButton, styles.shareActionButton]}
            onPress={() => shareTip(item)}
          >
            <Text style={styles.smallActionButtonText}>📤 Share</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  // UPDATED: Responsive empty list renderer
  const renderEmptyList = () => (
    <View style={[
      styles.emptyContainer,
      isLargeScreen && { padding: 60 }
    ]}>
      <Text style={[
        styles.emptyIcon,
        isLargeScreen && { fontSize: 64 }
      ]}>🔍</Text>
      <Text style={[
        styles.emptyTitle,
        isLargeScreen && { fontSize: 22 }
      ]}>No tips found</Text>
      <Text style={[
        styles.emptyText,
        isLargeScreen && { fontSize: 16, lineHeight: 24 }
      ]}>
        Try adjusting your search or select a different category
      </Text>
    </View>
  );

  // NEW: Achievements modal
  const renderAchievementsModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showAchievementsModal}
      onRequestClose={() => setShowAchievementsModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={[
          styles.modalContent,
          isLargeScreen && { 
            width: '70%', 
            maxWidth: 600,
            maxHeight: '80%',
            borderRadius: 28
          }
        ]}>
          <View style={styles.modalHeader}>
            <Text style={[
              styles.modalTitle,
              isLargeScreen && { fontSize: 28 }
            ]}>🏆 Your Achievements</Text>
            <TouchableOpacity onPress={() => setShowAchievementsModal(false)}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.achievementsScroll} showsVerticalScrollIndicator={false}>
            {achievementsList.map((achievement, index) => (
              <View 
                key={achievement.id} 
                style={[
                  styles.achievementItem,
                  isLargeScreen && { padding: 20, marginBottom: 15 }
                ]}
              >
                <View style={styles.achievementIconContainer}>
                  <Text style={[
                    styles.achievementIcon,
                    isLargeScreen && { fontSize: 28 }
                  ]}>{achievement.icon}</Text>
                  {!achievement.unlocked && <View style={styles.lockedOverlay} />}
                </View>
                <View style={styles.achievementContent}>
                  <Text style={[
                    styles.achievementName,
                    isLargeScreen && { fontSize: 18 }
                  ]}>{achievement.name}</Text>
                  <Text style={[
                    styles.achievementDescription,
                    isLargeScreen && { fontSize: 14 }
                  ]}>{achievement.description}</Text>
                </View>
                <Text style={[
                  styles.achievementStatus,
                  isLargeScreen && { fontSize: 24 }
                ]}>
                  {achievement.unlocked ? '✅' : '🔒'}
                </Text>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.closeButton,
              isLargeScreen && { padding: 20 }
            ]}
            onPress={() => setShowAchievementsModal(false)}
          >
            <Text style={[
              styles.closeButtonText,
              isLargeScreen && { fontSize: 18 }
            ]}>Back to Tips</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // UPDATED: Render tips list
  const renderTipsList = () => {
    if (filteredTips.length === 0) {
      return renderEmptyList();
    }

    if (isLargeScreen && !isLandscape) {
      return (
        <FlatList
          data={filteredTips}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={renderTipItem}
          columnWrapperStyle={styles.columnWrapper}
          style={styles.list}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      );
    }

    return (
      <FlatList
        ref={flatListRef}
        data={filteredTips}
        keyExtractor={(item) => item.id}
        renderItem={renderTipItem}
        style={styles.list}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading your health journey...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView 
        style={[
          styles.scrollContainer,
          isLargeScreen && { paddingHorizontal: 30 }
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#4CAF50"]}
            tintColor="#4CAF50"
          />
        }
        contentContainerStyle={isLargeScreen && { maxWidth: 1200, alignSelf: 'center', width: '100%' }}
      >
        {/* UPDATED: Header with achievements button */}
        <View style={[
          styles.headerContainer,
          isLargeScreen && { 
            flexDirection: 'row', 
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 25
          }
        ]}>
          <View style={isLargeScreen && { flex: 1 }}>
            <Text style={[
              styles.header,
              isLargeScreen && { fontSize: 36, marginBottom: 5 }
            ]}>Health Learn</Text>
            <Text style={[
              styles.subHeader,
              isLargeScreen && { fontSize: 16 }
            ]}>Daily Health Tips & Education</Text>
            {/* NEW: Version indicator */}
            {/* <Text style={styles.versionText}>Version 1.1.0 • 5 New Tips Added!</Text> */}
          </View>
          
          {isLargeScreen && (
            <View style={styles.largeScreenStats}>
              <TouchableOpacity 
                style={styles.streakBadge}
                onPress={calculateStats}
              >
                <Text style={styles.streakIcon}>🔥</Text>
                <Text style={styles.streakText}>{stats.streakDays}d</Text>
              </TouchableOpacity>
              
              {/* NEW: Achievements button */}
              <TouchableOpacity 
                style={[styles.streakBadge, { backgroundColor: '#FFF0F7' }]}
                onPress={() => setShowAchievementsModal(true)}
              >
                <Text style={[styles.streakIcon, { color: '#DB2777' }]}>🏆</Text>
                <Text style={[styles.streakText, { color: '#DB2777' }]}>
                  {achievementsList.filter(a => a.unlocked).length}/{achievementsList.length}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.streakBadge, { backgroundColor: '#EBF8FF' }]}
                onPress={() => setShowPrivacyModal(true)}
              >
                <Text style={[styles.streakText, { color: '#3182CE' }]}>ℹ️</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* NEW: Feature announcement banner */}
        <View style={styles.announcementBanner}>
          <Text style={styles.announcementText}>
            🎉 NEW: Mark tips as completed, earn achievements, and get daily notifications!
          </Text>
        </View>

        {/* UPDATED: Search Bar with notification toggle */}
        <View style={[
          styles.searchContainer,
          isLargeScreen && { marginBottom: 25 }
        ]}>
          <TextInput
            style={[
              styles.searchInput,
              isLargeScreen && { 
                padding: 18, 
                fontSize: 17,
                borderRadius: 14
              }
            ]}
            placeholder="Search health tips..."
            placeholderTextColor="#90A4AE"
            value={searchQuery}
            onChangeText={handleSearch}
          />
          <TouchableOpacity 
            style={[
              styles.searchButton,
              isLargeScreen && { 
                padding: 18,
                borderRadius: 14
              }
            ]}
          >
            <Text style={[
              styles.searchButtonText,
              isLargeScreen && { fontSize: 22 }
            ]}>🔍</Text>
          </TouchableOpacity>
          {/* NEW: Notification toggle button */}
          <TouchableOpacity 
            style={[
              styles.notificationButton,
              notificationsEnabled && styles.notificationButtonActive,
              isLargeScreen && { marginLeft: 10, padding: 18 }
            ]}
            onPress={toggleNotifications}
          >
            <Text style={[
              styles.notificationButtonText,
              isLargeScreen && { fontSize: 22 }
            ]}>
              {notificationsEnabled ? '🔔' : '🔕'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Filter */}
        {renderCategoryChips()}

        {/* UPDATED: Tip of the Day Card with completion option */}
        <Animated.View style={[
          styles.card, 
          { opacity: fadeAnim },
          isLargeScreen && { 
            padding: 28,
            borderRadius: 24,
            marginBottom: 25
          }
        ]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardBadgeContainer}>
              <Text style={[
                styles.cardBadge,
                isLargeScreen && { fontSize: 13 }
              ]}>🌟 TIP OF THE DAY</Text>
              {/* NEW: New badge for recently added tips */}
              {selectedTip.new && (
                <View style={styles.newCardBadge}>
                  <Text style={styles.newCardBadgeText}>NEW</Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={calculateStats}>
              <Text style={[
                styles.statsIcon,
                isLargeScreen && { fontSize: 22 }
              ]}>📊</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.tipHeader}>
            <Text style={[
              styles.tipIconLarge,
              isLargeScreen && { fontSize: 40 }
            ]}>{selectedTip.icon}</Text>
            <View>
              <Text style={[
                styles.tipCategoryLarge,
                isLargeScreen && { fontSize: 20 }
              ]}>
                {getCategoryByName(selectedTip.category).name}
              </Text>
              <Text style={[
                styles.tipDifficulty,
                isLargeScreen && { fontSize: 14 }
              ]}>{selectedTip.difficulty}</Text>
            </View>
          </View>
          
          <Text style={[
            styles.tipText,
            isLargeScreen && { 
              fontSize: 20, 
              lineHeight: 32,
              textAlign: 'left'
            }
          ]}>{selectedTip.text}</Text>
          
          <View style={[
            styles.tipMetaCard,
            isLargeScreen && { 
              padding: 20,
              borderRadius: 14
            }
          ]}>
            <View style={styles.metaItem}>
              <Text style={[
                styles.metaLabel,
                isLargeScreen && { fontSize: 13 }
              ]}>⏰ Time</Text>
              <Text style={[
                styles.metaValue,
                isLargeScreen && { fontSize: 15 }
              ]}>{selectedTip.timeRequired}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={[
                styles.metaLabel,
                isLargeScreen && { fontSize: 13 }
              ]}>👨‍⚕️ Author</Text>
              <Text style={[
                styles.metaValue,
                isLargeScreen && { fontSize: 15 }
              ]}>{selectedTip.author}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={[
                styles.metaLabel,
                isLargeScreen && { fontSize: 13 }
              ]}>👁️ Views</Text>
              <Text style={[
                styles.metaValue,
                isLargeScreen && { fontSize: 15 }
              ]}>{selectedTip.views}</Text>
            </View>
          </View>
          
          <View style={[
            styles.cardActions,
            isLargeScreen && { gap: 15 }
          ]}>
            <TouchableOpacity 
              style={[
                styles.actionButton,
                favorites.includes(selectedTip.id) && styles.actionButtonActive,
                isLargeScreen && { padding: 18 }
              ]}
              onPress={() => toggleFavorite(selectedTip.id)}
            >
              <Text style={[
                styles.actionButtonText,
                isLargeScreen && { fontSize: 17 }
              ]}>
                {favorites.includes(selectedTip.id) ? '★ Favorited' : '☆ Favorite'}
              </Text>
            </TouchableOpacity>
            
            {/* NEW: Complete button */}
            <TouchableOpacity 
              style={[
                styles.actionButton,
                completedTips.includes(selectedTip.id) ? styles.completedButton : styles.completeButton,
                isLargeScreen && { padding: 18 }
              ]}
              onPress={() => toggleCompleted(selectedTip.id)}
            >
              <Text style={[
                styles.actionButtonText,
                isLargeScreen && { fontSize: 17 }
              ]}>
                {completedTips.includes(selectedTip.id) ? '✅ Completed' : '✓ Mark as Done'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.actionButton, 
                styles.shareButton,
                isLargeScreen && { padding: 18 }
              ]}
              onPress={getRandomTip}
            >
              <Text style={[
                styles.actionButtonText,
                isLargeScreen && { fontSize: 17 }
              ]}>🎲 New Tip</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* UPDATED: Quick Stats Grid with achievements */}
        <View style={[
          styles.statsGrid,
          isLargeScreen && { marginBottom: 30 }
        ]}>
          {[
            { value: healthTips.length, label: 'Total Tips', color: '#4CAF50', icon: '📋' },
            { value: favorites.length, label: 'Favorites', color: '#FF9800', icon: '★' },
            { value: completedTips.length, label: 'Completed', color: '#2196F3', icon: '✅' },
            { value: `${stats.completionRate}%`, label: 'Progress', color: '#9C27B0', icon: '📈' },
            { value: achievementsList.filter(a => a.unlocked).length, label: 'Achievements', color: '#FF5722', icon: '🏆' }
          ].map((stat, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.statCard,
                isLargeScreen && { 
                  padding: 20,
                  borderRadius: 16
                }
              ]}
              onPress={stat.label === 'Achievements' ? () => setShowAchievementsModal(true) : null}
            >
              <Text style={[
                styles.statIcon,
                isLargeScreen && { fontSize: 24 }
              ]}>{stat.icon}</Text>
              <Text style={[
                styles.statNumber,
                isLargeScreen && { fontSize: 28 },
                { color: stat.color }
              ]}>{stat.value}</Text>
              <Text style={[
                styles.statLabel,
                isLargeScreen && { fontSize: 13 }
              ]}>{stat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tips List Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[
            styles.sectionTitle,
            isLargeScreen && { 
              fontSize: 24,
              marginBottom: 0
            }
          ]}>
            {selectedCategory === 'all' ? 'All Health Tips' : getCategoryByName(selectedCategory).name}
            <Text style={styles.sectionCount}> ({filteredTips.length})</Text>
          </Text>
          {/* NEW: Filter for new tips */}
          <TouchableOpacity 
            style={styles.newFilterButton}
            onPress={() => {
              const newTips = filteredTips.filter(tip => tip.new);
              setFilteredTips(newTips.length > 0 ? newTips : healthTips);
            }}
          >
            <Text style={styles.newFilterButtonText}>🔍 Show New Tips</Text>
          </TouchableOpacity>
        </View>
        
        {renderTipsList()}
        
        {/* UPDATED: Footer with achievements button */}
        {!isLargeScreen && (
          <View style={styles.footerContainer}>
            <TouchableOpacity 
              style={styles.achievementsFooterButton}
              onPress={() => setShowAchievementsModal(true)}
            >
              <Text style={styles.achievementsFooterText}>🏆 View Achievements</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.privacyFooter}
              onPress={() => setShowPrivacyModal(true)}
            >
              <Text style={styles.privacyFooterText}>Privacy Policy & Terms</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Statistics Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showStatsModal}
        onRequestClose={() => setShowStatsModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[
            styles.modalContent,
            isLargeScreen && { 
              width: '70%', 
              maxWidth: 600,
              borderRadius: 28
            }
          ]}>
            <View style={styles.modalHeader}>
              <Text style={[
                styles.modalTitle,
                isLargeScreen && { fontSize: 28 }
              ]}>📈 Your Health Journey</Text>
              <TouchableOpacity onPress={() => setShowStatsModal(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.statsSection}>
              <Text style={[
                styles.sectionHeader,
                isLargeScreen && { fontSize: 18 }
              ]}>Activity Overview</Text>
              <View style={[
                styles.statsGridModal,
                isLargeScreen && { gap: 15 }
              ]}>
                <View style={[
                  styles.statItemModal,
                  isLargeScreen && { padding: 20, borderRadius: 16 }
                ]}>
                  <Text style={[
                    styles.statNumberModal,
                    isLargeScreen && { fontSize: 28 }
                  ]}>{stats.totalViews}</Text>
                  <Text style={[
                    styles.statLabelModal,
                    isLargeScreen && { fontSize: 13 }
                  ]}>Total Views</Text>
                </View>
                <View style={[
                  styles.statItemModal,
                  isLargeScreen && { padding: 20, borderRadius: 16 }
                ]}>
                  <Text style={[
                    styles.statNumberModal,
                    isLargeScreen && { fontSize: 28 }
                  ]}>{stats.streakDays}</Text>
                  <Text style={[
                    styles.statLabelModal,
                    isLargeScreen && { fontSize: 13 }
                  ]}>Day Streak</Text>
                </View>
                <View style={[
                  styles.statItemModal,
                  isLargeScreen && { padding: 20, borderRadius: 16 }
                ]}>
                  <Text style={[
                    styles.statNumberModal,
                    isLargeScreen && { fontSize: 28 }
                  ]}>{stats.completedTips}</Text>
                  <Text style={[
                    styles.statLabelModal,
                    isLargeScreen && { fontSize: 13 }
                  ]}>Completed</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.statsSection}>
              <Text style={[
                styles.sectionHeader,
                isLargeScreen && { fontSize: 18 }
              ]}>Most Viewed Tip</Text>
              {stats.mostViewed && (
                <View style={[
                  styles.mostViewedCard,
                  isLargeScreen && { padding: 20, borderRadius: 16 }
                ]}>
                  <Text style={[
                    styles.mostViewedText,
                    isLargeScreen && { fontSize: 16, lineHeight: 24 }
                  ]}>
                    "{stats.mostViewed.text}"
                  </Text>
                  <Text style={[
                    styles.mostViewedViews,
                    isLargeScreen && { fontSize: 14 }
                  ]}>
                    👁️ Viewed {stats.mostViewed.views} times
                  </Text>
                </View>
              )}
            </View>
            
            <View style={styles.statsSection}>
              <Text style={[
                styles.sectionHeader,
                isLargeScreen && { fontSize: 18 }
              ]}>Your Preferences</Text>
              <View style={[
                styles.preferenceItem,
                isLargeScreen && { marginBottom: 16 }
              ]}>
                <Text style={[
                  styles.preferenceLabel,
                  isLargeScreen && { fontSize: 16 }
                ]}>Favorite Category:</Text>
                <View style={[
                  styles.categoryBadge,
                  isLargeScreen && { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }
                ]}>
                  <Text style={[
                    styles.categoryBadgeText,
                    isLargeScreen && { fontSize: 14 }
                  ]}>
                    {stats.favoriteCategory ? getCategoryByName(stats.favoriteCategory).name : 'None yet'}
                  </Text>
                </View>
              </View>
              <View style={[
                styles.preferenceItem,
                isLargeScreen && { marginBottom: 16 }
              ]}>
                <Text style={[
                  styles.preferenceLabel,
                  isLargeScreen && { fontSize: 16 }
                ]}>Completion Rate:</Text>
                <View style={[
                  styles.progressBar,
                  isLargeScreen && { height: 10, marginHorizontal: 15 }
                ]}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${stats.completionRate}%` }
                    ]} 
                  />
                </View>
                <Text style={[
                  styles.progressText,
                  isLargeScreen && { fontSize: 14, minWidth: 50 }
                ]}>{stats.completionRate}%</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.closeButton,
                isLargeScreen && { padding: 20 }
              ]}
              onPress={() => setShowStatsModal(false)}
            >
              <Text style={[
                styles.closeButtonText,
                isLargeScreen && { fontSize: 18 }
              ]}>Continue Learning</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Privacy Policy Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showPrivacyModal}
        onRequestClose={() => setShowPrivacyModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[
            styles.modalContent,
            isLargeScreen && { 
              width: '70%', 
              maxWidth: 600,
              maxHeight: '80%',
              borderRadius: 28
            }
          ]}>
            <View style={styles.modalHeader}>
              <Text style={[
                styles.modalTitle,
                isLargeScreen && { fontSize: 28 }
              ]}>📄 Privacy & Terms</Text>
              <TouchableOpacity onPress={() => setShowPrivacyModal(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.privacyScroll} showsVerticalScrollIndicator={false}>
              <Text style={[
                styles.privacySectionTitle,
                isLargeScreen && { fontSize: 22 }
              ]}>Privacy Policy</Text>
              <Text style={[
                styles.privacyText,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>
                HealthLearn collects minimal usage data locally on your device to provide personalized health tips experience.
              </Text>
              
              <Text style={[
                styles.privacySubtitle,
                isLargeScreen && { fontSize: 18 }
              ]}>New in Version 1.1.0:</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• 5 new health tips added</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Achievements system to track progress</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Mark tips as completed</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Optional daily notifications</Text>
              
              <Text style={[
                styles.privacySubtitle,
                isLargeScreen && { fontSize: 18 }
              ]}>Data We Collect:</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Tips viewed count</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Favorite selections</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Completed tips</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• Achievement progress</Text>
              <Text style={[
                styles.privacyBullet,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>• All data stays on your device</Text>
              
              <Text style={[
                styles.privacySubtitle,
                isLargeScreen && { fontSize: 18 }
              ]}>Contact:</Text>
              <Text style={[
                styles.privacyText,
                isLargeScreen && { fontSize: 16, lineHeight: 26 }
              ]}>
                For privacy questions: privacy@geteroom.com
              </Text>
              
              <TouchableOpacity 
                style={[
                  styles.privacyLinkButton,
                  isLargeScreen && { padding: 18 }
                ]}
                onPress={() => Linking.openURL('https://your-privacy-policy-url.com')}
              >
                <Text style={[
                  styles.privacyLinkText,
                  isLargeScreen && { fontSize: 16 }
                ]}>View Full Privacy Policy Online</Text>
              </TouchableOpacity>
            </ScrollView>

            <TouchableOpacity
              style={[
                styles.closeButton,
                isLargeScreen && { padding: 20 }
              ]}
              onPress={() => setShowPrivacyModal(false)}
            >
              <Text style={[
                styles.closeButtonText,
                isLargeScreen && { fontSize: 18 }
              ]}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Achievements Modal */}
      {renderAchievementsModal()}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  scrollContainer: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '500',
  },
  headerContainer: {
    marginTop: 40,
    marginBottom: 20,
  },
  header: { 
    fontSize: 32, 
    fontWeight: '800', 
    color: '#1A365D',
    letterSpacing: -0.5,
  },
  subHeader: { 
    fontSize: 14, 
    color: '#718096', 
    marginTop: 4,
  },
  versionText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
    fontWeight: '600',
  },
  // NEW: Announcement banner
  announcementBanner: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  announcementText: {
    fontSize: 14,
    color: '#1565C0',
    fontWeight: '600',
  },
  largeScreenStats: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  streakIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  streakText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#C2410C',
  },
  searchContainer: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    color: '#2D3748',
  },
  searchButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  // NEW: Notification button
  notificationButton: {
    backgroundColor: '#E2E8F0',
    padding: 16,
    borderRadius: 12,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationButtonActive: {
    backgroundColor: '#4CAF50',
  },
  notificationButtonText: {
    fontSize: 20,
    color: '#2D3748',
  },
  notificationButtonActiveText: {
    color: '#FFFFFF',
  },
  categoryContainer: {
    width: '100%',
    marginBottom: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4CAF50',
    letterSpacing: 0.5,
  },
  // NEW: New badge styles
  newCardBadge: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  newCardBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statsIcon: {
    fontSize: 20,
    color: '#718096',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tipIconLarge: {
    fontSize: 32,
    marginRight: 12,
  },
  tipCategoryLarge: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A365D',
  },
  tipDifficulty: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  tipText: {
    fontSize: 18,
    color: '#2D3748',
    lineHeight: 28,
    marginBottom: 20,
    fontWeight: '500',
  },
  tipMetaCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F7FAFC',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#EDF2F7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonActive: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  // NEW: Complete button styles
  completeButton: {
    backgroundColor: '#E8F5E9',
  },
  completedButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
  completedButtonText: {
    color: '#FFFFFF',
  },
  shareButton: {
    backgroundColor: '#EBF8FF',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  statCard: {
    width: '19%',
    minWidth: 70,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A365D',
  },
  sectionCount: {
    color: '#718096',
    fontWeight: '400',
  },
  // NEW: New filter button
  newFilterButton: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  newFilterButtonText: {
    fontSize: 12,
    color: '#EF6C00',
    fontWeight: '600',
  },
  list: {
    width: '100%',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  favoriteItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  // NEW: Completed item style
  completedItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  selectedItem: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  listItemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tipIconContainer: {
    marginRight: 12,
    position: 'relative',
  },
  tipIcon: {
    fontSize: 24,
  },
  // NEW: New badge for tips
  newBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF5722',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  newBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tipContent: {
    flex: 1,
  },
  listItemText: {
    fontSize: 16,
    color: '#2D3748',
    lineHeight: 24,
    marginBottom: 8,
    fontWeight: '500',
  },
  tipMeta: {
    marginTop: 8,
  },
  tipAuthor: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 6,
  },
  tipBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4A5568',
  },
  favoriteButtonSmall: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
    color: '#FFD700',
  },
  listItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 12,
    marginBottom: 12,
  },
  categoryTag: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
    backgroundColor: '#F0FFF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewsText: {
    fontSize: 12,
    color: '#718096',
  },
  favoriteIndicator: {
    fontSize: 12,
  },
  // NEW: Tip actions
  tipActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  smallActionButton: {
    flex: 1,
    backgroundColor: '#F1F8E9',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  completedActionButton: {
    backgroundColor: '#4CAF50',
  },
  shareActionButton: {
    backgroundColor: '#E3F2FD',
  },
  smallActionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  completedActionButtonText: {
    color: '#FFFFFF',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 20,
  },
  // UPDATED: Footer container
  footerContainer: {
    marginTop: 30,
    marginBottom: 40,
    alignItems: 'center',
  },
  achievementsFooterButton: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  achievementsFooterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF6C00',
  },
  privacyFooter: {
    padding: 16,
    alignItems: 'center',
  },
  privacyFooterText: {
    fontSize: 14,
    color: '#718096',
    textDecorationLine: 'underline',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A365D',
  },
  closeIcon: {
    fontSize: 24,
    color: '#718096',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 16,
  },
  statsGridModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statItemModal: {
    flex: 1,
    backgroundColor: '#F7FAFC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumberModal: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 4,
  },
  statLabelModal: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  mostViewedCard: {
    backgroundColor: '#F0FFF4',
    padding: 16,
    borderRadius: 12,
  },
  mostViewedText: {
    fontSize: 14,
    color: '#2D3748',
    lineHeight: 20,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  mostViewedViews: {
    fontSize: 12,
    color: '#718096',
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  preferenceLabel: {
    fontSize: 14,
    color: '#4A5568',
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
    minWidth: 40,
  },
  closeButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // NEW: Achievements modal styles
  achievementsScroll: {
    maxHeight: 400,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 12,
  },
  achievementIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  achievementIcon: {
    fontSize: 24,
  },
  lockedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 6,
  },
  achievementContent: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A365D',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: '#718096',
  },
  achievementStatus: {
    fontSize: 20,
    marginLeft: 8,
  },
  privacyScroll: {
    maxHeight: 400,
  },
  privacySectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A365D',
    marginBottom: 16,
  },
  privacyText: {
    fontSize: 16,
    color: '#4A5568',
    lineHeight: 24,
    marginBottom: 16,
  },
  privacySubtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginTop: 16,
    marginBottom: 8,
  },
  privacyBullet: {
    fontSize: 16,
    color: '#4A5568',
    lineHeight: 24,
    marginBottom: 4,
    paddingLeft: 8,
  },
  privacyLinkButton: {
    backgroundColor: '#EBF8FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  privacyLinkText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3182CE',
  },
});