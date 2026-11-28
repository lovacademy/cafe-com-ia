import { useRouter, useRouterState } from "@tanstack/react-router";
import { LiquidNavbar, NimbusIcons, type LiquidNavItem } from "@/components/ui/liquid-glass-navbar";
import { Newspaper } from "lucide-react";

const items: LiquidNavItem[] = [
  { label: "Início", href: "/", icon: NimbusIcons.home, fx: "glow" },
  { label: "Notícias", href: "/novidades", icon: <Newspaper size={18} strokeWidth={1.8}/>, fx: "pop" },
  { label: "Explorar", href: "/assuntos", icon: NimbusIcons.globe, fx: "spin" },
];

export function EditorialDock() {
  const router = useRouter();
  const path = useRouterState({ select: s => s.location.pathname });
  const active = path === "/" ? 0 : path.startsWith("/novidades") || path.startsWith("/noticia/") ? 1 : 2;
  return <div className="la-liquid-dock"><LiquidNavbar items={items} active={active} compact={false} tone="light" sound={false} onChange={i => {
    if (i === 0) void router.navigate({to:"/", search:{page:1,q:""}});
    else if (i === 1) void router.navigate({to:"/novidades", search:{page:1,q:""}});
    else void router.navigate({to:"/assuntos"});
  }}/></div>;
}
