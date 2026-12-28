"""icon.py <png>: how many pixels of the picture still have the original character's clay colour. Prints the count; exit 1 unless 0."""
import sys
from PIL import Image
count = sum(n for n, colour in Image.open(sys.argv[1]).convert("RGB").getcolors(1 << 24) if colour == (217, 119, 87))
print(count)
sys.exit(1 if count else 0)
