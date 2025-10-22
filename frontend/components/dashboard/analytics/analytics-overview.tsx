"use client"

import { motion } from "framer-motion"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Activity, Eye, Heart, DollarSign, Users, Download, Loader2 } from "lucide-react"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import React from "react"

// Sample data for analytics
const salesData = [
  { month: "Jan", sales: 4500, volume: 12 },
  { month: "Feb", sales: 5200, volume: 18 },
  { month: "Mar", sales: 4800, volume: 15 },
  { month: "Apr", sales: 6100, volume: 22 },
  { month: "May", sales: 7300, volume: 28 },
  { month: "Jun", sales: 8200, volume: 35 }
]

const performanceData = [
  { day: "Mon", views: 1200, likes: 89, shares: 23 },
  { day: "Tue", views: 1580, likes: 112, shares: 31 },
  { day: "Wed", views: 1350, likes: 98, shares: 28 },
  { day: "Thu", views: 1890, likes: 145, shares: 42 },
  { day: "Fri", views: 2100, likes: 167, shares: 48 },
  { day: "Sat", views: 1750, likes: 128, shares: 35 },
  { day: "Sun", views: 1420, likes: 95, shares: 29 }
]

const categoryData = [
  { name: "Art", value: 45, color: "#8B5CF6" },
  { name: "Photography", value: 25, color: "#10B981" },
  { name: "Gaming", value: 20, color: "#F59E0B" },
  { name: "AI Art", value: 10, color: "#EF4444" }
]

const chainDistribution = [
  { name: "ZetaChain", value: 60, color: "#10B981" },
  { name: "Ethereum", value: 25, color: "#3B82F6" },
  { name: "Polygon", value: 15, color: "#8B5CF6" }
]

const topPerformers = [
  {
    name: "Cosmic Dream #001",
    views: 2840,
    likes: 234,
    earnings: "2.3 ETH",
    trend: "up",
    change: "+15%"
  },
  {
    name: "Neural Network Art #128",
    views: 2156,
    likes: 189,
    earnings: "1.8 ETH",
    trend: "up",
    change: "+8%"
  },
  {
    name: "Cyberpunk Warrior #033",
    views: 1923,
    likes: 167,
    earnings: "1.5 ETH",
    trend: "down",
    change: "-3%"
  },
  {
    name: "Digital Landscape #067",
    views: 1678,
    likes: 142,
    earnings: "1.2 ETH",
    trend: "up",
    change: "+12%"
  }
]

