
export enum ReviewStatus {
  GENUINE = 'GENUINE',
  SUSPICIOUS = 'SUSPICIOUS',
  FAKE = 'FAKE'
}

export interface AnalysisResult {
  status: ReviewStatus;
  confidence: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  explanation: string;
  linguisticMarkers: string[];
  metrics: {
    lexicalDiversity: number;
    emotionalIntensity: number;
    readabilityScore: number;
  };
}

export interface ReviewHistoryItem {
  id: string;
  text: string;
  result: AnalysisResult;
  timestamp: number;
}
