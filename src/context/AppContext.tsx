import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../lib/supabaseClient";
import {
  PLACES as STATIC_PLACES,
  type Place,
} from "../data/places";

export interface Review {
  id: string;
  place_id: string;
  user_id: string | null;
  author: string;
  avatar_url?: string | null;
  rating: number;
  text: string;
  created_at: string;
  admin_reply?: string | null;
}

export interface ReviewHeart {
  id: string;
  review_id: string;
  user_id: string;
}

export type PlaceInput = Omit<Partial<Place>, "id"> & {
  name: string;
  location: string;
  region: Place["region"];
  category: Place["category"];
  description: string;
  image: string;
  emoji: string;
};

interface AppContextValue {
  user: any;
  loading: boolean;
  toast: string;
  showToast: (msg: string) => void;
  refresh: () => Promise<void>;
  PLACES: Place[];
  reviews: Review[];
  reviewHearts: ReviewHeart[];
  savedIds: string[];
  toggleSave: (placeId: string, placeName?: string) => Promise<void>;
  getPlaceRating: (place: Place) => { avg: number; count: number };
  getReviewsFor: (placeId: string) => Review[];
  addReview: (
    placeId: string,
    data: { author: string; rating: number; text: string }
  ) => Promise<void>;
  toggleHeart: (reviewId: string) => Promise<void>;
  getHeartsForReview: (reviewId: string) => ReviewHeart[];
  addPlace: (data: PlaceInput) => Promise<void>;
  updatePlace: (id: string, data: PlaceInput) => Promise<void>;
  deletePlace: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [PLACES, setPlaces] = useState<Place[]>(STATIC_PLACES);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewHearts, setReviewHearts] = useState<ReviewHeart[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout((showToast as any)._t);
    (showToast as any)._t = window.setTimeout(() => setToast(""), 2800);
  }, []);

  const loadUserData = useCallback(async (uid: string) => {
    const [{ data: savedRows }, { data: heartRows }] = await Promise.all([
      supabase.from("saved_places").select("place_id").eq("user_id", uid),
      supabase.from("review_hearts").select("*"),
    ]);
    setSavedIds(
      (savedRows as { place_id: string }[] | null)?.map((r) => r.place_id) ?? []
    );
    setReviewHearts((heartRows as ReviewHeart[]) ?? []);
  }, []);

  const refresh = useCallback(async () => {
    const [
      { data: placeRows },
      { data: reviewRows },
      { data: heartRows },
      { data: profileRows },
    ] = await Promise.all([
      supabase.from("places").select("*").order("name"),
      supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("review_hearts").select("*"),
      supabase.from("profiles").select("id, full_name, avatar_url"),
    ]);

    if (placeRows && placeRows.length > 0) {
      setPlaces(placeRows as Place[]);
    } else {
      setPlaces(STATIC_PLACES);
    }

    const profileMap = new Map<
      string,
      { full_name?: string | null; avatar_url?: string | null }
    >();
    if (profileRows) {
      for (const p of profileRows as {
        id: string;
        full_name?: string | null;
        avatar_url?: string | null;
      }[]) {
        profileMap.set(p.id, p);
      }
    }

    const merged: Review[] = ((reviewRows as Review[]) ?? []).map((r) => {
      const prof = r.user_id ? profileMap.get(r.user_id) : undefined;
      return {
        ...r,
        author: (prof?.full_name || "").trim() || r.author,
        avatar_url: (prof?.avatar_url || "").trim() || r.avatar_url,
      };
    });

    setReviews(merged);
    setReviewHearts((heartRows as ReviewHeart[]) ?? []);

    const { data: sessionData } = await supabase.auth.getSession();
    const uid = sessionData.session?.user?.id;
    if (uid) {
      const { data: savedRows } = await supabase
        .from("saved_places")
        .select("place_id")
        .eq("user_id", uid);
      setSavedIds(
        (savedRows as { place_id: string }[] | null)?.map((r) => r.place_id) ??
          []
      );
    } else {
      setSavedIds([]);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user ?? null;
      if (!mounted) return;
      setUser(sessionUser);
      setLoading(false);

      await refresh();
      if (sessionUser) await loadUserData(sessionUser.id);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const nextUser = session?.user ?? null;
        setUser(nextUser);
        if (nextUser) {
          await loadUserData(nextUser.id);
          await refresh();
        } else {
          setSavedIds([]);
        }
      }
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [refresh, loadUserData]);

  const getReviewsFor = useCallback(
    (placeId: string) => reviews.filter((r) => r.place_id === placeId),
    [reviews]
  );

  const getPlaceRating = useCallback(
    (place: Place) => {
      const list = reviews.filter((r) => r.place_id === place.id);
      if (list.length === 0) return { avg: 0, count: 0 };
      const sum = list.reduce((acc, r) => acc + Number(r.rating || 0), 0);
      return { avg: sum / list.length, count: list.length };
    },
    [reviews]
  );

  const toggleSave = useCallback(
    async (placeId: string, placeName?: string) => {
      if (!user) {
        showToast("Sign in to save places");
        return;
      }

      const isSaved = savedIds.includes(placeId);

      if (isSaved) {
        const { error } = await supabase
          .from("saved_places")
          .delete()
          .eq("user_id", user.id)
          .eq("place_id", placeId);
        if (error) {
          showToast(`Unsave failed: ${error.message}`);
          return;
        }
        setSavedIds((prev) => prev.filter((id) => id !== placeId));
        showToast(`Removed ${placeName || "place"} from saved`);
      } else {
        const { error } = await supabase
          .from("saved_places")
          .insert({ user_id: user.id, place_id: placeId });
        if (error) {
          showToast(`Save failed: ${error.message}`);
          return;
        }
        setSavedIds((prev) => [...prev, placeId]);
        showToast(`Saved ${placeName || "place"} ♥`);
      }
    },
    [user, savedIds, showToast]
  );

  const addReview = useCallback(
    async (
      placeId: string,
      data: { author: string; rating: number; text: string }
    ) => {
      const authorName =
        data.author.trim() ||
        (user?.user_metadata?.full_name as string | undefined)?.trim() ||
        user?.email?.split("@")[0] ||
        "Guest";

      const avatarUrl =
        (user?.user_metadata?.avatar_url as string | undefined) || "";

      const { error } = await supabase.from("reviews").insert({
        place_id: placeId,
        user_id: user?.id ?? null,
        author: authorName,
        avatar_url: avatarUrl,
        rating: data.rating,
        text: data.text,
      });

      if (error) {
        showToast(`Review failed: ${error.message}`);
        return;
      }

      showToast("Review posted ✓");
      await refresh();
    },
    [user, showToast, refresh]
  );

  const getHeartsForReview = useCallback(
    (reviewId: string) => reviewHearts.filter((h) => h.review_id === reviewId),
    [reviewHearts]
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
          showToast(`Unheart failed: ${error.message}`);
          return;
        }
        setReviewHearts((prev) => prev.filter((h) => h.id !== existing.id));
      } else {
        const { data, error } = await supabase
          .from("review_hearts")
          .insert({ review_id: reviewId, user_id: user.id })
          .select()
          .single();
        if (error) {
          showToast(`Heart failed: ${error.message}`);
          return;
        }
        if (data) {
          setReviewHearts((prev) => [...prev, data as ReviewHeart]);
        }
      }
    },
    [user, reviewHearts, showToast]
  );

  const addPlace = useCallback(
    async (data: PlaceInput) => {
      const id = slugify(data.name) || `place-${Date.now()}`;
      const { error } = await supabase.from("places").insert({
        id,
        name: data.name,
        location: data.location,
        region: data.region,
        category: data.category,
        description: data.description,
        image: data.image || "",
        emoji: data.emoji || "🏞️",
      });
      if (error) {
        showToast(`Add place failed: ${error.message}`);
        return;
      }
      showToast(`Added ${data.name} ✓`);
      await refresh();
    },
    [showToast, refresh]
  );

  const updatePlace = useCallback(
    async (id: string, data: PlaceInput) => {
      const { error } = await supabase
        .from("places")
        .update({
          name: data.name,
          location: data.location,
          region: data.region,
          category: data.category,
          description: data.description,
          image: data.image || "",
          emoji: data.emoji || "🏞️",
        })
        .eq("id", id);
      if (error) {
        showToast(`Update place failed: ${error.message}`);
        return;
      }
      showToast(`Updated ${data.name} ✓`);
      await refresh();
    },
    [showToast, refresh]
  );

  const deletePlace = useCallback(
    async (id: string) => {
      const { error } = await supabase.from("places").delete().eq("id", id);
      if (error) {
        showToast(`Delete place failed: ${error.message}`);
        return;
      }
      showToast("Place deleted ✓");
      await refresh();
    },
    [showToast, refresh]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      loading,
      toast,
      showToast,
      refresh,
      PLACES,
      reviews,
      reviewHearts,
      savedIds,
      toggleSave,
      getPlaceRating,
      getReviewsFor,
      addReview,
      toggleHeart,
      getHeartsForReview,
      addPlace,
      updatePlace,
      deletePlace,
    }),
    [
      user,
      loading,
      toast,
      showToast,
      refresh,
      PLACES,
      reviews,
      reviewHearts,
      savedIds,
      toggleSave,
      getPlaceRating,
      getReviewsFor,
      addReview,
      toggleHeart,
      getHeartsForReview,
      addPlace,
      updatePlace,
      deletePlace,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}