import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NotesSection({ title, icon: Icon, text }: { title: string; icon?: LucideIcon; text?: string | null }) {
  if (!text?.trim()) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {Icon && <Icon className="size-3.5 text-text-tertiary" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {text.split("\n\n").map((paragraph, i) => (
            <p key={i} className="text-[13.5px] leading-relaxed text-text-secondary">
              {paragraph}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function NotesGrid({ items }: { items: { title: string; text?: string | null }[] }) {
  const visible = items.filter((i) => i.text?.trim());
  if (visible.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {visible.map((item) => (
        <Card key={item.title}>
          <CardHeader>
            <CardTitle>{item.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[13.5px] leading-relaxed text-text-secondary">{item.text}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
