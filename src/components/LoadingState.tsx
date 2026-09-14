import React from 'react';
import { ShieldCheck, BookOpen } from 'lucide-react';

export const LoadingState: React.FC = () => {
  return (
    <div className="space-y-4 my-6">
      {/* Verification status header */}
      <div className="flex items-center justify-center gap-2 p-3 bg-blue-50/80 border border-blue-200 rounded-xl text-blue-950 text-xs sm:text-sm font-medium animate-pulse">
        <ShieldCheck className="w-4 h-4 text-blue-700 animate-spin" />
        <span>Memahami konteks & memverifikasi keabsahan dalil via pustaka mu'tabar Pondok Darul Fithrah...</span>
      </div>

      {/* Skeleton Card 1 */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-24 h-6 bg-slate-200 rounded-full" />
            <div className="w-32 h-6 bg-slate-200 rounded-md" />
          </div>
          <div className="w-16 h-8 bg-slate-100 rounded-lg" />
        </div>

        <div className="h-20 bg-slate-100 rounded-xl flex items-center justify-center">
          <BookOpen className="w-6 h-6 text-slate-300 animate-bounce" />
        </div>

        <div className="space-y-2">
          <div className="w-full h-4 bg-slate-200 rounded" />
          <div className="w-5/6 h-4 bg-slate-200 rounded" />
        </div>

        <div className="h-12 bg-blue-50/50 border border-blue-100 rounded-xl" />

        <div className="flex justify-between items-center pt-2">
          <div className="w-28 h-4 bg-slate-200 rounded" />
          <div className="w-36 h-7 bg-orange-100 rounded-lg" />
        </div>
      </div>

      {/* Skeleton Card 2 */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-20 h-6 bg-slate-200 rounded-full" />
            <div className="w-28 h-6 bg-slate-200 rounded-md" />
          </div>
          <div className="w-16 h-8 bg-slate-100 rounded-lg" />
        </div>

        <div className="h-16 bg-slate-100 rounded-xl" />

        <div className="space-y-2">
          <div className="w-full h-4 bg-slate-200 rounded" />
          <div className="w-4/6 h-4 bg-slate-200 rounded" />
        </div>
      </div>
    </div>
  );
};
