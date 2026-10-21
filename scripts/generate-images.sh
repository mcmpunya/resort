#!/bin/bash
# Generate all resort imagery (panoramas + cards)
set -e
DIR="/home/z/my-project/public/images"
mkdir -p "$DIR"

gen() {
  local prompt="$1"
  local out="$2"
  local size="$3"
  if [ -s "$out" ]; then echo "SKIP $out"; return; fi
  for attempt in 1 2 3; do
    echo "GEN ($attempt) $out"
    if z-ai image -p "$prompt" -o "$out" -s "$size"; then
      if [ -s "$out" ]; then echo "OK $out"; return; fi
    fi
    sleep 2
  done
  echo "FAILED $out"
}

gen "Seamless equirectangular 360 degree panorama of a luxury tropical rainforest resort exterior at golden hour, wooden chalets on stilts among giant trees, warm lantern lights, misty jungle valley, dramatic sky, photorealistic, high quality, detailed" \
  "$DIR/hero-pano.png" "1536x768"

gen "Seamless equirectangular 360 panorama inside a cozy wooden garden chalet bedroom, king bed with white linen, warm morning light through tall windows, tropical plants outside, teak wood interior, ceiling fan, photorealistic interior photography, high quality" \
  "$DIR/room-garden-pano.png" "1536x768"

gen "Seamless equirectangular 360 panorama inside a luxury rainforest villa suite, floor to ceiling glass walls facing lush jungle canopy, freestanding bathtub, canopy bed with mosquito net drapes, warm ambient lighting, photorealistic interior photography, high quality" \
  "$DIR/room-villa-pano.png" "1536x768"

gen "Seamless equirectangular 360 panorama inside an elegant riverside suite, private balcony over a jungle river, four poster bed, rattan furniture, soft golden dusk light, hardwood floors, luxurious tropical decor, photorealistic interior photography, high quality" \
  "$DIR/room-riverside-pano.png" "1536x768"

gen "Seamless equirectangular 360 panorama inside a spacious family lodge, two queen beds, bunk nook for kids, wooden beams, playful warm decor, large windows to rainforest garden, bright daylight, photorealistic interior photography, high quality" \
  "$DIR/room-family-pano.png" "1536x768"

gen "Seamless equirectangular 360 panorama inside a romantic honeymoon pavilion, round bed with canopy drapes, rose petals, candlelight, private plunge pool visible through open glass doors, jungle twilight, photorealistic interior photography, high quality" \
  "$DIR/room-honeymoon-pano.png" "1536x768"

gen "Infinity pool at tropical rainforest resort edge blending into jungle valley, sunset orange sky, luxury sun loungers, photorealistic, high quality, detailed" \
  "$DIR/amenity-pool.png" "1152x864"

gen "Serene spa treatment pavilion in tropical rainforest, massage bed with orchid flowers, bamboo walls, soft natural light, photorealistic, high quality" \
  "$DIR/amenity-spa.png" "1152x864"

gen "Open air rainforest restaurant deck at dusk, wooden tables with warm candlelight, string lights, canopy views, elegant tropical dining, photorealistic, high quality" \
  "$DIR/amenity-dining.png" "1152x864"

gen "Wooden chalet exterior on stilts in Malaysian rainforest, morning mist, warm lights, stone path, lush ferns and palms, architectural photography, photorealistic, high quality" \
  "$DIR/story-exterior.png" "1344x768"

gen "Jungle stream with wooden hanging bridge in Malaysian rainforest, sun rays through canopy, emerald green foliage, photorealistic, high quality" \
  "$DIR/story-river.png" "1344x768"

echo "ALL DONE"
