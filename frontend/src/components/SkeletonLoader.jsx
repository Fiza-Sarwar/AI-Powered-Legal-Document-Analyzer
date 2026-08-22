import React from 'react';

const SkeletonLoader = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Stats Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 h-28 flex flex-col justify-between">
            <div className="h-3 bg-slate-200 rounded-md w-24"></div>
            <div className="flex items-center gap-3">
              <div className="h-8 bg-slate-200 rounded-md w-16"></div>
              <div className="h-5 bg-slate-100 rounded-full w-20"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Skeleton */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 h-64 space-y-4">
            <div className="h-4 bg-slate-200 rounded-md w-32"></div>
            <div className="h-14 bg-slate-100 rounded-xl"></div>
            <div className="h-4 bg-slate-200 rounded-md w-full"></div>
            <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 h-56 space-y-3">
            <div className="h-4 bg-slate-200 rounded-md w-28"></div>
            <div className="h-10 bg-slate-100 rounded-xl"></div>
            <div className="h-10 bg-slate-100 rounded-xl"></div>
          </div>
        </div>

        {/* Right Column Skeleton */}
        <div className="space-y-6 lg:col-span-2">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 h-72">
            <div className="h-4 bg-slate-200 rounded-md w-36 mb-6"></div>
            <div className="h-48 bg-slate-100 rounded-xl"></div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 h-80 space-y-4">
            <div className="h-4 bg-slate-200 rounded-md w-32"></div>
            <div className="h-8 bg-slate-100 rounded-md"></div>
            <div className="h-8 bg-slate-100 rounded-md"></div>
            <div className="h-8 bg-slate-100 rounded-md"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
