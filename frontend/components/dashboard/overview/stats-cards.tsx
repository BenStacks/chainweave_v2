"use client"

import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Wallet, Image, Coins, BarChart3, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import React from "react"

interface StatsData {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  icon: any;
  color: string;
}

interface UserStats {
  nftsCreated: number;
  nftsOwned: number;
  collectionsCreated: number;
  totalVolume: string;
  recentActivity: Array<{
    type: string;
    tokenId?: string;
    transactionHash: string;
    timestamp: string;
  }>;
}

export function StatsCards() {
  const [stats, setStats] = React.useState<StatsData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { wallet } = usePrivyWallet();
  const { toast } = useToast();

  const fetchUserStats = React.useCallback(async () => {
    if (!wallet.isConnected || !wallet.address) {
      // Show default/disconnected stats
      const defaultStats: StatsData[] = [
        {
          title: "Total NFTs Created",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: Image,
          color: "text-blue-500"
        },
        {
          title: "Total Collections",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: BarChart3,
          color: "text-purple-500"
        },
        {
          title: "Wallet Balance",
          value: "0.000 ETH",
          change: "0%",
          trend: "neutral",
          icon: Wallet,
          color: "text-orange-500"
        },
        {
          title: "Recent Activity",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: Coins,
          color: "text-emerald-500"
        }
      ];
      setStats(defaultStats);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch user analytics from backend
      const [userAnalytics, userStats] = await Promise.all([
        apiService.analytics.getUserAnalytics(),
        apiService.users.getUserStats(),
      ]);

      if (userAnalytics.success && userStats.success) {
        const analytics = userAnalytics.data;
        const stats = userStats.data;

        const statsData: StatsData[] = [
          {
            title: "Total NFTs Created",
            value: stats?.nftsCreated?.toString() || "0",
            change: "+0%", // Calculate percentage change if we have historical data
            trend: "neutral",
            icon: Image,
            color: "text-blue-500"
          },
          {
            title: "Active Collections",
            value: stats?.collectionsCreated?.toString() || "0",
            change: "+0%",
            trend: "neutral",
            icon: BarChart3,
            color: "text-purple-500"
          },
          {
            title: "Wallet Balance",
            value: "0.000 ETH", // TODO: Implement balance fetching
            change: "0%",
            trend: "neutral",
            icon: Wallet,
            color: "text-orange-500"
          },
          {
            title: "Recent Activity",
            value: stats?.recentActivity?.length?.toString() || "0",
            change: "+0%",
            trend: "neutral",
            icon: Coins,
            color: "text-emerald-500"
          }
        ];

        setStats(statsData);
      } else {
        throw new Error('Failed to fetch user stats');
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard statistics. Please refresh the page.",
        variant: "destructive"
      });
      
      // Fallback to basic stats
      const fallbackStats: StatsData[] = [
        {
          title: "Total NFTs Created",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: Image,
          color: "text-blue-500"
        },
        {
          title: "Active Collections",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: BarChart3,
          color: "text-purple-500"
        },
        {
          title: "Wallet Balance",
          value: "0.000 ETH", // TODO: Implement balance fetching
          change: "0%",
          trend: "neutral",
          icon: Wallet,
          color: "text-orange-500"
        },
        {
          title: "Recent Activity",
          value: "0",
          change: "0%",
          trend: "neutral",
          icon: Coins,
          color: "text-emerald-500"
        }
      ];
      setStats(fallbackStats);
    } finally {
      setLoading(false);
    }
  }, [wallet.address, wallet.isConnected, toast]);

  React.useEffect(() => {
    fetchUserStats();
  }, [fetchUserStats]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, index) => (
          <Card key={index} className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded animate-pulse w-24" />
              <div className="h-8 w-8 bg-muted rounded-lg animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="h-8 bg-muted rounded animate-pulse w-16" />
                <div className="h-6 bg-muted rounded animate-pulse w-12" />
              </div>
              <div className="h-3 bg-muted rounded animate-pulse w-20 mt-1" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: index * 0.1 }}
        >
          <Card className="hover:shadow-lg transition-all duration-300 border-primary/20 bg-card/80 backdrop-blur-sm hover:border-primary/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg bg-background ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center space-x-1">
                  {stat.trend === "up" && (
                    <>
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
                        {stat.change}
                      </Badge>
                    </>
                  )}
                  {stat.trend === "down" && (
                    <>
                      <TrendingDown className="w-4 h-4 text-red-500" />
                      <Badge variant="secondary" className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                        {stat.change}
                      </Badge>
                    </>
                  )}
                  {stat.trend === "neutral" && (
                    <Badge variant="outline">
                      {stat.change}
                    </Badge>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.trend === "up" && "↗ from last month"}
                {stat.trend === "down" && "↘ from last month"}
                {stat.trend === "neutral" && "→ no change"}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}
