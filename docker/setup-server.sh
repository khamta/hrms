#!/usr/bin/env bash
# ຕັ້ງຄ່າເຊີບເວີຄັ້ງດຽວ — ຫຼັງຈາກນີ້ push ຂຶ້ນ main ແລ້ວ deploy ອັດຕະໂນມັດ
#
# ໃຊ້ກັບເຊີບເວີ Linux (Ubuntu/Debian) ໃນວົງແລນ — ເຄື່ອງດຽວກັບ SACDMS / Lottery / Lottery Online / Souksamai Store ໄດ້
# (ໃຊ້ Docker ຕົວເດີມ ແຕ່ runner / user / ໂຟລເດີ / ພອດ ແຍກຈາກລະບົບອື່ນທັງໝົດ)
#
#   1. GitHub → repo khamta/hrms → Settings → Actions → Runners → New self-hosted runner → ຄັດລອກ token
#      (ແຖວ ./config.sh ... --token XXXXX — token ໃຊ້ໄດ້ 1 ຊົ່ວໂມງ)
#   2. ຄັດລອກໄຟລ໌ນີ້ຂຶ້ນເຊີບເວີ (repo private: scp/ວາງເອງ) ແລ້ວ:
#        sudo bash setup-server.sh --token XXXXX
#   3. GitHub → Actions → Build & Deploy → Run workflow  (ຫຼື push ຂຶ້ນ main)
#
# ຕົວເລືອກ:
#   --token T        runner registration token (ຈຳເປັນ)
#   --repo O/R       ຄ່າເລີ່ມຕົ້ນ khamta/hrms
#   --ip ADDR        IP ທີ່ເຄື່ອງໃນວົງແລນໃຊ້ເຂົ້າແອັບ (ຄ່າເລີ່ມຕົ້ນ: ກວດຈາກເຄື່ອງເອງ — ໃຊ້ແຄ່ສະແດງຜົນຕອນຈົບ)
#   --dir PATH       ໂຟລເດີ deploy (ຄ່າເລີ່ມຕົ້ນ /opt/hrms — ຖ້າປ່ຽນ ຕ້ອງຕັ້ງ variable DEPLOY_PATH ໃນ GitHub ດ້ວຍ)
#
# ລັນຊ້ຳໄດ້: ຂ້າມສ່ວນທີ່ເຮັດໄປແລ້ວ ບໍ່ຂຽນທັບ .env ເດີມ
set -euo pipefail

REPO="khamta/hrms"
TOKEN=""
LAN_IP=""
DEPLOY_PATH="/opt/hrms"
RUNNER_USER="hrms"
RUNNER_LABEL="hrms"
RUNNER_DIR="/opt/actions-runner-hrms"
APP_PORT=3022
STUDIO_PORT=5559

while [ $# -gt 0 ]; do
  case "$1" in
    --token) TOKEN="$2"; shift 2 ;;
    --repo) REPO="$2"; shift 2 ;;
    --ip) LAN_IP="$2"; shift 2 ;;
    --dir) DEPLOY_PATH="$2"; shift 2 ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
done

[ "$(id -u)" -eq 0 ] || { echo "run with sudo"; exit 1; }
[ -n "$TOKEN" ] || { echo "missing --token (GitHub → Settings → Actions → Runners → New self-hosted runner)"; exit 1; }
[ -n "$LAN_IP" ] || LAN_IP="$(hostname -I | awk '{print $1}')"

export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a NEEDRESTART_SUSPEND=1

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }

# ---------- 1. Docker (ມີຢູ່ແລ້ວ — ຂ້າມ) ----------
if ! command -v docker >/dev/null 2>&1; then
  log "installing Docker"
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker >/dev/null
docker compose version >/dev/null

# ---------- 2. ພອດຕ້ອງວ່າງ (3001/5555, 3002/5556, 3020/5557, 3021/5558 ໃຊ້ແລ້ວ) ----------
for port in "$APP_PORT" "$STUDIO_PORT"; do
  if ss -ltnH "sport = :$port" | grep -q . && ! docker ps --format '{{.Names}}' | grep -qx hrms-caddy; then
    echo "port $port is already in use:"; ss -ltnp "sport = :$port"; exit 1
  fi
done

# ---------- 3. user ທີ່ລັນ runner + deploy ----------
if ! id "$RUNNER_USER" >/dev/null 2>&1; then
  log "creating user $RUNNER_USER"
  useradd --create-home --shell /bin/bash "$RUNNER_USER"
fi
usermod -aG docker "$RUNNER_USER"

