import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import { PLACES, type Place } from "../data/places";

export interface Review {
  id: string;
  place_id: string;
  user_id?: string | null;
  author: string;
  avatar_url?: string | null;
  rating: number;
  text: string;
  created_at: string;
}

export interface ReviewHeart {
  id: string;
  review_id: string;
  user_id: string;
}

interface NewReview {
  author: string;
  rating: number;
  text: string;
}

interface AppContextValue {
  user: User | null;
  savedIds: string[];
  reviews: Review[];
  reviewHearts: ReviewHeart[];
  loading: boolean;
  toast: string;
  showToast: (msg: string) => void;
  toggleSave: (id: string, name: string) => Promise<void>;
  addReview: (placeId: string, review: NewReview) => Promise<void>;
  toggleHeart: (reviewId: string) => Promise<void>;
  getReviewsFor: (placeId: string) => Review[];
  getHeartsForReview: (reviewId: string) => ReviewHeart[];
  getPlaceRating: (place: Place) => { avg: number; count: number };
  refresh: () => Promise<void>;
  PLACES: Place[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewHearts, setReviewHearts] = useState<ReviewHeart[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);

  const loadData = useCallback(async (currentUser: User | null) => {
    setLoading(true);

    const [reviewsRes, heartsRes] = await Promise.all([
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("review_hearts").select("*"),
    ]);

    if (reviewsRes.error) console.error("reviews:", reviewsRes.error.message);
    if (heartsRes.error) console.error("review_hearts:", heartsRes.error.message);

    setReviews((reviewsRes.data ?? []) as Review[]);
    setReviewHearts((heartsRes.data ?? []) as ReviewHeart[]);

    if (currentUser) {
      const savedRes = await supabase
        .from("saved_places")
        .select("place_id")
        .eq("user_id", currentUser.id);

      if (savedRes.error) console.error("saved_places:", savedRes.error.message);
      setSavedIds((savedRes.data ?? []).map((r) => r.place_id as string));
    } else {
      setSavedIds([]);
    }

    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const freshUser = data?.user ?? null;

    if (freshUser) setUser(freshUser);
    await loadData(freshUser);
  }, [loadData]);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      loadData(sessionUser);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      loadData(sessionUser);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadData]);

  const toggleSave = useCallback(
    async (id: string, name: string) => {
      if (!user) {
        showToast("Sign in to save places");
        return;
      }

      const isSaved = savedIds.includes(id);

      if (isSaved) {
        const { error } = await supabase
          .from("saved_places")
          .delete()
          .eq("user_id", user.id)
          .eq("place_id", id);

        if (error) {
          console.error("remove saved:", error);
          return showToast(`Remove failed: ${error.message}`);
        }

        setSavedIds((prev) => prev.filter((x) => x !== id));
        showToast(`Removed ${name}`);
      } else {
        const { error } = await supabase
          .from("saved_places")
          .insert({ user_id: user.id, place_id: id });

        if (error) {
          console.error("insert saved:", error);
          return showToast(`Save failed: ${error.message}`);
        }

        setSavedIds((prev) => [...prev, id]);
        showToast(`Saved ${name} ⭐`);
      }
    },
    [user, savedIds, showToast]
  );

  const addReview = useCallback(
    async (placeId: string, { author, rating, text }: NewReview) => {
      const metadataName = (
        user?.user_metadata?.full_name as string | undefined
      )?.trim();
      const emailName = user?.email?.split("@")[0];
      const metadataAvatar =
        (user?.user_metadata?.avatar_url as string | undefined) || "";

      const payload = {
        place_id: placeId,
        user_id: user?.id ?? null,
        author: metadataName || emailName || author.trim() || "Guest",
        avatar_url: metadataAvatar,
        rating,
        text: text.trim(),
      };

      const { data, error } = await supabase
        .from("reviews")
        .insert(payload)
        .select()
        .single();

      if (error || !data) {
        console.error("addReview:", error);
        return showToast(
          error?.message
            ? `Review failed: ${error.message}`
            : "Could not post review ✗"
        );
      }

      setReviews((prev) => [data as Review, ...prev]);
      showToast("Review posted ✓");
    },
    [user, showToast]
  );

  const toggleHeart = useCallback(
    async (reviewId: string) => {
      if (!user) {
        showToast("Sign in to heart reviews");
        return;
      }

      const existing = reviewHearts.find(
        (h) => h.review_id === reviewId && h.user_id === user.id
      );

      if (existing) {
        const { error } = await supabase
          .from("review_hearts")
          .delete()
          .eq("id", existing.id);

        if (error) {
          console.error("unheart error:", error);
          return showToast(`Unheart failed: ${error.message}`);
        }

        setReviewHearts((prev) => prev.filter((h) => h.id !== existing.id));
      } else {
        const { data, error } = await supabase
          .from("review_hearts")
          .insert({ review_id: reviewId, user_id: user.id })
          .select()
          .single();

        if (error || !data) {
          console.error("heart error:", error);
          return showToast(
            error?.message ? `Heart failed: ${error.message}` : "Could not heart review"
          );
        }

        setReviewHearts((prev) => [...prev, data as ReviewHeart]);
      }
    },
    [user, reviewHearts, showToast]
  );

  const getReviewsFor = useCallback(
    (placeId: string) => reviews.filter((r) => r.place_id === placeId),
    [reviews]
  );

  const getHeartsForReview = useCallback(
    (reviewId: string) => reviewHearts.filter((h) => h.review_id === reviewId),
    [reviewHearts]
  );

  const getPlaceRating = useCallback(
    (_place: Place) => {
      const list = reviews.filter((r) => r.place_id === _place.id);
      if (!list.length) return { avg: 0, count: 0 };

      const avg = list.reduce((sum, r) => sum + Number(r.rating), 0) / list.length;
      return { avg, count: list.length };
    },
    [reviews]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      savedIds,
      reviews,
      reviewHearts,
      loading,
      toast,
      showToast,
      toggleSave,
      addReview,
      toggleHeart,
      getReviewsFor,
      getHeartsForReview,
      getPlaceRating,
      refresh,
      PLACES,
    }),
    [
      user,
      savedIds,
      reviews,
      reviewHearts,
      loading,
      toast,
      showToast,
      toggleSave,
      addReview,
      toggleHeart,
      getReviewsFor,
      getHeartsForReview,
      getPlaceRating,
      refresh,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}