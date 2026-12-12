# Dataset card: `taco_chaar` v1 (TACO remapped to the Chaar taxonomy)

## Source
- **TACO: Trash Annotations in Context** (Proença & Simões, 2020, arXiv:2003.06975), github.com/pedropro/TACO,
  annotations `data/annotations.json` (master branch, 1,500 images, 4,784 boxes, 60 categories, 15 batches).
- **Licence:** CC BY 4.0, as stated on Zenodo record 10.5281/zenodo.3587843 (the TACO repo *code* is MIT).
  Images are Flickr uploads served from `img.tacodataset.org`. Each image's source URL is in
  `ml/data_manifest.json` → `credits`. Attribution: "TACO dataset, Proença & Simões, CC BY 4.0".
- Nothing in this dataset was photographed by us. It contains no Indian household waste.

## Build (reproducible: `ml/.venv/Scripts/python ml/scripts/prepare_taco.py`)
- Images: TACO's 640 px thumbnails (`flickr_640_url`). 466 images have no thumbnail; for those the original
  is downloaded and downsized to 640 px on the long edge (EXIF orientation applied only when needed to match
  the annotation's width/height), then saved without EXIF. All 1,500 images downloaded and none were skipped
  for orientation or aspect mismatch.
- Boxes: COCO `bbox` → YOLO normalised `cx cy w h` using the annotation's width and height, clipped to the image.
- Images with no box after the remap (for example cigarette-only scenes) are kept as **background images**
  (negatives), so the detector learns to ignore cigarettes, caps and other dropped categories.

## Label remap (TACO name → Chaar label)
| Chaar label | TACO categories |
|---|---|
| pet_bottle | Clear plastic bottle, Other plastic bottle |
| glass_bottle | Glass bottle, Glass jar |
| metal_can | Drink can, Food Can |
| cardboard | Corrugated carton, Pizza box, Egg carton, Other carton, Meal carton |
| tetra_pak | Drink carton |
| paper_newspaper | Normal paper, Magazine paper, Wrapping paper, Paper bag |
| plastic_carry_bag | Single-use carrier bag, Polypropylene bag, Garbage bag, Plastic film |
| multilayer_wrapper | Crisp packet, Other plastic wrapper, Plastified paper bag (0 boxes in TACO) |
| thermocol | Styrofoam piece, Foam cup, Foam food container |
| plastic_container | Disposable plastic cup, Other plastic cup, Spread tub, Tupperware, Disposable food container, Other plastic container, Plastic lid |
| paper_cup | Paper cup |
| soiled_tissue | Tissues |

All other TACO categories are dropped (cigarette, unlabeled litter, bottle caps, pop tab, straws, utensils,
gloves, aerosol, broken glass, scrap metal, aluminium foil, metal lid, glass cup, toilet tube, other plastic,
squeezable tube, six pack rings, rope, shoe, paper straw).

**Dropped for having < 10 instances in all of TACO** (left to the cloud VLM):
`food_waste` (8), `battery` (2), `medicine_strip_bottle` (7: 6 aluminium + 1 carded blister pack).

## Class order (fixed; equals model output order)
`0 pet_bottle, 1 glass_bottle, 2 metal_can, 3 cardboard, 4 tetra_pak, 5 paper_newspaper, 6 plastic_carry_bag,
7 multilayer_wrapper, 8 thermocol, 9 plastic_container, 10 paper_cup, 11 soiled_tissue`

## Splits
70/15/15 target **by TACO batch** (batch = upload source; no batch and no image in two splits).
Batch assignment: seeded (seed 0) search over 2,000 batch permutations, keeping those with 12–19 % of
images in val and test each, and picking the one with the best worst-case per-class share in val/test.

| split | batches | images |
|---|---|---|
| train | 2, 3, 4, 5, 8, 9, 10, 12, 13, 14 | 990 |
| val | 1, 7 | 228 |
| test | 6, 11, 15 | 282 |

Instances per class per split: `ml/class_counts.csv`.

| class | train | val | test | total |
|---|---|---|---|---|
| pet_bottle | 171 | 65 | 99 | 335 |
| glass_bottle | 83 | 14 | 13 | 110 |
| metal_can | 158 | 69 | 36 | 263 |
| cardboard | 113 | 35 | 53 | 201 |
| tetra_pak | 18 | 19 | 8 | 45 |
| paper_newspaper | 90 | 20 | 23 | 133 |
| plastic_carry_bag | 390 | 67 | 89 | 546 |
| multilayer_wrapper | 209 | 31 | 59 | 299 |
| thermocol | 62 | 29 | 49 | 140 |
| plastic_container | 173 | 33 | 34 | 240 |
| paper_cup | 34 | 18 | 15 | 67 |
| soiled_tissue | 29 | 7 | 6 | 42 |

## Known biases and gaps
- Outdoor litter (woods, roads, beaches), mostly in Europe. Single, often crumpled, items on natural ground,
  not mixed household bags on Indian floors or bins.
- No wet-waste classes (food waste has 8 boxes), no sanitary classes, and almost no special-care items.
- Several classes are tiny (tetra_pak, soiled_tissue, paper_cup: fewer than 70 boxes in total), so their
  test AP rests on 6–15 boxes and is very noisy.
- The remap merges visually different things (for example "Plastic film" → plastic_carry_bag, "Plastic lid" → plastic_container).
- The project plan's targets (≥ 1,000 images, ≥ 3,000 boxes, ≥ 60 instances per class) are **not met**:
  1,500 images but 2,421 boxes, and 3 of 12 classes have fewer than 60 instances.