# ---------- 4. ໂຟລເດີ deploy + .env ----------
log "preparing $DEPLOY_PATH"
install -d -o "$RUNNER_USER" -g "$RUNNER_USER" "$DEPLOY_PATH" "$DEPLOY_PATH/docker"

if [ ! -f "$DEPLOY_PATH/.env" ]; then
  log "writing $DEPLOY_PATH/.env (secrets generated)"
  rand() { openssl rand -base64 32 | tr -d '/+=' | cut -c1-32; }
  cat > "$DEPLOY_PATH/.env" <<EOF
# ສ້າງໂດຍ docker/setup-server.sh — ແກ້ໄດ້ ແລ້ວ: cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml up -d
# http://:ພອດ = ຮັບທຸກ host (IP ວົງແລນ, public IP ຜ່ານ NAT/port-forward)
APP_SITE="http://:$APP_PORT"

POSTGRES_USER="hrms"
POSTGRES_PASSWORD="$(rand)"
POSTGRES_DB="hrms"

AUTH_SECRET="$(openssl rand -base64 32)"
EOF
  chown "$RUNNER_USER:$RUNNER_USER" "$DEPLOY_PATH/.env"
  chmod 600 "$DEPLOY_PATH/.env"
else
  echo "$DEPLOY_PATH/.env exists — keeping it"
fi

# ---------- 5. GitHub Actions runner (service) ----------
if [ ! -f "$RUNNER_DIR/.runner" ]; then
  log "installing GitHub Actions runner → $RUNNER_DIR"
  case "$(uname -m)" in
    x86_64) ARCH=x64 ;;
    aarch64|arm64) ARCH=arm64 ;;
    *) echo "unsupported arch $(uname -m)"; exit 1 ;;
  esac
  RELEASE_JSON="$(curl -fsSL https://api.github.com/repos/actions/runner/releases/latest)"
  VERSION="$(printf '%s\n' "$RELEASE_JSON" | sed -nE 's/.*"tag_name": *"v([^"]+)".*/\1/p')"
  [ -n "$VERSION" ] || { echo "could not read latest runner version"; exit 1; }
  echo "runner v$VERSION ($ARCH)"
  install -d "$RUNNER_DIR"
  cd "$RUNNER_DIR"
  TARBALL="$(mktemp /tmp/actions-runner.XXXXXX.tar.gz)"
  curl -fSL --progress-bar -o "$TARBALL" \
    "https://github.com/actions/runner/releases/download/v${VERSION}/actions-runner-linux-${ARCH}-${VERSION}.tar.gz" \
    || { echo "download failed — check internet access to github.com and free space: df -h /tmp $RUNNER_DIR"; exit 1; }
  tar xzf "$TARBALL" -C "$RUNNER_DIR"
  rm -f "$TARBALL"
  chown -R "$RUNNER_USER:$RUNNER_USER" "$RUNNER_DIR"
  log "installing runner dependencies (apt)"
  ./bin/installdependencies.sh || echo "warning: installdependencies.sh exited non-zero — continuing"

  runuser -u "$RUNNER_USER" -- ./config.sh --unattended --replace \
    --url "https://github.com/$REPO" --token "$TOKEN" \
    --name "$(hostname)-hrms" --labels "$RUNNER_LABEL" --work _work

  # ຊື່ service = actions.runner.khamta-hrms.<ຊື່>
  ./svc.sh install "$RUNNER_USER"
  ./svc.sh start
else
  echo "runner already configured in $RUNNER_DIR — skipping"
  (cd "$RUNNER_DIR" && ./svc.sh start >/dev/null 2>&1 || true)
fi

# ---------- 6. firewall (ຖ້າໃຊ້ ufw) ----------
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  log "opening ports $APP_PORT, $STUDIO_PORT (ufw)"
  ufw allow "$APP_PORT/tcp" >/dev/null
  ufw allow "$STUDIO_PORT/tcp" >/dev/null
fi

log "done"
cat <<EOF
  ແອັບ:           http://$LAN_IP:$APP_PORT/hrms   (ຫຼັງ deploy ຄັ້ງແລກ — ບັນຊີແລກສ້າງຈາກ prisma/seed.ts)
  Prisma Studio: http://$LAN_IP:$STUDIO_PORT  (user/ລະຫັດຜ່ານ: STUDIO_USER / STUDIO_PASSWORD ໃນ .env — deploy ແລກສ້າງໃຫ້)
  ຄ່າຕ່າງໆ:      $DEPLOY_PATH/.env

  ຂັ້ນຕໍ່ໄປ: GitHub → Actions → Build & Deploy → Run workflow  (ຫຼື push ຂຶ້ນ main)
EOF
