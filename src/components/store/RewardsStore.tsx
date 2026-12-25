import { EnhancedRewardsStore } from './EnhancedRewardsStore';

interface RewardsStoreProps {
  onBackToDashboard?: () => void;
}

export const RewardsStore = ({ onBackToDashboard }: RewardsStoreProps) => {
  return <EnhancedRewardsStore onBackToDashboard={onBackToDashboard} />;
};

export default RewardsStore;