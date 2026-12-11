// Mobile-first: import ONLY the icons the site actually renders.
// `createIcons({ icons })` with the full lucide set shipped a 593 KB
// (78 KB gzip) chunk to every phone. This list = every data-lucide name
// in the HTML shells, JS templates, and data files (icon: '...' fields).
// If you add a new data-lucide="name" anywhere, add its PascalCase export
// here or the icon renders blank.
import {
  createIcons,
  Anchor, ArrowRight, ArrowUpRight, Award, BadgeDollarSign, BarChart3,
  Briefcase, Cake, Camera, Car, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, ChevronUp, Clock, Compass, Copy, Download,
  ExternalLink, FileSignature, FlaskConical, Heart, LifeBuoy, Mail, MapPin,
  Menu, MessageCircle, MessageSquarePlus, Minus, Music, Palette, Pause,
  Phone, Play, Plus, RefreshCw, Search, ShieldCheck, Smartphone, Sparkles,
  Star, Sun, Trash2, Users, Utensils, Waves, Wrench, X,
} from 'lucide';

const icons = {
  Anchor, ArrowRight, ArrowUpRight, Award, BadgeDollarSign, BarChart3,
  Briefcase, Cake, Camera, Car, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, ChevronUp, Clock, Compass, Copy, Download,
  ExternalLink, FileSignature, FlaskConical, Heart, LifeBuoy, Mail, MapPin,
  Menu, MessageCircle, MessageSquarePlus, Minus, Music, Palette, Pause,
  Phone, Play, Plus, RefreshCw, Search, ShieldCheck, Smartphone, Sparkles,
  Star, Sun, Trash2, Users, Utensils, Waves, Wrench, X,
};

export function refreshIcons() {
  createIcons({ icons });
}
