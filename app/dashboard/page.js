"use client";

import { useState, useEffect } from "react";
import { auth, db } from "../firebase/config";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { MdDarkMode, MdLightMode } from "react-icons/md";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // totals
  const [totalEvents, setTotalEvents] = useState(0);
  const [activeEvents, setActiveEvents] = useState(0);
  const [completedEvents, setCompletedEvents] = useState(0);

  // filters
  const [filter, setFilter] = useState("all");

  // create event form
  const [showForm, setShowForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    image: "",
  });

  // 🌙 Theme
  const [theme, setTheme] = useState("dark");
  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const isDark = theme === "dark";

  // 🎨 Eye-friendly color classes
  const bgClass = isDark
    ? "bg-gradient-to-br from-[#0b0b0f] via-[#121316] to-[#1a1b1f]"
    : "bg-gradient-to-br from-white via-gray-100 to-gray-300";
  const textClass = isDark ? "text-[#eaeaea]" : "text-gray-900";
  const cardClass = isDark
    ? "bg-[#1d1f24]/80 border border-[#2e3035] text-[#eaeaea]"
    : "bg-white text-gray-900 border border-gray-300";
  const blurCard = isDark
    ? "backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.6)]"
    : "backdrop-blur-sm shadow-lg";

  // Auth guard
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [router]);

  // fetch events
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
      } catch (e) {
        console.error("Failed to fetch events", e);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  // totals
  useEffect(() => {
    const total = events.length;
    const active = events.filter((e) => new Date(e.date) >= new Date()).length;
    const completed = total - active;
    setTotalEvents(total);
    setActiveEvents(active);
    setCompletedEvents(completed);
  }, [events]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  // create new event
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) return;

    try {
      await addDoc(collection(db, "events"), {
        title: newEvent.title,
        date: new Date(newEvent.date),
        image: newEvent.image || "",
        createdAt: serverTimestamp(),
      });
      setNewEvent({ title: "", date: "", image: "" });
      setShowForm(false);

      const snap = await getDocs(query(collection(db, "events"), orderBy("date", "asc")));
      const docs = snap.docs.map((d) => {
        if (d.data().date && d.data().date.toDate) {
          return { id: d.id, ...d.data(), date: d.data().date.toDate().toISOString() };
        }
        return { id: d.id, ...d.data() };
      });
      setEvents(docs);
    } catch (e) {
      console.error("Failed to create event", e);
    }
  };

  // filters
  const filteredEvents = events.filter((ev) => {
    if (filter === "all") return true;
    if (filter === "active") return new Date(ev.date) >= new Date();
    if (filter === "completed") return new Date(ev.date) < new Date();
  });

  const formatDate = (date) => {
    if (!date) return "";
    if (typeof window === "undefined") return "";
    return new Date(date).toLocaleString();
  };

  const isUpcoming = (date) => new Date(date) >= new Date();

  return (
    <div
      className={`min-h-screen p-6 transition-all duration-700 ${bgClass} ${textClass}`}
    >
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold drop-shadow-lg">Dashboard</h1>

          <div className="flex items-center gap-3">
            {/* 🌗 Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-all duration-500 ${
                isDark
                  ? "bg-white/10 hover:bg-white/20 text-yellow-300"
                  : "bg-gray-200 hover:bg-gray-300 text-gray-800"
              }`}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? (
                <MdLightMode className="text-2xl" />
              ) : (
                <MdDarkMode className="text-2xl" />
              )}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md text-white font-medium shadow-md"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Totals */}
        <div className="flex flex-wrap gap-4 mb-6">
          {[["Total Events", totalEvents], ["Active Events", activeEvents], ["Completed", completedEvents]].map(
            ([label, value], i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className={`${cardClass} ${blurCard} rounded-2xl px-6 py-4 w-40 text-center`}
              >
                <div className="text-sm opacity-80">{label}</div>
                <div className="text-2xl font-bold">{value}</div>
              </motion.div>
            )
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-4 mb-4">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                filter === f
                  ? "bg-indigo-500 text-white"
                  : isDark
                  ? "bg-white/10 hover:bg-white/20"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* View Reminders */}
        <button
          onClick={() => router.push("/reminder")}
          className="mb-6 bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-md shadow-md text-black font-semibold transition-all hover:scale-105"
        >
          View Reminders
        </button>

        {/* Create Event Button */}
        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="mb-4 bg-green-500 hover:bg-green-600 px-4 py-2 rounded-md text-white font-medium"
        >
          {showForm ? "Close Form" : "Create New Event"}
        </button>

        {/* Create Event Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              onSubmit={handleCreateEvent}
              className={`${cardClass} ${blurCard} p-6 rounded-2xl mb-6 flex flex-col gap-3 max-w-md`}
            >
              <input
                type="text"
                placeholder="Event Title"
                value={newEvent.title}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, title: e.target.value })
                }
                className="px-3 py-2 rounded-md text-black"
                required
              />
              <input
                type="datetime-local"
                value={newEvent.date}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, date: e.target.value })
                }
                className="px-3 py-2 rounded-md text-black"
                required
              />
              <input
                type="text"
                placeholder="Image URL (optional)"
                value={newEvent.image}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, image: e.target.value })
                }
                className="px-3 py-2 rounded-md text-black"
              />
              <button
                type="submit"
                className="bg-indigo-500 hover:bg-indigo-600 px-4 py-2 rounded-md text-white font-semibold"
              >
                Add Event
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Event List */}
        {loading ? (
          <div className="text-center py-12 opacity-80">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-12 opacity-80">No events found</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev, idx) => (
              <motion.div
                key={ev.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                whileHover={{ scale: 1.03 }}
                className={`${cardClass} ${blurCard} rounded-2xl overflow-hidden shadow-md cursor-pointer`}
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
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{ev.title}</h3>
                      <p className="text-sm opacity-80">{formatDate(ev.date)}</p>
                    </div>
                    <div>
                      {isUpcoming(ev.date) ? (
                        <span className="inline-block bg-green-500/90 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          Active
                        </span>
                      ) : (
                        <span className="inline-block bg-gray-400/70 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold line-through">
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
