import {
  createIcons, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, MapPin, Menu, MessageCircle, Navigation, PartyPopper,
  Phone, Play, Plus, Send, ShieldCheck, Snowflake, Sparkles, Sun, TreePalm, Users, Utensils, Volleyball, Waves, X, Mail, Sailboat, Map,
  Landmark, Umbrella, Mountain, CalendarHeart, UtensilsCrossed, Coffee, IceCreamCone, CookingPot, Store, Pill, Banknote, Ship, Hamburger,
  ShoppingBag, Hospital, Fuel, LocateFixed, Route, Search, MapPinned, Clock3, ExternalLink, Crosshair, LoaderCircle, Lightbulb, Info,
  MapPinPlus, Star, Bike, Wallet, Heart, Compass,
} from 'lucide';

const ICONS = {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, MapPin, Menu, MessageCircle, Navigation, PartyPopper, Phone, Play, Plus,
  Send, ShieldCheck, Snowflake, Sparkles, Sun, TreePalm, Users, Utensils, Volleyball, Waves, X, Mail, Sailboat, Map, Landmark, Umbrella,
  Mountain, CalendarHeart, UtensilsCrossed, Coffee, IceCreamCone, CookingPot, Store, Pill, Banknote, Ship, Hamburger, ShoppingBag, Hospital,
  Fuel, LocateFixed, Route, Search, MapPinned, Clock3, ExternalLink, Crosshair, LoaderCircle, Lightbulb, Info, MapPinPlus, Star, Bike,
  Wallet, Heart, Compass,
};

export const renderIcons = (root = document) => createIcons({ icons: ICONS, attrs: { 'aria-hidden': 'true' }, root });