export function AnalyticsOverview() {
  const { wallet } = usePrivyWallet()
  const { toast } = useToast()
  
  // State for analytics data
  const [loading, setLoading] = React.useState(true)
  const [analyticsData, setAnalyticsData] = React.useState({
    salesData: [],
    performanceData: [],
    categoryData: [],
    chainDistribution: [],
    topPerformers: []
  })

  // Fetch analytics data from backend
  const fetchAnalyticsData = React.useCallback(async () => {
    if (!wallet.isConnected || !wallet.address) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      
      // Fetch user analytics and platform stats
      const [userAnalytics, platformStats, chainStats] = await Promise.all([
        apiService.analytics.getUserAnalytics(),
        apiService.analytics.getPlatformStats(),
        apiService.analytics.getChainUsageStats()
      ])

      if (userAnalytics.success && userAnalytics.data) {
        setAnalyticsData(prev => ({
          ...prev,
          salesData: userAnalytics.data.salesData || prev.salesData,
          performanceData: userAnalytics.data.performanceData || prev.performanceData,
          topPerformers: userAnalytics.data.topPerformers || prev.topPerformers
        }))
      }

      if (chainStats.success && chainStats.data) {
        setAnalyticsData(prev => ({
          ...prev,
          chainDistribution: chainStats.data.chains || prev.chainDistribution
        }))
      }

    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast({
        title: "Error",
        description: "Failed to load analytics data. Please try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [wallet.address, wallet.isConnected, toast])

  React.useEffect(() => {
    fetchAnalyticsData()
  }, [fetchAnalyticsData])

  // Use fallback data for demo when no backend data
  const salesData = analyticsData.salesData.length > 0 ? analyticsData.salesData : [
    { month: "Jan", sales: 4500, volume: 12 },
    { month: "Feb", sales: 5200, volume: 18 },
    { month: "Mar", sales: 4800, volume: 15 },
    { month: "Apr", sales: 6100, volume: 22 },
    { month: "May", sales: 7300, volume: 28 },
    { month: "Jun", sales: 8200, volume: 35 }
  ]

  const performanceData = analyticsData.performanceData.length > 0 ? analyticsData.performanceData : [
    { day: "Mon", views: 1200, likes: 89, shares: 23 },
    { day: "Tue", views: 1580, likes: 112, shares: 31 },
    { day: "Wed", views: 1350, likes: 98, shares: 28 },
    { day: "Thu", views: 1890, likes: 145, shares: 42 },
    { day: "Fri", views: 2100, likes: 167, shares: 48 },
    { day: "Sat", views: 1750, likes: 128, shares: 35 },
    { day: "Sun", views: 1420, likes: 95, shares: 29 }
  ]

  const categoryData = analyticsData.categoryData.length > 0 ? analyticsData.categoryData : [
    { name: "Art", value: 45, color: "#8B5CF6" },
    { name: "Photography", value: 25, color: "#10B981" },
    { name: "Gaming", value: 20, color: "#F59E0B" },
    { name: "AI Art", value: 10, color: "#EF4444" }
  ]

  const chainDistribution = analyticsData.chainDistribution.length > 0 ? analyticsData.chainDistribution : [
    { name: "ZetaChain", value: 60, color: "#10B981" },
    { name: "Ethereum", value: 25, color: "#3B82F6" },
    { name: "Polygon", value: 15, color: "#8B5CF6" }
  ]

  const topPerformers = analyticsData.topPerformers.length > 0 ? analyticsData.topPerformers : [
    {
      name: "Cosmic Dream #001",
      views: 2840,
      likes: 234,
      earnings: "2.3 ETH",
      trend: "up",
      change: "+15%"
    },
    {
      name: "Digital Sunset #042",
      views: 2156,
      likes: 187,
      earnings: "1.8 ETH",
      trend: "up",
      change: "+8%"
    },
    {
      name: "Abstract Flow #007",
      views: 1934,
      likes: 156,
      earnings: "1.5 ETH",
      trend: "down",
      change: "-3%"
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Loading analytics...</span>
      </div>
    )
  }
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45.2 ETH</div>
              <div className="flex items-center text-sm text-emerald-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                +12.3% from last month
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24,567</div>
              <div className="flex items-center text-sm text-emerald-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                +8.7% from last month
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,834</div>
              <div className="flex items-center text-sm text-red-600">
                <TrendingDown className="w-4 h-4 mr-1" />
                -2.1% from last month
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Collectors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">284</div>
              <div className="flex items-center text-sm text-emerald-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                +15.2% from last month
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales & Volume Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Sales & Volume</CardTitle>
                  <CardDescription>Monthly performance overview</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis dataKey="month" stroke="currentColor" opacity={0.7} />
                  <YAxis stroke="currentColor" opacity={0.7} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(var(--primary))" 
                    fill="hsl(var(--primary))" 
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Weekly Performance</CardTitle>
              <CardDescription>Views, likes, and shares this week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis dataKey="day" stroke="currentColor" opacity={0.7} />
                  <YAxis stroke="currentColor" opacity={0.7} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="views" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="likes" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
              <CardDescription>NFTs by category type</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Chain Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Chain Distribution</CardTitle>
              <CardDescription>NFTs by blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chainDistribution} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis type="number" stroke="currentColor" opacity={0.7} />
                  <YAxis type="category" dataKey="name" stroke="currentColor" opacity={0.7} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Performers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
      >
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Top Performing NFTs</CardTitle>
            <CardDescription>Your best performing NFTs this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerformers.map((nft, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-primary/10 bg-card/50">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center">
                      <span className="text-lg">🎨</span>
                    </div>
                    <div>
                      <h4 className="font-medium">{nft.name}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {nft.views.toLocaleString()}
                        </span>
                        <span className="flex items-center">
                          <Heart className="w-3 h-3 mr-1" />
                          {nft.likes}
                        </span>
                        <span className="font-medium text-foreground">{nft.earnings}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={nft.trend === "up" ? "default" : "secondary"}
                      className={nft.trend === "up" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400" : ""}
                    >
                      {nft.trend === "up" ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      )}
                      {nft.change}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
