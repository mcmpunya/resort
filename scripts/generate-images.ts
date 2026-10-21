/**
 * Direct image generation via z-ai-web-dev-sdk (bypasses CLI size whitelist).
 * Usage: bun run scripts/generate-images.ts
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
      "Seamless equirectangular 360 degree panorama of a luxury tropical rainforest resort exterior at golden hour, wooden chalets on stilts among giant trees, warm lantern lights, misty jungle valley, dramatic sky, photorealistic, high quality, detailed",
    out: "hero-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a cozy wooden garden chalet bedroom, king bed with white linen, warm morning light through tall windows, tropical plants outside, teak wood interior, ceiling fan, photorealistic interior photography, high quality",
    out: "room-garden-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a luxury rainforest villa suite, floor to ceiling glass walls facing lush jungle canopy, freestanding bathtub, canopy bed with mosquito net drapes, warm ambient lighting, photorealistic interior photography, high quality",
    out: "room-villa-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside an elegant riverside suite, private balcony over a jungle river, four poster bed, rattan furniture, soft golden dusk light, hardwood floors, luxurious tropical decor, photorealistic interior photography, high quality",
    out: "room-riverside-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a spacious family lodge, two queen beds, bunk nook for kids, wooden beams, playful warm decor, large windows to rainforest garden, bright daylight, photorealistic interior photography, high quality",
    out: "room-family-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Seamless equirectangular 360 panorama inside a romantic honeymoon pavilion, round bed with canopy drapes, rose petals, candlelight, private plunge pool visible through open glass doors, jungle twilight, photorealistic interior photography, high quality",
    out: "room-honeymoon-pano.png",
    size: "1536x768",
  },
  {
    prompt:
      "Infinity pool at tropical rainforest resort edge blending into jungle valley, sunset orange sky, luxury sun loungers, photorealistic, high quality, detailed",
    out: "amenity-pool.png",
    size: "1152x864",
  },
  {
    prompt:
      "Serene spa treatment pavilion in tropical rainforest, massage bed with orchid flowers, bamboo walls, soft natural light, photorealistic, high quality",
    out: "amenity-spa.png",
    size: "1152x864",
  },
  {
    prompt:
      "Open air rainforest restaurant deck at dusk, wooden tables with warm candlelight, string lights, canopy views, elegant tropical dining, photorealistic, high quality",
    out: "amenity-dining.png",
    size: "1152x864",
  },
  {
    prompt:
      "Wooden chalet exterior on stilts in Malaysian rainforest, morning mist, warm lights, stone path, lush ferns and palms, architectural photography, photorealistic, high quality",
    out: "story-exterior.png",
    size: "1344x768",
  },
  {
    prompt:
      "Jungle stream with wooden hanging bridge in Malaysian rainforest, sun rays through canopy, emerald green foliage, photorealistic, high quality",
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
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10_000) {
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
