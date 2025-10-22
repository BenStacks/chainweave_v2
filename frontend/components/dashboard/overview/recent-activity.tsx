"use client"

import { motion } from "framer-motion"
import { Clock, ExternalLink, Copy, Check, Loader2 } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDate, formatAddress } from "@/lib/utils"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import React from "react"
import type { BackendNFTMetadata } from "@/types/web3"

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: Date;
  hash?: string;
  status: string;
  chain: string;
  metadata?: Record<string, any>;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case "mint":
    case "minted":
      return "🎨"
    case "transfer":
    case "transferred":
      return "↗️"
    case "sale":
    case "sold":
      return "💰"
    case "create":
    case "created":
    case "generation":
      return "✨"
    case "like":
    case "liked":
      return "❤️"
    case "collection":
      return "📁"
    default:
      return "📋"
  }
}

const getChainColor = (chain: string) => {
  switch (chain.toLowerCase()) {
    case "zetachain":
    case "zeta":
      return "bg-emerald-500"
    case "ethereum":
    case "eth":
      return "bg-blue-500"
    case "polygon":
    case "matic":
      return "bg-purple-500"
    case "bsc":
    case "binance":
      return "bg-yellow-500"
    default:
      return "bg-gray-500"
  }
}

export function RecentActivity() {
  const [activities, setActivities] = React.useState<ActivityItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [copiedHash, setCopiedHash] = React.useState<string | null>(null);
  const { wallet } = usePrivyWallet();
  const { toast } = useToast();

  const fetchRecentActivity = React.useCallback(async () => {
    if (!wallet.isConnected || !wallet.address) {
      setActivities([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch user activity from backend
      const [userActivity, userNFTs] = await Promise.all([
        apiService.activity.getUserActivityFeed({ limit: 5 }),
        apiService.users.getUserNFTHistory(),
      ]);

      const activities: ActivityItem[] = [];

      // Add activities from activity feed
      if (userActivity.success && userActivity.data?.activities) {
        userActivity.data.activities.forEach((activity, index) => {
          activities.push({
            id: `activity-${index}`,
            type: activity.type || 'activity',
            title: activity.title || 'Activity',
            description: activity.description || 'Recent activity',
            timestamp: new Date(activity.timestamp || activity.createdAt),
            hash: activity.transactionHash,
            status: activity.status || 'completed',
            chain: activity.chain || 'ZetaChain',
            metadata: activity.metadata,
          });
        });
      }

      // Add recent NFTs as activities
      if (userNFTs.success && userNFTs.data?.nfts) {
        (userNFTs.data.nfts as unknown as BackendNFTMetadata[]).slice(0, 3).forEach((nft: BackendNFTMetadata, index) => {
          activities.push({
            id: `nft-${nft._id}`,
            type: nft.minted ? 'mint' : 'create',
            title: nft.minted ? `${nft.title} Minted` : `${nft.title} Created`,
            description: nft.minted ? `Successfully minted on ${nft.chain || 'ZetaChain'}` : `AI generation completed`,
            timestamp: new Date(nft.updatedAt || nft.createdAt),
            hash: nft.transactionHash,
            status: nft.minted ? 'completed' : 'generated',
            chain: nft.chain || 'ZetaChain',
            metadata: { nftId: nft._id, tokenId: nft.tokenId },
          });
        });
      }

      // Sort by timestamp (newest first) and limit to 5
      activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setActivities(activities.slice(0, 5));

    } catch (error) {
      console.error('Error fetching recent activity:', error);
      toast({
        title: "Error",
        description: "Failed to load recent activity. Please refresh the page.",
        variant: "destructive"
      });
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, [wallet.address, wallet.isConnected, toast]);

  React.useEffect(() => {
    fetchRecentActivity();
  }, [fetchRecentActivity]);

  const copyToClipboard = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
    toast({
      title: "Copied!",
      description: "Transaction hash copied to clipboard"
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Recent Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg">
                  <div className="w-10 h-10 bg-muted rounded-full animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">🎨</div>
              <p className="text-muted-foreground text-sm">
                {wallet.isConnected ? "No recent activity" : "Connect your wallet to see activity"}
              </p>
            </div>
          ) : (
            activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent/50 transition-colors"
              >
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="text-lg">
                    {getActivityIcon(activity.type)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium truncate">{activity.title}</h4>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${getChainColor(activity.chain)}`} />
                      <span className="text-xs text-muted-foreground">{activity.chain}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">{activity.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(activity.timestamp)}
                    </span>
                    
                    {activity.hash && (
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs"
                          onClick={() => copyToClipboard(activity.hash!)}
                        >
                          {copiedHash === activity.hash ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span className="ml-1">{formatAddress(activity.hash)}</span>
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => {
                            // Open block explorer link
                            const explorerUrl = `https://explorer.zetachain.com/tx/${activity.hash}`;
                            window.open(explorerUrl, '_blank');
                          }}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="pt-2"
          >
            <Button variant="ghost" className="w-full text-sm group">
              <Link href="/dashboard/activity" className="flex items-center space-x-2">
                <span>View All Activity</span>
                <Clock className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
