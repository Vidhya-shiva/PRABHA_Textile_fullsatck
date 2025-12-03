// src/components/TimingBanner.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTimingBanner } from "../../redux/slices/timingBannerSlice";

const formatNumber = (n) => String(n).padStart(2, "0");

const TimingBanner = ({ className = "" }) => {
  const dispatch = useDispatch();
  const { banner } = useSelector((state) => state.timingBanner);

  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    dispatch(fetchTimingBanner());
  }, [dispatch]);

  useEffect(() => {
    if (!banner || !banner.enabled || !banner.end) return setTimeLeft(null);

    const interval = setInterval(() => {
      const now = Date.now();
      const endTime = new Date(banner.end).getTime();
      const startTime = banner.start ? new Date(banner.start).getTime() : 0;

      const target = now < startTime ? startTime : endTime;
      const diff = target - now;

      if (diff <= 0) return setTimeLeft(null);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      setTimeLeft({
        days,
        hours,
        mins,
        secs,
        countingToStart: now < startTime,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [banner]);

  if (!banner || !banner.enabled || !timeLeft) return null;

  const showText = timeLeft.countingToStart ? "Starts in" : "Ends in";

  return (
    <div className={`w-full px-4 py-6 ${className}`}>
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row items-stretch">
        
        <div className="md:w-1/2 p-8 bg-emerald-50 flex flex-col justify-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-2">
            {banner.title}
          </h2>
          <p className="text-gray-600 mb-4">Get them before they're gone.</p>

          <div className="flex gap-4">
            {["days", "hours", "mins", "secs"].map((key) => (
              <div
                key={key}
                className="flex flex-col items-center bg-white rounded-full w-20 h-20 justify-center shadow"
              >
                <div className="text-2xl font-bold text-gray-900">
                  {formatNumber(timeLeft[key])}
                </div>
                <div className="text-xs uppercase text-gray-500">{key}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <strong>{showText}: </strong>
            {timeLeft.countingToStart ? "Offer not started yet" : "Hurry up — ending soon!"}
          </div>
        </div>

        <div className="md:w-1/2">
          {banner.image ? (
            <img src={banner.image} className="w-full h-56 md:h-full object-cover" alt="Offer" />
          ) : (
            <div className="w-full h-56 md:h-full flex items-center justify-center bg-gray-100">
              <p className="text-gray-400">No banner image</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default TimingBanner;