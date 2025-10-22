"use client";

import { useEffect, useState } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { motion } from "framer-motion";

export default function ReminderPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false); // 🌙 Theme toggle state

  // request notification permission
  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      let permission = Notification.permission;
      if (permission !== "granted") {
        permission = await Notification.requestPermission();
      }
      return permission === "granted";
    }
    return false;
  };

  // fetch events from Firestore
  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        const q = query(collection(db, "events"), orderBy("date", "asc"));
        const snap = await getDocs(q);
        const docs = snap.docs.map((d) => {
          if (d.data().date && d.data().date.toDate) {
            return {
              id: d.id,
              ...d.data(),
              date: d.data().date.toDate().toISOString(),
            };
          }
          return { id: d.id, ...d.data() };
        });
        setEvents(docs);

        // trigger notifications
        const canNotify = await requestNotificationPermission();
        if (canNotify) {
          docs.forEach((event) => {
            const eventTime = new Date(event.date).getTime();
            const now = Date.now();
            const diff = eventTime - now;

            // 30 minutes before
            const thirtyMinutes = 30 * 60 * 1000;

            if (diff > 0 && diff <= thirtyMinutes) {
              new Notification("Upcoming Event", {
                body: `${event.title} starts at ${new Date(
                  event.date
                ).toLocaleTimeString()}`,
              });
            }
          });
        }
      } catch (e) {
        console.error("Failed to fetch events", e);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString();
  };

  return (
    <div
      className={`min-h-screen p-6 transition-all duration-500 ${
        darkMode
          ? "bg-[#0a0a0a] text-[#e5e5e5]" // 🌙 Soft dark theme
          : "bg-gradient-to-br from-purple-700 via-pink-600 to-red-500 text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header + Theme Toggle */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold drop-shadow-lg">Reminders</h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`px-4 py-2 rounded-md font-medium transition-all duration-300 ${
              darkMode
                ? "bg-gray-800 hover:bg-gray-700 text-white"
                : "bg-white/20 hover:bg-white/30 text-white"
            }`}
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 opacity-80">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 opacity-80">No upcoming events</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev, idx) => (
              <motion.div
                key={ev.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                whileHover={{ scale: 1.03 }}
                className={`rounded-2xl overflow-hidden shadow-md cursor-pointer transition-all duration-300 ${
                  darkMode
                    ? "bg-[#1a1a1a] hover:bg-[#222] text-[#f5f5f5]"
                    : "bg-white/10"
                }`}
              >
                <div className="h-48 w-full">
                  <img
                    src={
                      ev.image ||
                      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
                    }
                    alt={ev.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold">{ev.title}</h3>
                  <p className="text-sm opacity-80">{formatDate(ev.date)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
