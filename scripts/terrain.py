"""Rebuild the two runtime maps after replacing terrain.webp. Requires Pillow."""
from pathlib import Path
from PIL import Image

art = Path(__file__).resolve().parents[1] / 'src' / 'art'
with Image.open(art / 'terrain.webp') as source:
    if source.size != (4096, 4096):
        raise ValueError('Expected the 1536 m campus survey on a 4096 px square')
    # The central 960 x 792 m covers every campus polygon and every walkable
    # path at the original pixel pitch. Only the city beyond it uses a proxy.
    campus = source.crop((768, 992, 3328, 3104))
    outside = source.resize((1024, 1024), Image.Resampling.LANCZOS)
    for name, image, quality in [('campus', campus, 94), ('outside', outside, 89)]:
        image.save(art / ('terrain-' + name + '.webp'), quality=quality, method=6)
