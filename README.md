# Nailed It: press-on nail store website

A static website (HTML, CSS, JavaScript). There's no build step and no server code.

## Pages
| File | Page |
|---|---|
| `index.html` | Landing page with the scroll-played 3D hero |
| `shop.html` | Nail sets: filters, quick view, "Book this set" / "Customize this set" |
| `customize.html` | Nail studio: shapes, lengths, 30 shades, 6 finishes, brush, French tip, ombré, 12 charms, live price, save/share, "Box my set" |
| `book.html` | Booking form: size guide, delivery, confirm by WhatsApp / email / website |
| `thank-you.html` | Ending page with the gift-box video and order summary |

## Run it on your computer
Open a terminal in this folder and run:
```
python -m http.server 8080
```
Then visit http://localhost:8080. Opening the files directly by double-clicking also mostly works, but a local server is more reliable.

## Where to change things
Almost everything is in **`js/data.js`**:
- `BRAND`: store name, WhatsApp number, email, Instagram, TikTok. **These are placeholders now.**
- `BRAND.formEndpoint`: paste a form URL (e.g. from Formspree) so "On the website" bookings are sent to you. While it's empty, those bookings are only saved in the customer's browser.
- `SETS`: names, prices, photos, descriptions, and the design each set loads into the studio.
- `PRICING`: customizer prices. `COLORS`, `CHARMS`, `FINISHES`, `SHAPES`, `LENGTHS`: studio options.
- `REVIEWS`: **sample reviews**. Replace them with real customer reviews before launch.
- `SHIPPING`: delivery options and prices.

## Media
- `assets/sets/`: nail set photos (web versions). Originals are in `assets/sets-original/`.
- `assets/frames/hero` and `hero-m`: hero video frames (desktop and phone), made from `assets/video/hero*.mp4`.
- `assets/media/`: compressed background videos and their posters.

To swap in higher-resolution hero videos, replace `assets/video/hero.mp4` and `hero-mobile.mp4`, then run:
```
ffmpeg -i assets/video/hero.mp4 -vf "fps=12,scale=1920:-2:flags=lanczos" -c:v libwebp -quality 80 -y assets/frames/hero/f_%03d.webp
ffmpeg -i assets/video/hero-mobile.mp4 -vf "fps=12,scale=-2:1920:flags=lanczos" -c:v libwebp -quality 80 -y assets/frames/hero-m/f_%03d.webp
```
Each clip must produce 96 frames (8 seconds × 12 fps).

## Before going live
1. Replace the nail photos with your own. Some current photos carry other sellers' watermarks.
2. Put in your real WhatsApp number, email and social links.
3. Replace the sample reviews with real ones.
4. Set `formEndpoint`, or remove the "On the website" option.
5. Host it, for example by dragging this folder onto Netlify.
