export const OUTFITS = [
  { id: "hoodie", label: "Signature hoodie", image: "/buddy/buddy-hoodie.png" },
  { id: "casual", label: "Striped shirt + blue jeans", image: "/buddy/buddy-casual.png" },
  { id: "night", label: "Night pajamas", image: "/buddy/buddy-night.png" },
];

export const ACTIONS = [
  { id: "wave", message: "Hey! Glad you're here! 👋" },
  { id: "walk", message: "Off for a little adventure! 🚶" },
  { id: "dance", message: "A tiny celebration, just for you! 🎉" },
  { id: "bounce", message: "Your money goals are cheering you on! ✨" },
  { id: "sleep", message: "Just a little power nap… 😴" },
];

export function nextOutfit(current: number) {
  return (current + 1) % OUTFITS.length;
}

export function buddySize(width: number) {
  return width <= 600 ? { width: 156, height: 278 } : { width: 184, height: 320 };
}

export function clampPosition(position: { x: number; y: number }, width: number, height: number) {
  const size = buddySize(width);
  return {
    x: Math.max(8, Math.min(position.x, Math.max(8, width - size.width - 8))),
    y: Math.max(8, Math.min(position.y, Math.max(8, height - size.height - 8))),
  };
}

export function roamPosition(width: number, height: number, random = Math.random) {
  const size = buddySize(width);
  return clampPosition({
    x: 8 + random() * Math.max(0, width - size.width - 16),
    y: 8 + random() * Math.max(0, height - size.height - 16),
  }, width, height);
}

export function buddyReply(text: string, name: string, spentToday: number) {
  const query = text.toLowerCase();
  if (/\b(hi|hello|hey)\b/.test(query)) return `Hey ${name}! I'm happy to keep you company. 👋`;
  if (/spend|budget|money/.test(query)) {
    return `You've spent ${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(spentToday)} today. Every mindful choice counts! ✨`;
  }
  if (/sad|tired|stress|lonely/.test(query)) return "I'm here with you. Take a breath — one small step is enough today. 💛";
  if (/thank|love|happy/.test(query)) return "You made my day! Here's a happy dance for you. 🎉";
  return `I'm cheering you on, ${name}! Shall we dance, take a walk, or try a new shirt? ✨`;
}