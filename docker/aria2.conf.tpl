# aria2 configuration rendered at container start
# rpc
enable-rpc=true
rpc-listen-all=__RPC_LISTEN_ALL__
rpc-listen-port=6800
rpc-secret=__SECRET__
rpc-allow-origin-all=false

# paths
dir=__DOWNLOAD_DIR__
input-file=__CONFIG_DIR__/aria2.session
save-session=__CONFIG_DIR__/aria2.session
save-session-interval=30
auto-save-interval=30
continue=true
file-allocation=none
disk-cache=64M
on-download-complete=__ON_COMPLETE__

# http / ftp
max-concurrent-downloads=5
max-connection-per-server=16
split=16
min-split-size=1M
connect-timeout=15
timeout=30
max-tries=5
retry-wait=5
user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36
content-disposition-default-utf8=true
remote-time=true

# bittorrent
listen-port=6881
dht-listen-port=6881
enable-dht=true
enable-dht6=false
bt-enable-lpd=true
enable-peer-exchange=true
bt-max-peers=128
bt-request-peer-speed-limit=50K
bt-save-metadata=true
bt-remove-unselected-file=true
follow-torrent=true
# seed-time=0 finishes the job as soon as the download lands: no seeding at all.
seed-time=0
seed-ratio=1.0
check-integrity=true
bt-tracker=udp://tracker.opentrackr.org:1337/announce,udp://open.tracker.cl:1337/announce,udp://open.demonii.com:1337/announce,udp://tracker.torrent.eu.org:451/announce,udp://exodus.desync.com:6969/announce,udp://tracker.openbittorrent.com:6969/announce,udp://tracker.dler.org:6969/announce,udp://explodie.org:6969/announce,https://tracker.tamersunion.org:443/announce,udp://tracker1.bt.moack.co.kr:80/announce

# logging
log=__CONFIG_DIR__/aria2.log
log-level=notice
console-log-level=warn
summary-interval=0
