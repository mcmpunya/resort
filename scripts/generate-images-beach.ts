/**
 * Beach re-theme: regenerate ALL images for Ombak Serene
 * (beachfront resort, Pantai Penarik, Terengganu).
 * Overwrites same filenames so existing references stay valid.
 * Usage: bun run scripts/generate-images-beach.ts
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const DIR = "/home/z/my-project/public/images";
fs.mkdirSync(DIR, { recursive: true });

interface Job {
  prompt: string;
  out: string;
  size: string;
}

const jobs: Job[] = [
  {
    prompt:
      "Seamless equirectangular 360 degree panorama of a luxury beachfront resort in Terengganu Malaysia at golden hour, wooden chalets on stilts along pristine white sand beach, swaying casuarina trees, gentle turquoise waves of the South China Sea, wooden jetty, distant fishing boats, dramatic warm sunset sky, photorealistic, high quality, detailed",
    out: "hero-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a cozy wooden beach chalet bedroom, king bed with white linen, warm morning light through louvred windows, coconut palms and a glimpse of the sea outside, teak wood interior, ceiling fan, airy tropical beach feel, photorealistic interior photography, high quality",
    out: "room-garden-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a luxury overwater villa suite, floor to ceiling glass walls facing the open sea, panoramic ocean horizon, freestanding stone bathtub near the window, canopy bed with sheer white drapes, warm ambient lighting, wooden deck, photorealistic interior photography, high quality",
    out: "room-villa-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside an elegant beachfront suite, private balcony overlooking white sand and turquoise sea, four poster bed, rattan furniture, soft golden dusk light, hardwood floors, luxurious tropical decor, photorealistic interior photography, high quality",
    out: "room-riverside-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a spacious family beach lodge, two queen beds with ocean blue accents, kids bunk nook with warm fairy lights, wooden beams, large windows overlooking white sand beach and casuarina trees, bright daylight, photorealistic interior photography, high quality",
    out: "room-family-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a romantic honeymoon pavilion by the sea, round bed with sheer canopy drapes, rose petals, candlelight, private plunge pool visible through open glass doors facing the beach, tropical twilight, photorealistic interior photography, high quality",
    out: "room-honeymoon-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Infinity pool at a luxury beach resort edge blending into the turquoise South China Sea, golden sunset sky, palm and casuarina trees, luxury sun loungers on deck, photorealistic, high quality, detailed",
    out: "amenity-pool.png",
    size: "1152x864",
  },
  {
    prompt:
      "Serene beachfront spa treatment pavilion, massage bed with frangipani flowers, open wooden walls overlooking the ocean waves, soft natural light, billowing white curtains, photorealistic, high quality",
    out: "amenity-spa.png",
    size: "1152x864",
  },
  {
    prompt:
      "Open air beachfront restaurant deck at dusk, wooden tables with warm candlelight set on white sand, string lights between palm trees, gentle waves and fishing boats in the background, elegant tropical dining, photorealistic, high quality",
    out: "amenity-dining.png",
    size: "1152x864",
  },
  {
    prompt:
      "Wooden chalets on stilts along a Malaysian east coast beach with casuarina trees, golden morning light, wooden walkway over white sand, turquoise sea, gentle waves, architectural photography, photorealistic, high quality",
    out: "story-exterior.png",
    size: "1344x768",
  },
  {
    prompt:
      "Mother green sea turtle returning to the ocean at dawn on a Malaysian beach, golden light, gentle waves, wet sand reflections, small hatchling tracks, wildlife photography, photorealistic, high quality",
    out: "story-river.png",
    size: "1344x768",
  },
];

async function main() {
  const zai = await ZAI.create();
  const only = process.argv[2]; // optional: generate only matching filename

  for (const job of jobs) {
    if (only && !job.out.includes(only)) continue;
    const outPath = path.join(DIR, job.out);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10_000 && process.env.FORCE !== "1") {
      console.log(`SKIP ${job.out}`);
      continue;
    }
    let ok = false;
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        console.log(`GEN (${attempt}) ${job.out} [${job.size}]`);
        const res = await zai.images.generations.create({ prompt: job.prompt, size: job.size });
        const b64 = res?.data?.[0]?.base64;
        if (!b64) throw new Error("empty response");
        fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
        console.log(`OK ${job.out} (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
        ok = true;
      } catch (e: any) {
        console.log(`ERR ${job.out}: ${e?.message ?? e}`.slice(0, 200));
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
    if (!ok) console.log(`FAILED ${job.out}`);
  }
  console.log("ALL DONE");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
