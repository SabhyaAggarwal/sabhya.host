# sabhya.host

A guest login to a pretend server. An amber CRT terminal boots, logs you in as `guest`, and drops you in a shell with my projects as files.

Try `help`, `ls`, `cat README.txt`, `open pancake`, `neofetch`, or `status` (your browser checks which of my sites are up). Tab completion and history work. `theme green` if amber isn't your thing.

Plain HTML, CSS and JavaScript. No build step, no framework.

## Develop

```bash
cd site
python3 -m http.server 8080
```

Open http://localhost:8080.

## Edit content

What the site says about me lives in [`site/data.js`](site/data.js) (the same content as sabhya.me's `src/data.ts`).

## Layout

| Path | What |
|---|---|
| `site/shell.js` | The filesystem, every command, tab completion, the boot log |
| `site/data.js` | Profile, projects and the smaller "bench" list |
| `Dockerfile`, `nginx.conf` | Production image: nginx serving `site/` on port 8080, `/healthz` for health checks |

## Run the container

```bash
docker build -t sabhya.host .
docker run --rm -p 8080:8080 sabhya.host
```

## Deployment

Runs on Orchard (project sabhya.me, deployment `sabhya.host`), auto-deploying `main`. Until the domain is connected it's served at https://sabhya.me/sabhya.host/ ; nginx strips that prefix, and the page uses relative asset paths so it works at both places.

Visits are counted by the same private analytics as sabhya.me (`site/a.js` → stats.apps.sabhya.me), shown on one combined dashboard with a per-site filter. `?notrack=1` stops counting your own visits.
