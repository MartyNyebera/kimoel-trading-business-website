import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const SETTINGS_KEY = ["site_settings"] as const;

export type SiteSettings = Record<string, string>;

// The editable homepage stats, with their fallback defaults (used if Supabase
// isn't reachable or the row is missing, so the site always renders sensibly).
export const STAT_FIELDS = [
  { key: "completed_projects", label: "Completed Projects", fallback: "500+" },
  { key: "cities_served", label: "Cities Served", fallback: "50+" },
  { key: "years_experience", label: "Years Experience", fallback: "15+" },
] as const;

export function useSiteSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: async (): Promise<SiteSettings> => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("key,value");
      if (error) throw error;
      const map: SiteSettings = {};
      (data ?? []).forEach((row) => {
        map[row.key] = row.value;
      });
      return map;
    },
  });
}

export function useUpdateSiteSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entries: { key: string; value: string }[]) => {
      const { error } = await supabase
        .from("site_settings")
        .upsert(entries, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}
