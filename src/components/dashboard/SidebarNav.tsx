import { 
  User, ShoppingBag, Calendar, CreditCard, FileText, Store, MessageSquare, Users,
  TrendingUp, BookOpen, Target, Newspaper, MessageCircle, Bot, Briefcase, Shield,
  LogOut, Package, Trophy, UserCog, IdCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SidebarNavProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  handleSignOut: () => void;
  profile?: any;
}

export const SidebarNav = ({ activeSection, setActiveSection, handleSignOut, profile }: SidebarNavProps) => {
  const menuItems = [
    { key: "overview", label: "Overview", icon: "🏠" },
    { key: "profile", label: "Profile", icon: "👤" },
    { key: "id-card", label: "ID Card", icon: "🪪" },
    { key: "leaderboard", label: "Leaderboard", icon: "🏆" },
    { key: "events", label: "Events & Clubs", icon: "🎉" },
    { key: "store", label: "Rewards Store", icon: "🛍️" },
    ...(profile?.role === 'admin' ? [{ key: "admin", label: "Admin Panel", icon: "🛡️" }] : []),
  ];

  const advancedFeatures = [
    { id: "progress", label: "Academic Progress", icon: TrendingUp },
    { id: "notes", label: "Notes & Planner", icon: BookOpen },
    { id: "gamification", label: "Achievements", icon: Target },
    { id: "news", label: "Campus News", icon: Newspaper },
    { id: "connect", label: "Peer Connect", icon: MessageCircle },
    { id: "ai", label: "AI Assistant", icon: Bot },
    { id: "career", label: "Career Hub", icon: Briefcase },
    { id: "vault", label: "Document Vault", icon: Shield },
  ];

  return (
    <ScrollArea className="h-full w-full">
      <div className="space-y-6 pr-3">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Main Features</h3>
          <div className="space-y-1">
            {menuItems.map((item) => (
              <Button
                key={item.key}
                variant={activeSection === item.key ? "default" : "ghost"}
                className="w-full justify-start text-sm"
                onClick={() => setActiveSection(item.key)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Advanced Features</h3>
          <div className="space-y-1">
            {advancedFeatures.map((section) => {
              const Icon = section.icon;
              return (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "ghost"}
                  className="w-full justify-start text-sm"
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon className="h-4 w-4 mr-3" />
                  {section.label}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <Button
            variant="ghost"
            className="w-full justify-start text-sm text-destructive hover:text-destructive"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4 mr-3" />
            Sign Out
          </Button>
        </div>
      </div>
    </ScrollArea>
  );
};