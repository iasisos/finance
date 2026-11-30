import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
export default async function handler(req, res) {
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).send("Unauthorized");
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return res.status(500).send("VAPID keys are not configured");
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const db = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const [{ data: subscriptions }, { data: rows }] = await Promise.all([
    db.from("push_subscriptions").select("user_id,subscription"),
    db.from("finance_data").select("user_id,data")
  ]);
  const byUser = new Map((rows || []).map(r => [r.user_id, r.data || {}]));
  const sent = [];
  for (const item of subscriptions || []) {
    const data = byUser.get(item.user_id) || {};
    const settings = data.notificationSettings || {};
    if (settings.dailyReminder === false) continue;
    const tx = (data.transactions || []).filter(t => {
      const d = new Date(t.date), now = new Date();
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    const spent = tx.reduce((s,t) => s + Number(t.amount || 0), 0);
    const income = Number(data.salary || 0) + Number(data.extraIncome || 0);
    const budget = Math.max(0, income - Number(data.savingsGoal || 0) - Number(data.fixedExpenses || 0));
    const pct = budget > 0 ? spent / budget * 100 : 0;
    const body = pct >= 100 ? `You've used ${Math.round(pct)}% of your planned monthly budget. Review your spending.` :
      pct >= 80 ? `You've used ${Math.round(pct)}% of your planned monthly budget. Keep an eye on it.` :
      "Take a moment to record today's spending and check your daily budget.";
    try {
      await webpush.sendNotification(item.subscription, JSON.stringify({ title: "MyFinance check-in", body, url: "/", tag: "daily-budget" }));
      sent.push(item.user_id);
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.from("push_subscriptions").delete().eq("user_id", item.user_id);
    }
  }
  return res.status(200).json({ ok: true, notificationsSent: sent.length });
}