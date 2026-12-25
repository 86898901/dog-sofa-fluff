[![make.fun bounty](https://make.fun/badge/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1.svg)](https://make.fun/bounty/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1)
[![Rank](https://make.fun/badge/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1/86898901/dog-sofa-fluff/rank.svg)](https://make.fun/bounty/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1)
[![Reward](https://make.fun/badge/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1/86898901/dog-sofa-fluff/reward.svg)](https://make.fun/bounty/u-bryanphan-one-image-dog-pretending-it-never-touched-d6a9d5c1)

# Angel of Destruction

A wordless entry for the make.fun bounty **One Image Dog Pretending It Never Touched Sofa Cushion**. A golden retriever sits proudly beneath a halo of cushion stuffing. One last tuft hangs from the corner of its mouth.

## Render and test

Use Node.js 24 or later. No package installation is needed.

```sh
OUTPUT_DIR=./out node main.ts
node --test
```

The renderer creates the output directory and writes `entry.png`. If `OUTPUT_DIR` is unset, the file goes to `/output/entry.png`. The test renders in a temporary directory and checks the PNG signature, 1024 × 1024 dimensions, and size below 1 MiB.

## How it works

`main.ts` draws the scene from ellipses and Bézier paths. It mirrors the wings and paws around the center of the canvas and uses a seeded generator to scatter loose stuffing. A scanline rasterizer draws at triple resolution, then averages each 3 × 3 block to smooth edges. The PNG encoder uses Node’s built-in zlib for compression and chunk checksums. Everything runs offline.
