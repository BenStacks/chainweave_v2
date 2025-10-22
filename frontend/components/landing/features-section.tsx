"use client"

import { motion } from "framer-motion"
import { 
  Brain, 
  Network, 
  Shield, 
  Zap, 
  Palette, 
  Coins,
  ArrowRight,
  Check
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"

const mainFeatures = [
  {
    icon: Brain,
    title: "AI-Powered Generation",
    description: "Advanced machine learning algorithms create unique, high-quality NFT artwork tailored to your specifications.",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    gradientFrom: "from-blue-500/10",
    gradientTo: "to-blue-500/5"
  },
  {
    icon: Network,
    title: "Cross-Chain Compatibility",
    description: "Seamlessly mint and transfer NFTs across multiple blockchain networks using ZetaChain's Universal Apps.",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    gradientFrom: "from-emerald-500/10",
    gradientTo: "to-emerald-500/5"
  },
  {
    icon: Shield,
    title: "Secure & Decentralized",
    description: "Built on ZetaChain's secure infrastructure with full decentralization and ownership control.",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    gradientFrom: "from-purple-500/10",
    gradientTo: "to-purple-500/5"
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Generate and mint NFTs in seconds with optimized smart contracts and efficient processing.",
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    gradientFrom: "from-yellow-500/10",
    gradientTo: "to-yellow-500/5"
  }
]

const benefits = [
  "No coding required - user-friendly interface",
  "Royalties automatically distributed across chains",
  "Built-in marketplace integration",
  "Advanced customization options",
  "Real-time preview and editing",
  "Batch creation and minting"
]

export function FeaturesSection() {
  const { wallet } = usePrivyWallet();

  return (
    <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/[0.01] to-background pointer-events-none" />
      
      {/* Subtle floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ delay: 0.5, duration: 2 }}
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-emerald-500/10 to-transparent rounded-full blur-2xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.2, scale: 1 }}
          transition={{ delay: 1, duration: 2 }}
          className="absolute bottom-40 right-20 w-40 h-40 bg-gradient-to-l from-blue-500/10 to-transparent rounded-full blur-3xl"
        />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16 lg:mb-20"
        >
          <Badge 
            variant="outline" 
            className="mb-4 sm:mb-6 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium border-primary/20 bg-primary/5 text-primary backdrop-blur-sm shadow-sm"
          >
            Why Choose ChainWeave AI
          </Badge>
          
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 leading-tight tracking-tight">
            Powerful Features for
            <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent block mt-1 sm:mt-2">
              Modern NFT Creation
            </span>
          </h2>
          
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl lg:max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
            Our platform combines cutting-edge AI technology with blockchain innovation 
            to provide the most advanced NFT creation experience available.
          </p>
        </motion.div>

        {/* Main Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-20 lg:mb-24">
          {mainFeatures.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group"
            >
              <Card className="h-full border-0 bg-card/30 backdrop-blur-sm hover:bg-card/60 transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1">
                <CardContent className="p-6 sm:p-8 lg:p-10">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-br ${feature.gradientFrom} ${feature.gradientTo} rounded-xl sm:rounded-2xl flex items-center justify-center mb-5 sm:mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 ${feature.color}`} />
                  </div>
                  
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-3 sm:mb-4 text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1"
          >
            <Badge 
              variant="outline" 
              className="mb-4 sm:mb-6 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium border-emerald-500/20 bg-emerald-500/5 text-emerald-600 backdrop-blur-sm"
            >
              Platform Benefits
            </Badge>
            
            <h3 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold mb-4 sm:mb-6 leading-tight tracking-tight">
              Everything you need to succeed in the NFT space
            </h3>
            
            <p className="text-sm sm:text-base lg:text-lg text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
              ChainWeave AI provides all the tools and features necessary to create, 
              mint, and manage your NFT collections with professional-grade capabilities.
            </p>
            
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-start space-x-3 sm:space-x-4"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500" />
                  </div>
                  <span className="text-sm sm:text-base text-foreground leading-relaxed">{benefit}</span>
                </motion.div>
              ))}
            </div>
            
            <Button className="group shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto" asChild>
              <Link href={wallet.isConnected ? "/dashboard" : "/dashboard"}>
                {wallet.isConnected ? "Go to Dashboard" : "Get Started"}
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="order-1 lg:order-2 grid grid-cols-2 gap-3 sm:gap-4"
          >
            <div className="space-y-3 sm:space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="p-4 sm:p-6 border-0 bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1 group">
                  <Palette className="w-6 h-6 sm:w-8 sm:h-8 text-primary mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h4 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Custom Styles</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Train AI on your unique art style
                  </p>
                </Card>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <Card className="p-4 sm:p-6 border-0 bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-1 group">
                  <Coins className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h4 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Multi-Token</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Support for all major token standards
                  </p>
                </Card>
              </motion.div>
            </div>
            
            <div className="space-y-3 sm:space-y-4 mt-4 sm:mt-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <Card className="p-4 sm:p-6 border-0 bg-gradient-to-br from-purple-500/10 to-purple-500/5 backdrop-blur-sm hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-1 group">
                  <Network className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500 mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h4 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Omnichain</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    True cross-chain functionality
                  </p>
                </Card>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                viewport={{ once: true }}
              >
                <Card className="p-4 sm:p-6 border-0 bg-gradient-to-br from-orange-500/10 to-orange-500/5 backdrop-blur-sm hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 group">
                  <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500 mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h4 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Instant</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Real-time generation and minting
                  </p>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
