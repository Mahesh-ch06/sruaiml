import { MongoProfileService } from './mongoProfileService';

// Interface for transaction data
export interface TransactionData {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  points: number;
  reason: string;
  type: 'earned' | 'bonus' | 'spent' | 'penalty';
  pointType?: string;
  createdAt: string;
  createdBy?: string;
  adminId?: string;
  adminName?: string;
}

export interface TransactionStats {
  totalTransactions: number;
  totalPointsEarned: number;
  totalPointsSpent: number;
  totalPointsPenalty: number;
  netPoints: number;
  uniqueUsers: number;
  transactionsByType: {
    earned: number;
    bonus: number;
    spent: number;
    penalty: number;
  };
  transactionsByDay: { [date: string]: number };
  topUsers: Array<{
    userId: string;
    userName: string;
    totalPoints: number;
    transactionCount: number;
  }>;
}

export class TransactionDataService {
  /**
   * Get all transaction data from all users
   */
  static async getAllTransactionData(): Promise<TransactionData[]> {
    try {
      console.log("🔍 Starting to fetch all transaction data...");
      
      // Get all users first
      const users = await MongoProfileService.getAllProfilesAdmin();
      console.log(`📋 Found ${users.length} users`);
      
      if (users.length === 0) {
        console.log("⚠️ No users found in the system");
        return [];
      }
      
      // Get transaction history for each user
      const allTransactions: TransactionData[] = [];
      
      for (const user of users) {
        try {
          console.log(`🔄 Fetching transactions for user: ${user.fullName || user.email}`);
          const userTransactions = await MongoProfileService.getUserActivityHistory(user.uid);
          console.log(`📊 Found ${userTransactions.length} transactions for user ${user.fullName || user.email}`);
          
          // Transform and add user info to each transaction
          const enhancedTransactions = userTransactions.map(transaction => ({
            id: transaction.id || `${transaction.userId}-${transaction.createdAt}-${transaction.points}`,
            userId: transaction.userId,
            userName: user.fullName || user.displayName || user.email.split('@')[0],
            userEmail: user.email,
            points: transaction.points,
            reason: transaction.reason,
            type: transaction.type,
            pointType: (transaction as any).pointType || undefined,
            createdAt: transaction.createdAt,
            createdBy: transaction.createdBy,
            adminId: (transaction as any).adminId || undefined,
            adminName: (transaction as any).adminName || undefined
          }));
          
          allTransactions.push(...enhancedTransactions);
        } catch (error) {
          console.error(`❌ Failed to get transactions for user ${user.uid}:`, error);
        }
      }
      
      console.log(`✅ Total transactions collected: ${allTransactions.length}`);
      
      // Sort by creation date (newest first)
      return allTransactions.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
    } catch (error) {
      console.error('❌ Error getting all transaction data:', error);
      throw error;
    }
  }

