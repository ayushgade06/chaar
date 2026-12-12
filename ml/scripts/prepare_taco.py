"""Download TACO (CC BY 4.0, zenodo.org/record/3587843), remap to Chaar labels, write YOLO dataset.

Output: ml/data/taco_chaar/{images,labels}/{train,val,test}, ml/data/taco_chaar/data.yaml,
        ml/data_manifest.json, ml/class_counts.csv
Images: TACO's 640px thumbnails (img.tacodataset.org/thumb/*_640.jpg) -- training is at imgsz 640 anyway.
Split: 70/15/15 by TACO batch (source), deterministic (seed 0).
"""
import csv, json, random, shutil, sys, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageOps

ML = Path(__file__).resolve().parents[1]
RAW = ML / "data" / "taco_raw"
OUT = ML / "data" / "taco_chaar"
ANN_URL = "https://raw.githubusercontent.com/pedropro/TACO/master/data/annotations.json"
SEED = 0
MIN_INSTANCES = 10

# Fixed class order (model order). Classes dropped for < MIN_INSTANCES are removed below, order of the rest kept.
CANDIDATES = ["pet_bottle", "glass_bottle", "metal_can", "cardboard", "tetra_pak", "paper_newspaper",
              "plastic_carry_bag", "multilayer_wrapper", "thermocol", "plastic_container", "paper_cup",
              "food_waste", "soiled_tissue", "battery", "medicine_strip_bottle"]
REMAP = {  # exact TACO category names (data/annotations.json)
    "Clear plastic bottle": "pet_bottle", "Other plastic bottle": "pet_bottle",
    "Glass bottle": "glass_bottle", "Glass jar": "glass_bottle",
    "Drink can": "metal_can", "Food Can": "metal_can",
    "Corrugated carton": "cardboard", "Pizza box": "cardboard", "Egg carton": "cardboard",
    "Other carton": "cardboard", "Meal carton": "cardboard",
    "Drink carton": "tetra_pak",
    "Normal paper": "paper_newspaper", "Magazine paper": "paper_newspaper",
    "Wrapping paper": "paper_newspaper", "Paper bag": "paper_newspaper",
    "Single-use carrier bag": "plastic_carry_bag", "Polypropylene bag": "plastic_carry_bag",
    "Garbage bag": "plastic_carry_bag", "Plastic film": "plastic_carry_bag",
    "Crisp packet": "multilayer_wrapper", "Other plastic wrapper": "multilayer_wrapper",
    "Plastified paper bag": "multilayer_wrapper",
    "Styrofoam piece": "thermocol", "Foam cup": "thermocol", "Foam food container": "thermocol",
    "Disposable plastic cup": "plastic_container", "Other plastic cup": "plastic_container",
    "Spread tub": "plastic_container", "Tupperware": "plastic_container",
    "Disposable food container": "plastic_container", "Other plastic container": "plastic_container",
    "Plastic lid": "plastic_container",
    "Paper cup": "paper_cup",
    "Food waste": "food_waste",
    "Tissues": "soiled_tissue",
    "Battery": "battery",
    "Aluminium blister pack": "medicine_strip_bottle", "Carded blister pack": "medicine_strip_bottle",
}


