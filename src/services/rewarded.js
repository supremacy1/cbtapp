import { RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import { Alert } from 'react-native';

const adUnitId = __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy';

const rewarded = RewardedAd.createForAdRequest(adUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

let loaded = false;
let onEarned = null;

rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
  loaded = true;
});

rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
  if (onEarned) {
    onEarned();
    onEarned = null;
  }
});

rewarded.addAdEventListener(RewardedAdEventType.CLOSED, () => {
  loaded = false;
  onEarned = null;
  rewarded.load();
});

rewarded.load();

export const showRewarded = (callback) => {
  if (loaded) {
    onEarned = callback;
    rewarded.show();
  } else {
    Alert.alert('Ad not ready', 'Please try again in a moment.');
  }
};