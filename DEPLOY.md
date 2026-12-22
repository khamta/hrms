# Deploy (GitHub Actions → GHCR → ເຊີບເວີໃນວົງແລນ ເຄື່ອງດຽວກັບ SACDMS / Lottery / Lottery Online / Souksamai Store)

ໃຊ້ວິທີດຽວກັບລະບົບອື່ນ: ເຊີບເວີຢູ່ໃນວົງແລນ **ບໍ່ມີ public IP** — GitHub ເຂົ້າໄປຫາເຊີບເວີບໍ່ໄດ້ ຈຶ່ງຕິດຕັ້ງ
**GitHub Actions self-hosted runner** ໄວ້ເທິງເຊີບເວີ ແລ້ວ runner ຕໍ່ "ອອກ" ໄປທີ່ GitHub ເພື່ອຮັບງານ deploy ເອງ.

runner ແຕ່ລະຕົວຜູກໄດ້ repo ດຽວ ຈຶ່ງຕິດຕັ້ງ **runner ແຍກ** ສຳລັບ repo ນີ້ໂດຍບໍ່ຊົນກັບລະບົບເດີມ:

| | SACDMS | Lottery | Lottery Online | Souksamai Store | HRMS (ຕົວນີ້) |
| --- | --- | --- | --- | --- | --- |
| ໂຟລເດີ deploy | `/opt/sacdms` | `/opt/lottery` | `/opt/lottery-online` | `/opt/soukstore` | **`/opt/hrms`** |
| runner | `/opt/actions-runner` · `sacdms` | `/opt/actions-runner-lottery` · `lottery` | `/opt/actions-runner-lottery-online` · `lottery-online` | `/opt/actions-runner-soukstore` · `soukstore` | **`/opt/actions-runner-hrms` · `hrms`** |
| user | `sacdms` | `lottery` | `lottery-online` | `soukstore` | **`hrms`** |
| ພອດ | 3001 · 5555 | 3002 · 5556 | 3020 · 5557 | 3021 · 5558 | **3022** (ແອັບ) · **5559** (Prisma Studio) |
| prefix | `sacdms-*` | `lottery-*` | `lottery-online-*` | `soukstore-*` | **`hrms-*`** |
| URL ຜ່ານໂດເມນ | `https://task-report.sdplao.com/...` | `.../lty/` | `.../lty-online/` | `.../soukstore/` | **`https://task-report.sdplao.com/hrms/`** |

Docker ຕົວດຽວກັນ ແຕ່ບໍ່ມີຫຍັງໃຊ້ຮ່ວມກັນ — deploy / restart / ລຶບ ຝັ່ງໜຶ່ງບໍ່ກະທົບອີກຝັ່ງ.

ທຸກຄັ້ງທີ່ push ຂຶ້ນ `main` workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ຈະ:

1. **test** (ເທິງ GitHub) — `bun run typecheck` + `bun test`
2. **build** (ເທິງ GitHub) — build image ແລ້ວ push ໄປ GHCR (tag `latest` ແລະ `sha-xxxxxxx`)
   - `ghcr.io/khamta/hrms` ຈາກ [`Dockerfile`](Dockerfile) — ໃຊ້ກັບ app / migrate / studio
3. **deploy** (ເທິງເຊີບເວີ ຜ່ານ runner) — ຄັດລອກ `docker-compose.prod.yml`, `docker/Caddyfile` ໄປທີ່ `/opt/hrms`
   ແລ້ວ `docker compose pull && up -d` ດ້ວຍ image ຂອງ commit ນັ້ນ (migrate ກຽມຖານຂໍ້ມູນກ່ອນເວັບເລີ່ມ) ລໍຈົນແອັບຕອບທີ່ `/hrms/login`

## ຕັ້ງຄ່າຄັ້ງດຽວ

1. **ເອົາ token ຂອງ runner:** GitHub → repo `khamta/hrms` → Settings → Actions → Runners → **New self-hosted runner** → Linux
   ຄັດລອກຄ່າຫຼັງ `--token` ຈາກແຖວ `./config.sh ...` (ໃຊ້ໄດ້ພາຍໃນ 1 ຊົ່ວໂມງ)
2. **ຄັດລອກ [`docker/setup-server.sh`](docker/setup-server.sh) ຂຶ້ນເຊີບເວີ** ແລ້ວລັນ:

   ```bash
   scp docker/setup-server.sh <user>@<IP ເຊີບເວີ>:/tmp/     # ຈາກເຄື່ອງນີ້
   sudo bash /tmp/setup-server.sh --token <TOKEN>          # ເທິງເຊີບເວີ
   ```

   ສະຄຣິບຈະ: ຂ້າມ Docker (ມີຢູ່ແລ້ວ) → ກວດວ່າພອດ 3022/5559 ວ່າງ → ສ້າງ user `hrms`
   → ສ້າງ `/opt/hrms/.env` ພ້ອມສຸ່ມລະຫັດຜ່ານ DB / AUTH_SECRET → ຕິດຕັ້ງ runner ເປັນ service
   → ເປີດພອດໃນ ufw (ຖ້າໃຊ້) — ລັນຊ້ຳໄດ້ ບໍ່ຂຽນທັບ `.env` ເດີມ
