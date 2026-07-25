import type { Media } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function embedSrc(media: Media): string | null {
  if (media.provider === "YOUTUBE") return `https://www.youtube.com/embed/${media.externalId}`;
  if (media.provider === "VIMEO") return `https://player.vimeo.com/video/${media.externalId}`;
  return null;
}

export function DemoVideoSection({ items }: { items: Media[] }) {
  const demos = items.filter((m) => ["DEMO_GIF", "SCREEN_RECORDING", "VIDEO_UPLOAD"].includes(m.type));
  if (demos.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demo</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {demos.map((media) => {
            const embed = embedSrc(media);
            return (
              <div key={media.id} className="overflow-hidden rounded-md border border-border bg-black">
                {embed ? (
                  <div className="aspect-video w-full">
                    <iframe
                      src={embed}
                      title={media.caption ?? "Project demo video"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="size-full"
                    />
                  </div>
                ) : media.type === "DEMO_GIF" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={media.url} alt={media.altText ?? "Demo"} className="w-full" />
                ) : (
                  <video src={media.url} controls className="aspect-video w-full" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
