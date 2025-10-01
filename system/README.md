# 検知数とパフォーマンス(firingrange 正検知)

## マシン

```bash
k509216@gpu:~/pj/AST-XSS$ neofetch --off
k509216@gpu
-----------
OS: Ubuntu 20.04.5 LTS x86_64
Kernel: 5.15.0-52-generic
Uptime: 20 days, 1 hour, 59 mins
Packages: 2432 (dpkg), 11 (snap)
Shell: bash 5.0.17
Terminal: node
CPU: AMD Ryzen 9 5950X (32) @ 3.400GHz
GPU: NVIDIA GeForce RTX 3080
Memory: 14347MiB / 128743MiB

k509216@gpu:~/pj/AST-XSS$ node -v
v18.12.1
```

xss-test 2.7.0

パフォーマンスは `time` コマンドの real

## AST-XSS v4.1.0

検知数 108/109

サニタイズサンプル消去後に実行

個別の計測

```bash
time cat url-path/list.txt | xargs -I {} -P 1 sh -c "time eslint xss-test/samples{} > /dev/null" 2>&1 | grep -oP "\d\.\d{2}(?=user)"
```

```bash
time eslint --rulesdir rules/ xss-test/**/*.html > /dev/null
```

実行時間

```javascript
[0.855, 0.879, 0.886, 0.862, 0.863, 0.86, 0.85, 0.88, 0.868, 0.838];
```

avg 0.8641

## tpjs2

検知数 69/109

```bash
python -m http.server -d xss-test/samples/
time cat url-path/list.txt | xargs -I {} -P 1 node tpjs2/index.mjs http://localhost:8000{} > /dev/null
```

実行時間

```javascript
[18.215, 18.175, 18.24, 18.269, 18.36, 18.205, 18.107, 18.492, 18.37, 18.13];
```

avg 18.2563

## trusted-types

検知数 71/109

```bash
python -m http.server -d xss-test/samples/
time cat url-path/list.txt | xargs -I {} -P 1 node --no-warnings trusted-types/index.mjs http://localhost:8000{} > /dev/null
```

実行時間

```javascript
[89.164, 89.189, 89.436, 89.19, 89.324, 89.302, 89.054, 89.456, 89.091, 89.363];
```

avg 89.2569