  /**
   * Get transaction data for a specific user
   */
  static async getUserTransactionData(userId: string): Promise<TransactionData[]> {
    try {
      const user = await MongoProfileService.getProfile(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const userTransactions = await MongoProfileService.getUserActivityHistory(userId);
      
      return userTransactions.map(transaction => ({
        id: transaction.id || `${transaction.userId}-${transaction.createdAt}-${transaction.points}`,
        userId: transaction.userId,
        userName: user.fullName || user.displayName || user.email.split('@')[0],
        userEmail: user.email,
        points: transaction.points,
        reason: transaction.reason,
        type: transaction.type,
        pointType: (transaction as any).pointType || undefined,
        createdAt: transaction.createdAt,
        createdBy: transaction.createdBy,
        adminId: (transaction as any).adminId || undefined,
        adminName: (transaction as any).adminName || undefined
      }));
      
    } catch (error) {
      console.error(`Error getting transaction data for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Get comprehensive transaction statistics
   */
  static async getTransactionStats(): Promise<TransactionStats> {
    try {
      const allTransactions = await this.getAllTransactionData();
      
      // Calculate basic stats
      const totalTransactions = allTransactions.length;
      const totalPointsEarned = allTransactions
        .filter(t => t.type === 'earned' || t.type === 'bonus')
        .reduce((sum, t) => sum + t.points, 0);
      const totalPointsSpent = allTransactions
        .filter(t => t.type === 'spent')
        .reduce((sum, t) => sum + t.points, 0);
      const totalPointsPenalty = allTransactions
        .filter(t => t.type === 'penalty')
        .reduce((sum, t) => sum + t.points, 0);
      const netPoints = totalPointsEarned - totalPointsSpent - totalPointsPenalty;
      const uniqueUsers = new Set(allTransactions.map(t => t.userId)).size;

      // Count transactions by type
      const transactionsByType = {
        earned: allTransactions.filter(t => t.type === 'earned').length,
        bonus: allTransactions.filter(t => t.type === 'bonus').length,
        spent: allTransactions.filter(t => t.type === 'spent').length,
        penalty: allTransactions.filter(t => t.type === 'penalty').length,
      };

      // Group transactions by day
      const transactionsByDay: { [date: string]: number } = {};
      allTransactions.forEach(transaction => {
        const date = new Date(transaction.createdAt).toDateString();
        transactionsByDay[date] = (transactionsByDay[date] || 0) + 1;
      });

      // Calculate top users by points
      const userStats: { [userId: string]: { points: number; count: number; userName: string } } = {};
      allTransactions.forEach(transaction => {
        if (!userStats[transaction.userId]) {
          userStats[transaction.userId] = {
            points: 0,
            count: 0,
            userName: transaction.userName
          };
        }
        
        const pointValue = (transaction.type === 'spent' || transaction.type === 'penalty') 
          ? -transaction.points 
          : transaction.points;
        
        userStats[transaction.userId].points += pointValue;
        userStats[transaction.userId].count += 1;
      });

      const topUsers = Object.entries(userStats)
        .map(([userId, stats]) => ({
          userId,
          userName: stats.userName,
          totalPoints: stats.points,
          transactionCount: stats.count
        }))
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 10);

      return {
        totalTransactions,
        totalPointsEarned,
        totalPointsSpent,
        totalPointsPenalty,
        netPoints,
        uniqueUsers,
        transactionsByType,
        transactionsByDay,
        topUsers
      };
      
    } catch (error) {
      console.error('Error calculating transaction stats:', error);
      throw error;
    }
  }

  /**
   * Export transaction data to CSV format
   */
  static async exportTransactionsToCSV(transactions?: TransactionData[]): Promise<string> {
    try {
      const data = transactions || await this.getAllTransactionData();
      
      const headers = [
        'Transaction ID',
        'User ID', 
        'User Name',
        'User Email',
        'Points',
        'Reason',
        'Type',
        'Point Type',
        'Date',
        'Time',
        'Created By',
        'Admin ID',
        'Admin Name'
      ];

      const csvRows = [
        headers.join(','),
        ...data.map(transaction => [
          `"${transaction.id}"`,
          `"${transaction.userId}"`,
          `"${transaction.userName}"`,
          `"${transaction.userEmail}"`,
          transaction.points,
          `"${transaction.reason}"`,
          `"${transaction.type}"`,
          `"${transaction.pointType || ''}"`,
          `"${new Date(transaction.createdAt).toLocaleDateString()}"`,
          `"${new Date(transaction.createdAt).toLocaleTimeString()}"`,
          `"${transaction.createdBy || 'System'}"`,
          `"${transaction.adminId || ''}"`,
          `"${transaction.adminName || ''}"`
        ].join(','))
      ];

      return csvRows.join('\n');
      
    } catch (error) {
      console.error('Error exporting transactions to CSV:', error);
      throw error;
    }
  }

  /**
   * Download transaction data as CSV file
   */
  static async downloadTransactionData(filename?: string): Promise<void> {
    try {
      const csvContent = await this.exportTransactionsToCSV();
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename || `transaction_data_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      
    } catch (error) {
      console.error('Error downloading transaction data:', error);
      throw error;
    }
  }

  /**
   * Filter transactions by various criteria
   */
  static filterTransactions(
    transactions: TransactionData[],
    filters: {
      userId?: string;
      type?: string;
      dateFrom?: string;
      dateTo?: string;
      minPoints?: number;
      maxPoints?: number;
      searchTerm?: string;
    }
  ): TransactionData[] {
    return transactions.filter(transaction => {
      // User filter
      if (filters.userId && transaction.userId !== filters.userId) {
        return false;
      }

      // Type filter
      if (filters.type && transaction.type !== filters.type) {
        return false;
      }

      // Date range filter
      const transactionDate = new Date(transaction.createdAt);
      if (filters.dateFrom && transactionDate < new Date(filters.dateFrom)) {
        return false;
      }
      if (filters.dateTo && transactionDate > new Date(filters.dateTo)) {
        return false;
      }

      // Points range filter
      if (filters.minPoints !== undefined && transaction.points < filters.minPoints) {
        return false;
      }
      if (filters.maxPoints !== undefined && transaction.points > filters.maxPoints) {
        return false;
      }

      // Search term filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        return (
          transaction.reason.toLowerCase().includes(searchLower) ||
          transaction.userName.toLowerCase().includes(searchLower) ||
          transaction.userEmail.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }
}