3. **deploy ຄັ້ງແລກ:** GitHub → Actions → Build & Deploy → **Run workflow** (ຫຼື push ຂຶ້ນ `main`)
4. **ຍ້າຍຂໍ້ມູນຈາກເຄື່ອງນີ້** (ຖ້າຕ້ອງການ) — ເບິ່ງຫົວຂໍ້ຖັດໄປ ບໍ່ຍ້າຍ = ເລີ່ມຖານຂໍ້ມູນພ້ອມຂໍ້ມູນຕັ້ງຕົ້ນຈາກ `prisma/seed.ts`

ສຳເລັດແລ້ວ — ເຄື່ອງໃນວົງແລນເຂົ້າ `http://<IP ຂອງເຊີບເວີ>:3022/hrms` ແລະ ຫຼັງຈາກນີ້ແຄ່ push ຂຶ້ນ `main` ກໍ deploy ເອງ.

## ຍ້າຍຂໍ້ມູນຈາກເຄື່ອງນີ້ໄປເຊີບເວີ

ເຮັດຫຼັງ deploy ຄັ້ງແລກສຳເລັດ — ຂໍ້ມູນເທິງເຊີບເວີຈະຖືກ **ແທນທີ່ທັງໝົດ**.

ເທິງເຄື່ອງນີ້ (PowerShell):

```powershell
docker exec hrms-postgres sh -c "pg_dump -U postgres --no-owner --no-acl hrms_db | gzip > /tmp/hrms.sql.gz"
docker cp hrms-postgres:/tmp/hrms.sql.gz .
scp hrms.sql.gz <user>@<IP ເຊີບເວີ>:/tmp/
```

ເທິງເຊີບເວີ:

```bash
cd /opt/hrms
C="sudo -u hrms docker compose -f docker-compose.prod.yml"
$C stop app studio
$C exec -T db psql -U hrms -d postgres -c "DROP DATABASE hrms WITH (FORCE);" -c "CREATE DATABASE hrms;"
gunzip -c /tmp/hrms.sql.gz | $C exec -T db psql -q -U hrms -d hrms -v ON_ERROR_STOP=1
$C up -d
rm /tmp/hrms.sql.gz
```

## ໂຄງສ້າງເທິງເຊີບເວີ

```
caddy :3022 ──► app:3000          APP_SITE http://:3022 (ທຸກ host)
      :5559 └─► studio:5555       Prisma Studio — basic auth (STUDIO_USER / STUDIO_PASSWORD ໃນ .env) ວົງແລນເທົ່ານັ້ນ
migrate (ລັນແລ້ວຈົບ) ──► db       prisma db push · ຂໍ້ມູນຕັ້ງຕົ້ນ/ບັນຊີແລກຈາກ prisma/seed.ts
app ──► db:5432                   (ທັງໝົດຢູ່ໃນ network hrms-net)
runner (service) ──ອອກ──► github.com
```

ຂໍ້ມູນຢູ່ທີ່: volume `hrms-pgdata` (ຖານຂໍ້ມູນ)

## ເຂົ້າຜ່ານໂດເມນ (HTTPS)

ໃຫ້ເຊີບເວີທີ່ມີໂດເມນ/ໃບຮັບຮອງເຮັດ HTTPS ແລ້ວສົ່ງຕໍ່ມາທີ່ `http://<IP>:3022` (port-forward ພອດໃໝ່ທີ່ router ເຊັ່ນ `30015 → 3022`
ຕໍ່ຈາກ `30011` SACDMS, `30012` Lottery, `30013` Lottery Online, `30014` Souksamai Store)
ແລ້ວຕັ້ງ `TRUSTED_PROXIES="<IP ຂອງເຊີບເວີນັ້ນ>"` ໃນ `/opt/hrms/.env`.

ແອັບນີ້ຕັ້ງ `basePath: "/hrms"` ([`src/config/base-path.ts`](src/config/base-path.ts)) ເພື່ອລັນໃຕ້ path `/hrms/` ເທິງໂດເມນດຽວກັບລະບົບອື່ນ.

ຕົວຢ່າງ IIS URL Rewrite:

```xml
<rule name="HRMSSlash" stopProcessing="true">
  <match url="^hrms$" />
  <action type="Redirect" url="/hrms/" redirectType="Permanent" />
</rule>
<rule name="HRMS" stopProcessing="true">
  <match url="^hrms/(.*)" />
  <serverVariables>
    <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
    <set name="HTTP_X_FORWARDED_PROTO" value="https" />
  </serverVariables>
  <action type="Rewrite" url="http://202.137.134.89:30015/hrms/{R:1}" />
</rule>
```

## ງານປະຈຳ

```bash
cd /opt/hrms
C="sudo -u hrms docker compose -f docker-compose.prod.yml"
$C ps
$C logs -f app
systemctl status 'actions.runner.khamta-hrms.*'

# rollback: Actions → ເລືອກ run ຂອງ commit ທີ່ຕ້ອງການ → Re-run jobs

# ອັບເດດ Caddy / Postgres ເປັນຄັ້ງຄາວ
$C pull caddy db && $C up -d caddy db

# backup
$C exec -T db pg_dump -U hrms hrms | gzip > hrms-$(date +%F).sql.gz
```
