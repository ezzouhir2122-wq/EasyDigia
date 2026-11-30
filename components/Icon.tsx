import {
  Bell, Bot, Brain, Building2, CalendarDays, ChartColumn, CircleCheck, CircleHelp, ClipboardList, Clock,
  File, FileText, Gem, Gift, Globe, GraduationCap, Handshake, HardHat, Hospital, House, Lightbulb, Link,
  Map, MapPin, MessageCircle, Package, Phone, Pill, Receipt, RefreshCw, Rocket, Scale, Scissors, Search,
  Settings, ShoppingCart, Smartphone, Sparkles, SquareParking, Star, Target, TrendingDown, TrendingUp,
  Trophy, Truck, UserRound, Users, UtensilsCrossed, Wallet, Zap, Mail, Compass, Download, Lock, PenLine, type LucideIcon,
} from "lucide-react";

// Content (messages/*.json, config/*.ts) keeps emojis as icon keys; this maps them to one consistent icon set.
const ICONS: Record<string, LucideIcon> = {
  "📊": ChartColumn, "🤖": Bot, "🔔": Bell, "⚙️": Settings, "📋": ClipboardList, "📈": TrendingUp,
  "🔄": RefreshCw, "📅": CalendarDays, "💬": MessageCircle, "🎯": Target, "🎓": GraduationCap, "🧠": Brain,
  "🛒": ShoppingCart, "🗺️": Map, "👥": Users, "🏠": House, "⭐": Star, "❓": CircleHelp, "🧾": Receipt,
  "🧑‍💼": UserRound, "🤝": Handshake, "🚚": Truck, "🚀": Rocket, "🕐": Clock, "🔗": Link, "🔍": Search,
  "📱": Smartphone, "📦": Package, "📞": Phone, "📝": FileText, "📍": MapPin, "📉": TrendingDown, "📄": File,
  "💰": Wallet, "💡": Lightbulb, "💎": Gem, "💊": Pill, "💈": Scissors, "🏥": Hospital, "🏢": Building2,
  "🏗️": HardHat, "🏆": Trophy, "🎁": Gift, "🍽️": UtensilsCrossed, "🌐": Globe, "🅿️": SquareParking,
  "✨": Sparkles, "✅": CircleCheck, "⚡": Zap, "⚖️": Scale, "✉️": Mail, "📩": Mail, "📬": Mail,
  "🧭": Compass, "📥": Download, "🔒": Lock, "✏️": PenLine,
};

// Decorative: always next to a text label, so hidden from screen readers.
export function Icon({ name, className = "h-[1em] w-[1em]" }: { name: string; className?: string }) {
  const Cmp = ICONS[name];
  if (!Cmp) return <span aria-hidden="true">{name}</span>; // unknown key: keep the emoji rather than show nothing
  return <Cmp className={`inline-block ${className}`} strokeWidth={1.75} aria-hidden="true" />;
}
