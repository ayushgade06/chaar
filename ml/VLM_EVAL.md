# Verifier ablation (detector only vs detector + Claude)

Run: 2026-12-12T08:09:00.857Z · model `claude-haiku-5-5` · 20 golden test images (TACO test split, not trained on) · router τ_lo 0.1, τ_hi 0.86.
Script: `scripts/vlm-eval.mts`. Labels compared per image as sets (an item class present or not), micro-averaged. Items the verifier marked "not sure" are excluded from the hybrid set.

| | label precision | label recall | "dry bag segregated?" verdict agrees with ground truth |
|---|---|---|---|
| Detector only | 36.4% | 26.7% | 20/20 |
| Detector + verifier | 84.0% | 70.0% | 20/20 |

Verifier calls: 20/20 ok · latency p50 4434 ms, max 7186 ms · tokens per image: 2581 in / 506 out.

**Caveats.** 20 images is a small sample; TACO is outdoor litter, not Indian household bags; TACO labels are incomplete (unlabelled items
the verifier finds count as false positives here, which penalises the hybrid). Treat this as a smoke-level ablation, not a benchmark. The verdict column is uninformative here: almost every TACO label in this set is a dry item, so both arms trivially agree that a "dry" bag is segregated.

| image | ground truth | detector | detector + verifier | verifier |
|---|---|---|---|---|
| batch_11__000000.jpg | thermocol, cardboard | plastic_carry_bag, cardboard | thermocol | ok |
| batch_11__000001.jpg | thermocol, cardboard | cardboard, paper_cup, thermocol | thermocol | ok |
| batch_11__000002.jpg | thermocol | plastic_carry_bag | thermocol | ok |
| batch_11__000003.jpg | cardboard, thermocol | plastic_carry_bag, cardboard | cardboard | ok |
| batch_11__000004.jpg | thermocol, cardboard | plastic_carry_bag | plastic_carry_bag, thermocol, cardboard | ok |
| batch_11__000005.jpg | cardboard, thermocol | multilayer_wrapper | thermocol, cardboard | ok |
| batch_11__000006.jpg | cardboard | — | cardboard | ok |
| batch_11__000007.jpg | thermocol | — | — | ok |
| batch_11__000008.jpg | thermocol, cardboard | plastic_carry_bag, pet_bottle | thermocol | ok |
| batch_11__000009.jpg | plastic_carry_bag, cardboard | cardboard | cardboard, plastic_carry_bag | ok |
| batch_11__000010.jpg | cardboard | multilayer_wrapper | cardboard | ok |
| batch_11__000011.jpg | cardboard | — | cardboard | ok |
| batch_11__000012.jpg | cardboard | cardboard | cardboard | ok |
| batch_11__000013.jpg | cardboard | — | cardboard | ok |
| batch_11__000014.jpg | cardboard, thermocol | multilayer_wrapper, cardboard | cardboard, plastic_container | ok |
| batch_11__000015.jpg | thermocol | plastic_carry_bag | thermocol | ok |
| batch_11__000016.jpg | cardboard, thermocol | plastic_carry_bag, cardboard | cardboard | ok |
| batch_11__000017.jpg | thermocol | multilayer_wrapper | thermocol | ok |
| batch_11__000018.jpg | plastic_carry_bag | — | plastic_carry_bag | ok |
| batch_11__000019.jpg | pet_bottle, thermocol | metal_can | metal_can, plastic_container | ok |