def fetch(url, dest):
    if dest.exists() and dest.stat().st_size > 0:
        return True
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "chaar-ml/1.0"})
            dest.write_bytes(urllib.request.urlopen(req, timeout=60).read())
            return True
        except Exception as e:  # retry, then report
            err = e
    print("FAILED", url, err, file=sys.stderr)
    return False


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    ann_path = RAW / "annotations.json"
    fetch(ANN_URL, ann_path)
    d = json.loads(ann_path.read_text())
    cat_name = {c["id"]: c["name"] for c in d["categories"]}
    unknown = set(REMAP) - set(cat_name.values())
    assert not unknown, f"REMAP names not in TACO: {unknown}"

    totals = Counter(REMAP[cat_name[a["category_id"]]] for a in d["annotations"] if cat_name[a["category_id"]] in REMAP)
    dropped = {c: totals[c] for c in CANDIDATES if totals[c] < MIN_INSTANCES}
    classes = [c for c in CANDIDATES if c not in dropped]
    cls_idx = {c: i for i, c in enumerate(classes)}
    print("dropped (<%d instances):" % MIN_INSTANCES, dropped)

    # download thumbnails
    imgs = {im["id"]: im for im in d["images"]}
    (RAW / "thumbs").mkdir(exist_ok=True)
    local = lambda im: RAW / "thumbs" / im["file_name"].replace("/", "__")
    def get(im):
        if im.get("flickr_640_url"):
            return fetch(im["flickr_640_url"], local(im))
        # no thumbnail: fetch original, downsize to 640 long edge, bake pixels in annotation orientation, drop EXIF
        dest = local(im)
        if dest.exists():
            return True
        full = RAW / "full" / dest.name
        if not fetch(im["flickr_url"], full):
            return False
        with Image.open(full) as t:
            if abs(t.width / t.height - im["width"] / im["height"]) > 0.02:
                t = ImageOps.exif_transpose(t)
            t = t.convert("RGB")
            t.thumbnail((640, 640), Image.LANCZOS)
            t.save(dest, quality=90)
        return True
    (RAW / "full").mkdir(exist_ok=True)
    with ThreadPoolExecutor(16) as ex:
        ok = list(ex.map(get, imgs.values()))
    print(f"downloaded {sum(ok)}/{len(ok)}")

    # per-image labels
    labels = {i: [] for i in imgs}
    for a in d["annotations"]:
        lab = REMAP.get(cat_name[a["category_id"]])
        if lab in cls_idx:
            im = imgs[a["image_id"]]
            x, y, w, h = a["bbox"]
            W, H = im["width"], im["height"]
            x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
            if x1 - x0 < 1 or y1 - y0 < 1:
                continue
            labels[a["image_id"]].append((cls_idx[lab], (x0 + x1) / 2 / W, (y0 + y1) / 2 / H, (x1 - x0) / W, (y1 - y0) / H))

    # sanity: thumbnail aspect must match annotation dims (rotation/EXIF problems otherwise)
    usable = []
    for i, im in imgs.items():
        p = local(im)
        if not p.exists():
            continue
        with Image.open(p) as t:
            tw, th = t.size
            orient = t.getexif().get(0x0112, 1)
        if orient not in (1, None) or abs(tw / th - im["width"] / im["height"]) > 0.02:
            print("skip (orientation/aspect mismatch)", im["file_name"], (tw, th), (im["width"], im["height"]), orient)
            continue
        usable.append(i)

    # split by batch: deterministic search over batch permutations for ~70/15/15 images, best class coverage
    batches = sorted({imgs[i]["file_name"].split("/")[0] for i in usable}, key=lambda b: int(b.split("_")[1]))
    by_batch = {b: [i for i in usable if imgs[i]["file_name"].startswith(b + "/")] for b in batches}
    n = len(usable)
    rng = random.Random(SEED)
    best = None
    for _ in range(2000):
        perm = batches[:]
        rng.shuffle(perm)
        assign, acc = {}, {"test": 0, "val": 0}
        for b in perm:
            s = "test" if acc["test"] < 0.15 * n else "val" if acc["val"] < 0.15 * n else "train"
            assign[b] = s
            if s != "train":
                acc[s] += len(by_batch[b])
        if not all(0.12 * n <= acc[s] <= 0.19 * n for s in acc):
            continue
        cnt = {s: Counter() for s in ("train", "val", "test")}
        for b, s in assign.items():
            for i in by_batch[b]:
                cnt[s].update(l[0] for l in labels[i])
        score = min(cnt[s][c] / max(1, sum(cnt[t][c] for t in cnt)) for s in ("val", "test") for c in range(len(classes)))
        if best is None or score > best[0]:
            best = (score, assign, cnt)
    _, assign, cnt = best

    if OUT.exists():
        shutil.rmtree(OUT)
    manifest = {"source": "TACO (pedropro/TACO, zenodo 10.5281/zenodo.3587843), CC BY 4.0", "seed": SEED,
                "classes": classes, "dropped_classes": dropped, "batch_split": assign,
                "splits": {"train": [], "val": [], "test": []}, "credits": {}}
    for i in usable:
        im = imgs[i]
        s = assign[im["file_name"].split("/")[0]]
        stem = im["file_name"].replace("/", "__").rsplit(".", 1)[0]
        for sub in ("images", "labels"):
            (OUT / sub / s).mkdir(parents=True, exist_ok=True)
        shutil.copy(local(im), OUT / "images" / s / f"{stem}.jpg")
        (OUT / "labels" / s / f"{stem}.txt").write_text("".join(f"{c} {x:.6f} {y:.6f} {w:.6f} {h:.6f}\n" for c, x, y, w, h in labels[i]))
        manifest["splits"][s].append(f"{stem}.jpg")
        manifest["credits"][f"{stem}.jpg"] = im["flickr_url"]
    for s in manifest["splits"]:
        manifest["splits"][s].sort()

    (OUT / "data.yaml").write_text(f"path: {OUT.as_posix()}\ntrain: images/train\nval: images/val\ntest: images/test\n"
                                   f"names:\n" + "".join(f"  {i}: {c}\n" for i, c in enumerate(classes)))
    (ML / "data_manifest.json").write_text(json.dumps(manifest, indent=1))
    with open(ML / "class_counts.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["class_id", "class", "train", "val", "test", "total"])
        for c, name in enumerate(classes):
            w.writerow([c, name, cnt["train"][c], cnt["val"][c], cnt["test"][c], sum(cnt[s][c] for s in cnt)])
        w.writerow(["", "images", *(len(manifest["splits"][s]) for s in ("train", "val", "test")), len(usable)])
    print("batch split:", assign)
    print((ML / "class_counts.csv").read_text())


if __name__ == "__main__":
    main()
