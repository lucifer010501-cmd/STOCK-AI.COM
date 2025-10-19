import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { StockInput } from './components/StockInput';
import { AnalysisResult } from './components/AnalysisResult';
import { LoadingSpinner } from './components/LoadingSpinner';
import { AutoScanList } from './components/AutoScanList';
import { analyzeStock, fetchBullishSignals } from './services/geminiService';
import type { Analysis, BullishSignal } from './types';

const SCANNING_MESSAGES = [
  "Initializing AI Pre-Breakout Scanner...",
  "Accessing live market data via Google Search...",
  "Screening 2000+ NSE charts for consolidation patterns...",
  "Analyzing volume signatures for signs of accumulation...",
  "Compiling Top 20 stocks poised for a potential breakout...",
];

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [scanningSymbol, setScanningSymbol] = useState<string | null>(null);

  const [autoScannedStocks, setAutoScannedStocks] = useState<BullishSignal[]>([]);
  const [isAutoScanning, setIsAutoScanning] = useState<boolean>(true);
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);

  useEffect(() => {
    const performAutoScan = async () => {
      setIsAutoScanning(true);
      setLastScanTime(null);
      setAutoScannedStocks([]); // Reset for new scan
      try {
        const signals = await fetchBullishSignals();
        setAutoScannedStocks(signals);
        setLastScanTime(new Date());
      } catch (err) {
        console.error("Auto-scan failed:", err);
        setError("Could not fetch automatic bullish signals at this time.");
      } finally {
        setIsAutoScanning(false);
      }
    };

    performAutoScan();
  }, []);

  const handleScan = useCallback(async (stockSymbol: string) => {
    if (!stockSymbol) {
      setError('Please enter an NSE stock symbol.');
      return;
    }
    setScanningSymbol(stockSymbol);
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    window.scrollTo(0, 0);

    try {
      const result = await analyzeStock(stockSymbol);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleClearAnalysis = () => {
    setAnalysis(null);
    setError(null);
    setScanningSymbol(null);
  }
  
  const generateAnalysisMessages = (symbol: string | null): string[] => {
      if (!symbol) return ["Analyzing stock..."];
      return [
        `Performing pre-breakout analysis on ${symbol}...`,
        "Fetching latest price history via Google Search...",
        "Evaluating proximity to key resistance levels...",
        "Analyzing consolidation pattern for signs of accumulation...",
        "Checking for volatility contraction and volume signatures...",
        "Generating final AI summary and breakout rating..."
      ];
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Header />
        <main>
          <StockInput onScan={handleScan} isLoading={isLoading} />
          {error && !isLoading && (
            <div className="mt-6 p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg text-center animate-fade-in">
              {error}
            </div>
          )}
          <div className="mt-8">
            {isLoading && <LoadingSpinner messages={generateAnalysisMessages(scanningSymbol)} />}
            
            {!isLoading && analysis && (
              <div className="animate-fade-in">
                <button 
                  onClick={handleClearAnalysis} 
                  className="mb-6 inline-flex items-center gap-2 px-4 py-2 bg-gray-700 text-gray-200 font-semibold rounded-md hover:bg-gray-600 transition-colors duration-200"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
                  </svg>
                  Back to Scan List
                </button>
                <AnalysisResult analysis={analysis} />
              </div>
            )}

            {!isLoading && !analysis && (
              (isAutoScanning && autoScannedStocks.length === 0) 
                ? <LoadingSpinner messages={SCANNING_MESSAGES} /> 
                : <AutoScanList 
                    stocks={autoScannedStocks} 
                    onSelectStock={handleScan} 
                    lastScanTime={lastScanTime}
                  />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;