# nanomd vs markdown-it

- nanomd 2.0.16 (`Parse(src).html()`, dist/parser.esm.js) / markdown-it 15.0.3 (`new MarkdownIt().render(src)`)
- Node v26.14.0, darwin-arm64; input = bench/sample.md repeated to size; median of up to 50 runs (>= 1000 ms total)
- Speedup = markdown-it time / nanomd time (> 1x means nanomd is faster); RSS = resident memory growth during the run

| Input | nanomd | markdown-it | Speedup | nanomd throughput | markdown-it throughput | nanomd RSS | markdown-it RSS |
|---|---|---|---|---|---|---|---|
| 4 KB | 0.17 ms | 0.32 ms | 1.83x | 22.4 MB/s | 12.2 MB/s | 7 MB | 12 MB |
| 40 KB | 1.56 ms | 2.49 ms | 1.60x | 25.1 MB/s | 15.7 MB/s | 46 MB | 45 MB |
| 400 KB | 17.01 ms | 29.05 ms | 1.71x | 23.0 MB/s | 13.4 MB/s | 171 MB | 238 MB |
| 4 MB | 176.17 ms | 313.64 ms | 1.78x | 22.7 MB/s | 12.8 MB/s | 499 MB | 818 MB |
| 40 MB | 1.90 s | 3.36 s | 1.77x | 21.1 MB/s | 11.9 MB/s | 1246 MB | 2471 MB |
