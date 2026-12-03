import { useState } from "react";
import { HeartHandshake, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/lib/language";

export function MobileMenu({ onOpenHelp }: { onOpenHelp: () => void }) {
  const [open, setOpen] = useState(false);
  const { language } = useLanguage();
  const ml = language === "ml";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={ml ? "മെനു തുറക്കുക" : "Open navigation menu"}
          className="size-10 shrink-0 rounded-md border-border bg-background text-foreground shadow-none hover:bg-secondary"
        >
          <Menu className="size-5" strokeWidth={1.6} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[min(320px,calc(100vw-32px))] flex-col justify-between border-border bg-background p-6"
      >
        <div>
          <SheetHeader className="space-y-1 border-b border-border pb-4 text-left">
            <SheetTitle className="font-display text-xl font-normal text-foreground">
              Kripalayam
            </SheetTitle>
            <SheetDescription className="text-xs leading-5 text-muted-foreground">
              {ml ? "പ്രാർത്ഥനയ്ക്കൊരു ശാന്തമായ ഇടം" : "A quiet place for prayer"}
            </SheetDescription>
          </SheetHeader>

          <nav
            aria-label={ml ? "മൊബൈൽ നാവിഗേഷൻ" : "Mobile navigation"}
            className="mt-5 flex flex-col gap-1"
          >
            <a href="/" onClick={() => setOpen(false)} className="mobile-nav-link">
              {ml ? "പൂമുഖം" : "Home"}
            </a>
            <a href="/pray" onClick={() => setOpen(false)} className="mobile-nav-link">
              {ml ? "പ്രാർത്ഥന" : "Pray"}
            </a>
          </nav>
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <div>
            <p className="mb-2 text-xs text-muted-foreground">
              {ml ? "ഭാഷ തിരഞ്ഞെടുക്കുക" : "Choose language"}
            </p>
            <LanguageToggle ariaLabel={ml ? "മെനു ഭാഷ" : "Menu language"} className="w-full" />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setOpen(false);
              onOpenHelp();
            }}
            className="h-10 w-full justify-start gap-2 border-border bg-parchment/60 px-3 text-xs font-medium text-foreground shadow-none hover:bg-secondary"
          >
            <HeartHandshake className="size-4 text-gold-ink" strokeWidth={1.6} />
            <span>{ml ? "സഹായ നമ്പറുകൾ" : "Support & Helplines"}</span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
