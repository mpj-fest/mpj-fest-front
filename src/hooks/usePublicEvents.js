import { useEffect, useState } from "react";
import { eventApi } from "@/features/event/api/eventApi";
import { retryAfterSeconds } from "@/features/voting/rateLimit";

export default function usePublicEvents(festivalId = "all") {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await eventApi.getAll(festivalId);
      setEvents(res.data || []);
      setCooldownUntil(0);
      setCooldownSeconds(0);
    } catch (err) {
      const status = err?.response?.status ?? null;
      setError({
        status,
        message: err?.response?.data?.message || "Daftar lomba belum dapat dimuat.",
      });
      if (status === 429) {
        const cooldown = retryAfterSeconds(err);
        setCooldownUntil(Date.now() + cooldown * 1000);
        setCooldownSeconds(cooldown);
      } else {
        setCooldownUntil(0);
        setCooldownSeconds(0);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [festivalId]);

  useEffect(() => {
    if (!cooldownUntil) return undefined;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownSeconds(remaining);
      if (remaining === 0) setCooldownUntil(0);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  return { events, loading, error, cooldownSeconds, refetch: fetchEvents };
}
