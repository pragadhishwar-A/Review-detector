
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { AnalysisResult, ReviewStatus } from '../types';

interface Props {
  result: AnalysisResult;
}

const COLORS = {
  [ReviewStatus.GENUINE]: '#10b981',
  [ReviewStatus.SUSPICIOUS]: '#f59e0b',
  [ReviewStatus.FAKE]: '#ef4444',
  SENTIMENT_POS: '#10b981',
  SENTIMENT_NEG: '#ef4444',
  SENTIMENT_NEU: '#64748b'
};

export const AnalysisDashboard: React.FC<Props> = ({ result }) => {
  const radarData = [
    { subject: 'Lexical Diversity', A: result.metrics.lexicalDiversity * 100 },
    { subject: 'Intensity', A: result.metrics.emotionalIntensity * 100 },
    { subject: 'Readability', A: result.metrics.readabilityScore * 100 },
    { subject: 'Confidence', A: result.confidence * 100 },
  ];

  const statusColor = COLORS[result.status];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Authenticity Status</h3>
          <span className="text-2xl font-bold" style={{ color: statusColor }}>
            {result.status}
          </span>
          <div className="mt-4 w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="h-full transition-all duration-1000" 
              style={{ width: `${result.confidence * 100}%`, backgroundColor: statusColor }}
            />
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">{(result.confidence * 100).toFixed(1)}% Confidence</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Detected Sentiment</h3>
          <span className={`text-2xl font-bold capitalize ${
            result.sentiment === 'positive' ? 'text-emerald-600 dark:text-emerald-400' : 
            result.sentiment === 'negative' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'
          }`}>
            {result.sentiment}
          </span>
          <div className="mt-2 text-4xl">
            {result.sentiment === 'positive' ? '😊' : result.sentiment === 'negative' ? '😠' : '😐'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-3 text-center">Linguistic Profile</h3>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                <Radar name="Review" dataKey="A" stroke={statusColor} fill={statusColor} fillOpacity={0.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Deep Analysis Insights</h3>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6 italic">
          "{result.explanation}"
        </p>
        
        <div className="flex flex-wrap gap-2">
          {result.linguisticMarkers.map((marker, i) => (
            <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700">
              {marker}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
