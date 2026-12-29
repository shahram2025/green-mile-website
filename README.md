# GREEN MILE website

A static website: HTML, CSS and JavaScript only. No backend, no database, no build step.
To preview locally, open `index.html` in a browser.

## Files
| What you want to change | File |
|---|---|
| Launch date, brand name, contact, Guiding Leader, Voices, Supporters | `config.js` |
| Projects & Initiatives | `projects.js` |
| All website text in the 5 languages | `translations.js` |
| Hero image | `assets/hero.webp` and `assets/hero.jpg` |

## Editing content
- **Launch date:** in `config.js` set `launchDate: "2027-01-01T09:00:00"` (your real date). Empty = "Launch date to be announced".
- **Guiding Leader:** fill `leader` in `config.js`. Empty fields show soft placeholders. Text can be per language: `{ en: "", fa: "", zh: "", ar: "", tr: "" }`.
- **Voices / Supporters:** add one line each inside `voices: [ ]` / `supporters: [ ]`, e.g. `{ name: "Name", message: "Quote", photo: "assets/people/name.jpg" }`. Add only people who have approved. Put photos in `assets/people/` (create the folder).
- **Projects:** `projects.js` starts EMPTY (the site then says projects will be announced soon). Copy the template at the top of that file, fill in real information, and keep a comma between items. Categories: `company`, `project`, `campaign`, `venture`. Statuses: `exploring`, `planning`, `inprogress`, `completed`, `onhold`. Image and link are optional.
- **Contact button:** put an email or web address in `contact` in `config.js`; the "Get in touch" button then appears.
- **Replace the hero image:** save two copies of the new landscape (about 1600-2000 px wide) as `assets/hero.webp` and `assets/hero.jpg`.
- Keep the quotes, commas and brackets exactly as they are. A missing comma stops the page from working; if that happens, undo your last change.

## GitHub
Create a repository and upload ALL files, including the `assets` folder (a phone app cannot upload folders: use your browser's "Desktop site" mode or a computer). Then press Commit.

## Nginx on a Linux server (Ubuntu/Debian)
1. Install and download the site:
```
sudo apt update && sudo apt install -y nginx git
sudo git clone https://github.com/YOUR-NAME/YOUR-REPO.git /var/www/green-mile
```
2. Create `/etc/nginx/sites-available/green-mile` (replace `example.com` with your domain):
```
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    root /var/www/green-mile;
    index index.html;
    server_tokens off;

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header X-Frame-Options "SAMEORIGIN" always;

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;

    location / {
        try_files $uri $uri/ =404;
        expires 5m;                       # HTML, CSS, JS: edits show up within minutes
    }
    location /assets/ {
        expires 30d;                      # images rarely change
    }
    # If you replace an image, give it a new file name or wait for the cache to expire.
}
```
3. Enable it and test:
```
sudo ln -s /etc/nginx/sites-available/green-mile /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```
`nginx -t` must say "syntax is ok". If you get the default Nginx page instead of your site, remove it: `sudo rm /etc/nginx/sites-enabled/default` and reload.
4. Point your domain's DNS (A record) to the server's IP, then enable free HTTPS:
```
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
```
5. Make sure the firewall allows web traffic (e.g. `sudo ufw allow 'Nginx Full'`).

**Updating later:** change the files on GitHub, then on the server run `cd /var/www/green-mile && sudo git pull`. Visitors see the change within about 5 minutes (images: see the note above).

## What this website is and is not
It is a static presentation site. It has no admin login, database, forms or API. All content is changed by editing the files above.
