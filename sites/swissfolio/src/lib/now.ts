import data from "@now";

export type NowProject = { title: string; text: string; url?: string };

export type Now = {
  /** Date of the last update, as YYYY-MM-DD. */
  updated: string;
  focus: string;
  goals: string[];
  projects: NowProject[];
  featured?: { title: string; url: string };
};

export const now: Now = data;

/** After this many days without an update, the page notes that it may be out of date. */
export const staleAfterDays = 183;

const updated = new Date(`${now.updated}T00:00:00Z`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(now.updated) || Number.isNaN(updated.getTime())) {
  throw new Error(`profile/now.json: "updated" must be a date like 2026-12-17, not ${JSON.stringify(now.updated)}.`);
}

export const updatedLabel = updated.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
