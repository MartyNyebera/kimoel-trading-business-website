import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  STAT_FIELDS,
  useSiteSettings,
  useUpdateSiteSettings,
} from "@/hooks/useSiteSettings";

// Editor for the homepage "Our Projects" stats (Completed Projects, etc.).
const SiteStatsForm = () => {
  const { data: settings, isLoading, isError } = useSiteSettings();
  const updateSettings = useUpdateSiteSettings();

  const [values, setValues] = useState<Record<string, string>>({});

  // Load current values into local state once fetched.
  useEffect(() => {
    if (!settings) return;
    const initial: Record<string, string> = {};
    STAT_FIELDS.forEach((f) => {
      initial[f.key] = settings[f.key] ?? f.fallback;
    });
    setValues(initial);
  }, [settings]);

  const onSave = async () => {
    try {
      await updateSettings.mutateAsync(
        STAT_FIELDS.map((f) => ({
          key: f.key,
          value: (values[f.key] ?? "").trim() || f.fallback,
        }))
      );
      toast.success("Homepage stats updated.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save stats."
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
      <h2 className="text-lg font-semibold text-brand-blue-dark mb-1">
        Homepage Stats
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        The numbers shown in the "Our Projects" section on the homepage.
      </p>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STAT_FIELDS.map((f) => (
            <Skeleton key={f.key} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-gray-500">
          Couldn't load stats. Make sure the site_settings table exists in
          Supabase.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STAT_FIELDS.map((f) => (
              <div key={f.key}>
                <Label className="font-semibold text-gray-700">
                  {f.label}
                </Label>
                <Input
                  className="mt-1"
                  value={values[f.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                  }
                  placeholder={f.fallback}
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button
              onClick={onSave}
              disabled={updateSettings.isPending}
              className="bg-brand-blue-primary hover:bg-brand-blue-primary/90 text-white"
            >
              {updateSettings.isPending ? "Saving..." : "Save Stats"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default SiteStatsForm;
