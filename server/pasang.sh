#!/bin/sh
# Jalankan di dalam Ubuntu 24.04 yang khusus untuk server ini, sebagai root: sh pasang.sh
set -eu
VERSI=22.24.0 ARSIP=node-v$VERSI-linux-x64.tar.xz
apt-get update -q && apt-get install -yq curl xz-utils ca-certificates
if ! /opt/node/bin/node -v 2>/dev/null | grep -q "v$VERSI"; then
  cd /tmp && curl -fsSO https://nodejs.org/dist/v$VERSI/$ARSIP && curl -fsS https://nodejs.org/dist/v$VERSI/SHASUMS256.txt | grep " $ARSIP\$" | sha256sum -c -
  mkdir -p /opt/node && tar -xJf $ARSIP -C /opt/node --strip-components=1 && rm $ARSIP
fi
id sera >/dev/null 2>&1 || useradd --system --home /var/lib/sera --shell /usr/sbin/nologin sera
mkdir -p /opt/sera && curl -fsSo /opt/sera/layanan.js https://raw.githubusercontent.com/riyadiambis/sera-kaltim/main/server/layanan.js
install -d -o sera -g sera -m 700 /var/lib/sera /var/backups/sera
cat > /etc/systemd/system/sera.service <<'U'
[Unit]
Description=Server SERA-KALTIM
After=network-online.target
[Service]
User=sera
Environment=SERA_DATA=/var/lib/sera SERA_HOST=0.0.0.0 SERA_PORT=8090 SERA_ASAL=https://riyadiambis.github.io,https://localhost
ExecStart=/opt/node/bin/node --no-warnings /opt/sera/layanan.js
Restart=always
MemoryMax=300M
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/sera
[Install]
WantedBy=multi-user.target
U
cat > /usr/local/bin/cadangkan-sera <<'C'
#!/bin/sh
# Salinan database yang utuh ditambah foto, disimpan 14 hari
set -eu
T=$(date +%F); D=$(mktemp -d /var/backups/sera/kerja.XXXX); chown sera "$D"
runuser -u sera -- env SERA_DATA=/var/lib/sera /opt/node/bin/node --no-warnings /opt/sera/layanan.js cadangkan "$D/sera.db"
tar -czf /var/backups/sera/sera-$T.tar.gz -C "$D" sera.db -C /var/lib/sera foto && rm -r "$D"
find /var/backups/sera -name 'sera-*.tar.gz' -mtime +14 -delete
C
chmod 755 /usr/local/bin/cadangkan-sera
echo '37 2 * * * root /usr/local/bin/cadangkan-sera' > /etc/cron.d/sera
systemctl daemon-reload && systemctl enable sera && systemctl restart sera && sleep 2
curl -fsS http://127.0.0.1:8090/sehat && echo " Server jalan."
echo "Buat admin pertama: runuser -u sera -- env SERA_DATA=/var/lib/sera /opt/node/bin/node --no-warnings /opt/sera/layanan.js admin NAMAPENGGUNA 'Nama Lengkap'"
