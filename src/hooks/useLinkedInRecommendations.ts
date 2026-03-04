import { useState, useEffect } from "react";
import { LinkedinRecommendation } from "@/db/schema";

interface UseLinkedInRecommendationsReturn {
  recommendations: LinkedinRecommendation[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useLinkedInRecommendations(): UseLinkedInRecommendationsReturn {
  const [recommendations, setRecommendations] = useState<
    LinkedinRecommendation[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/linkedin-recommendations");

      if (!response.ok) {
        throw new Error("Failed to fetch recommendations");
      }

      const data = await response.json();
      setRecommendations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  return {
    recommendations,
    loading,
    error,
    refetch: fetchRecommendations,
  };
}
