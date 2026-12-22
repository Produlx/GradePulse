import { createClient } from "@supabase/supabase-js";
import type { Attempt } from "./main";
const url = "https://coudehohrhqicnqzfagm.supabase.co";
const apikey = "sb_publishable_gB5W3FONqv4JZgz7n7Bkmw_b0v1RFLO";
// This is the browser publishable key. Postgres RLS enforces account ownership.
export const db = createClient(url, apikey, {
  auth: { flowType: "pkce", detectSessionInUrl: false },
});
export async function googleAvailable() {
  const response = await fetch(url + "/auth/v1/settings", {
    headers: { apikey },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  return (await response.json()).external?.google === true;
}
const pending = "gp.oauth.attempt";
export async function login(result?: Attempt) {
  if (result) sessionStorage.setItem(pending, JSON.stringify(result));
  else sessionStorage.removeItem(pending);
  const { error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: location.origin + "/",
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw error;
}
export async function put(user: string, a: Attempt) {
  const { error } = await db
    .from("attempts")
    .insert({ owner: user, stamp: a.date, result: a });
  if (error && error.code !== "23505") throw error;
}
export async function remove(user: string, date: number) {
  const { error } = await db
    .from("attempts")
    .delete()
    .eq("owner", user)
    .eq("stamp", date);
  if (error) throw error;
}
export async function readAll(user: string) {
  const results: Attempt[] = [];
  for (;;) {
    let q = db
      .from("attempts")
      .select("result,stamp")
      .eq("owner", user)
      .order("stamp", { ascending: false })
      .limit(250);
    if (results.length) q = q.lt("stamp", results.at(-1)!.date);
    const { data, error } = await q;
    if (error) throw error;
    results.push(...data.map((x) => ({ ...x.result, date: x.stamp })));
    if (data.length < 250) return results;
  }
}
export async function start() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const draft = sessionStorage.getItem(pending);
  if (code || params.has("error"))
    window.history.replaceState({}, "", location.pathname);
  if (params.has("error")) throw Error("Cancelled");
  if (code) {
    const { data, error } = await db.auth.exchangeCodeForSession(code);
    if (error || !data.user) throw error;
    if (draft) {
      await put(data.user.id, JSON.parse(draft));
      sessionStorage.removeItem(pending);
    }
    return { user: data.user.id, returning: true };
  }
  return {
    user: (await db.auth.getSession()).data.session?.user.id ?? "",
    returning: false,
  };
}
export function recover() {
  const draft = sessionStorage.getItem(pending);
  return draft ? (JSON.parse(draft) as Attempt) : null;
}
