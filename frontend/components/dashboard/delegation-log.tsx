"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, X, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface LogEntry {
  timestamp: string;
  type: "info" | "success" | "error" | "warning";
  title: string;
  details?: Record<string, any>;
}

export function DelegationLog() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    // Intercept console logs
    const originalConsoleLog = console.log;
    const originalConsoleError = console.error;
    const originalConsoleWarn = console.warn;

    console.log = (...args: any[]) => {
      originalConsoleLog(...args);

      const message = args.join(' ');

      // Parse delegation-related logs
      if (message.includes('🔑') || message.includes('Creating Smart Account')) {
        addLog('info', 'Smart Account Creation', { message });
      } else if (message.includes('✅ Smart Account created')) {
        const addressMatch = message.match(/0x[a-fA-F0-9]{40}/);
        addLog('success', 'Smart Account Created', {
          address: addressMatch ? addressMatch[0] : 'Unknown'
        });
      } else if (message.includes('📝 Creating NFT minting delegation')) {
        addLog('info', 'Creating Delegation', {});
      } else if (message.includes('Delegator:')) {
        const addressMatch = message.match(/0x[a-fA-F0-9]{40}/);
        addLog('info', 'Delegator Address', { address: addressMatch ? addressMatch[0] : '' });
      } else if (message.includes('Max Mints:')) {
        const maxMints = message.split(':')[1]?.trim();
        addLog('info', 'Max Mints', { limit: maxMints });
      } else if (message.includes('Validity:')) {
        const validity = message.split(':')[1]?.trim();
        addLog('info', 'Delegation Validity', { duration: validity });
      } else if (message.includes('🌍 DeleGator environment loaded')) {
        const chainMatch = message.match(/chain (\d+)/);
        addLog('info', 'DeleGator Environment Loaded', {
          chainId: chainMatch ? chainMatch[1] : 'Unknown'
        });
      } else if (message.includes('✅ Delegation created (unsigned)')) {
        addLog('success', 'Delegation Created', {
          status: 'Unsigned - ready for signing'
        });
      } else if (message.includes('Delegation hash:')) {
        const hashMatch = message.match(/0x[a-fA-F0-9]{64}/);
        addLog('info', 'Delegation Hash', {
          hash: hashMatch ? hashMatch[0].substring(0, 20) + '...' : ''
        });
      } else if (message.includes('✅ Delegation signed')) {
        addLog('success', 'Delegation Signed Successfully', {
          status: 'Ready for gasless transactions'
        });
      } else if (message.includes('🎨 Using gasless minting')) {
        addLog('success', 'Gasless Minting Initiated', {});
      } else if (message.includes('📡 Sending UserOperation')) {
        addLog('info', 'Submitting to Bundler', { method: 'UserOperation' });
      } else if (message.includes('✅ NFT minted successfully')) {
        addLog('success', 'NFT Minted (Gasless)', { gas: '0 ETH' });
      }
    };

    console.error = (...args: any[]) => {
      originalConsoleError(...args);

      const message = args.join(' ');

      // Only log delegation/smart account related errors
      if (message.includes('Delegation creation error') ||
          message.includes('❌ Delegation') ||
          (message.includes('Smart Account') && message.includes('error'))) {
        addLog('error', 'Delegation Error', {
          error: message.split(':').pop()?.trim() || 'Unknown error'
        });
      }
    };

    console.warn = (...args: any[]) => {
      originalConsoleWarn(...args);

      const message = args.join(' ');
      if (message.includes('⚠️')) {
        addLog('warning', 'Warning', { message });
      }
    };

    return () => {
      console.log = originalConsoleLog;
      console.error = originalConsoleError;
      console.warn = originalConsoleWarn;
    };
  }, []);

  const addLog = (type: LogEntry['type'], title: string, details?: Record<string, any>) => {
    const newLog: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      title,
      details,
    };

    setLogs((prev) => [...prev, newLog].slice(-20)); // Keep last 20 logs
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const getTypeColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'error':
        return 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      default:
        return 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20';
    }
  };

  const getTypeIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      default:
        return '📝';
    }
  };

  if (!isOpen) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="gap-2 shadow-lg"
          variant="default"
        >
          <Terminal className="w-4 h-4" />
          Show Delegation Log
          {logs.length > 0 && (
            <Badge variant="secondary" className="ml-1">
              {logs.length}
            </Badge>
          )}
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 right-4 z-50 w-[500px]"
    >
      <Card className="border-primary/20 bg-background/95 backdrop-blur-sm shadow-2xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Terminal className="w-4 h-4 text-primary" />
              Delegation Activity Log
              <Badge variant="outline" className="ml-2">
                Live
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
                className="h-7 w-7 p-0"
              >
                {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearLogs}
                className="h-7 px-2 text-xs"
              >
                Clear
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-7 w-7 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <AnimatePresence>
          {!isMinimized && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <CardContent className="pt-0">
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {logs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      Waiting for delegation activity...
                    </div>
                  ) : (
                    logs.map((log, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-3 rounded-lg border ${getTypeColor(log.type)}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <span className="text-sm mt-0.5">{getTypeIcon(log.type)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">{log.title}</p>
                              {log.details && Object.keys(log.details).length > 0 && (
                                <div className="mt-1 space-y-0.5">
                                  {Object.entries(log.details).map(([key, value]) => (
                                    <p key={key} className="text-xs opacity-80 font-mono truncate">
                                      {key}: {String(value)}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="text-xs opacity-60 whitespace-nowrap">
                            {log.timestamp}
                          </span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    Monitoring Smart Account & Delegation activity
                  </p>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
