"use client";

import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase/config";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaClock } from "react-icons/fa";
import { WiDaySunny } from "react-icons/wi";
import { MdDarkMode, MdLightMode } from "react-icons/md";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  // Theme
  const [theme, setTheme] = useState("dark");

  // Widgets
  const [time, setTime] = useState("");
  const [weather, setWeather] = useState(null);
  const [err, setErr] = useState("");

  // Events
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const API_KEY = "fb6f2765ef4bb52a225241e115656549";

  // Auth guard
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [router]);

  // Clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch events
  useEffect(() => {
    async function loadEvents() {
      try {
        setLoadingEvents(true);
        const q = query(collection(db, "events"), orderBy("date", "asc"));
        const snap = await getDocs(q);
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const normalized = docs.map((d) =>
          d.date && d.date.toDate
            ? { ...d, date: d.date.toDate().toISOString() }
            : d
        );
        setEvents(normalized);
      } catch (e) {
        console.error("Failed to load events:", e);
      } finally {
        setLoadingEvents(false);
      }
    }
    loadEvents();
  }, []);

  // Weather
  useEffect(() => {
    async function fetchWeatherByLocation(lat, lon) {
      try {
        setErr("");
        const res = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
        );
        setWeather(res.data);
      } catch {
        setErr("Could not fetch weather");
        setWeather(null);
      }
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          fetchWeatherByLocation(pos.coords.latitude, pos.coords.longitude),
        () => setErr("Allow location to auto-detect weather.")
      );
    } else setErr("Geolocation not supported");
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const isUpcoming = (isoDate) => new Date(isoDate) >= new Date();

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

 // 👇 Replace only your theme-related classes part with this 👇

// Theme classes
const isDark = theme === "dark";

// Background: Soft black-gray gradient (no harsh contrast)
const bgClass = isDark
  ? "bg-gradient-to-br from-[#0b0b0f] via-[#111216] to-[#1b1c20]"
  : "bg-gradient-to-br from-white via-gray-100 to-gray-300";

// Text color: Smooth white with slight gray tone (eye-friendly)
const textClass = isDark ? "text-[#e5e5e5]" : "text-gray-900";

// Cards: Deep translucent gray background with soft borders and glow
const cardClass = isDark
  ? "bg-[#1d1f24]/80 border-[#2e3035] text-[#e5e5e5]"
  : "bg-white border-gray-300 text-gray-900";

// Blur + Shadow effect: softer glow for dark mode
const blurCard = isDark
  ? "backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.6)]"
  : "backdrop-blur-sm shadow-lg";


  return (
    <div
      className={`min-h-screen ${bgClass} ${textClass} p-6 flex flex-col transition-all duration-700`}
    >
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-10">
          <div className="flex justify-between items-center w-full md:w-auto">
            <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-md">
              Event Reminder
            </h1>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`ml-4 p-2 rounded-full transition-all duration-500 ${
                isDark
                  ? "bg-white/20 hover:bg-white/40 text-yellow-300"
                  : "bg-gray-200 hover:bg-gray-300 text-gray-700"
              }`}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? (
                <MdLightMode className="text-2xl" />
              ) : (
                <MdDarkMode className="text-2xl" />
              )}
            </button>
          </div>

          {user && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`${cardClass} ${blurCard} rounded-2xl px-5 py-3 flex flex-col items-end min-w-[180px]`}
            >
              <div className="text-sm opacity-85">Signed in as</div>
              <div className="text-sm font-semibold break-words">
                {user.email}
              </div>
              <button
                onClick={handleLogout}
                className="mt-2 w-full bg-red-500 hover:bg-red-600 text-white text-sm py-1 rounded-md transition-colors duration-300"
              >
                Logout
              </button>
            </motion.div>
          )}
        </div>

        {/* Widgets + Dashboard Section */}
        <div className="flex flex-col md:flex-row justify-center gap-6 mb-10">
          {/* Combined Widget */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className={`${cardClass} ${blurCard} rounded-2xl p-6 flex flex-col justify-between items-center gap-6 md:w-1/2 border`}
          >
            {/* Time */}
            <div className="flex items-center gap-3">
              <FaClock className="text-3xl" />
              <div>
                <div className="text-sm opacity-90">Current Time</div>
                <div className="text-lg font-mono">{time}</div>
              </div>
            </div>

            {/* Weather */}
            <div className="flex items-center gap-3">
              {weather ? (
                <>
                  <WiDaySunny
                    className={`text-4xl ${
                      isDark ? "text-yellow-300" : "text-orange-500"
                    } animate-pulse`}
                  />
                  <div>
                    <div className="text-sm opacity-80">{weather.name}</div>
                    <div className="text-lg font-semibold">
                      {Math.round(weather.main.temp)}°C
                    </div>
                    <div className="text-sm">{weather.weather[0].main}</div>
                  </div>
                </>
              ) : (
                <div className="text-xs text-red-400">
                  {err || "Loading weather..."}
                </div>
              )}
            </div>
          </motion.div>

          {/* Dashboard Card */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`${cardClass} ${blurCard} p-6 rounded-2xl cursor-pointer md:w-1/2 text-center border`}
          >
            <Link href="/dashboard" className="block">
              <h2 className="text-2xl font-bold mb-2">Go to Dashboard</h2>
              <p className="opacity-90 text-sm">
                View all events, totals, and manage your schedule
                professionally.
              </p>
            </Link>
          </motion.div>
        </div>

        {/* Upcoming Events */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 flex-1 mb-10">
          {loadingEvents ? (
            <div className="text-center py-16 opacity-80 col-span-full min-h-[200px]">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="text-center col-span-full opacity-80 min-h-[200px]">
              No events yet. Add events in Firestore.
            </div>
          ) : (
            events.map((ev, idx) => (
              <motion.div
                key={ev.id || idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`${cardClass} ${blurCard} rounded-2xl overflow-hidden cursor-pointer flex flex-col min-h-[320px] border hover:shadow-xl transition-shadow duration-300`}
              >
                <div className="h-48 w-full">
                  <img
                    src={
                      ev.image ||
                      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
                    }
                    alt={ev.title || "Event"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold break-words">
                      {ev.title || "Untitled"}
                    </h3>
                    <p className="text-sm opacity-80 break-words">
                      {ev.date
                        ? new Date(ev.date).toLocaleString()
                        : "No date"}
                    </p>
                  </div>
                  <div className="mt-3 flex justify-between items-center">
                    {isUpcoming(ev.date) ? (
                      <span className="inline-block bg-green-500/90 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        Upcoming
                      </span>
                    ) : (
                      <span className="inline-block bg-gray-400/70 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold line-through">
                        Completed
                      </span>
                    )}
                    <p className="text-sm opacity-80">Tap to view / edit</p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
