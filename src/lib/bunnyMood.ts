export type BunnyMood = "happy" | "worried" | "annoyed" | "angry";

export function getAbsenceDays(lastVisitMs?: number): number {
  if (!lastVisitMs) return 0;
  const diff = Date.now() - lastVisitMs;
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function getBunnyMoodFromDays(days: number): BunnyMood {
  if (days >= 7) return "angry";
  if (days >= 4) return "annoyed";
  if (days >= 2) return "worried";
  return "happy";
}

export function getBunnyMoodMessage(mood: BunnyMood, lang: "ar" | "en"): string {
  if (lang === "ar") {
    switch (mood) {
      case "angry":
        return "الأرنب متعصب جداً! بقالك أسبوع مدخلتش تذاكر! 🔥";
      case "annoyed":
        return "الأرنب زعلان منك.. بقالك أيام غايب عن المنصة! 😠";
      case "worried":
        return "وحشتنا! الأرنب مستنيك تكمل محاضراتك 🥕";
      default:
        return "الأرنب مبسوط بالتزامك اليومي! ★";
    }
  }
  switch (mood) {
    case "angry":
      return "Bunny is FURIOUS! You haven't studied in 7+ days! 🔥";
    case "annoyed":
      return "Bunny is getting annoyed... Don't break your streak! 😠";
    case "worried":
      return "We missed you! Come back and finish your lesson 🥕";
    default:
      return "Bunny is super happy with your consistency! ★";
  }
}
