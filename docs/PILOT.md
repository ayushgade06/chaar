# Pilot protocol (not yet run)

Chaar has **not** been field-tested. This is the protocol for a first pilot, so results can be trusted when they exist.

**Setting:** one housing society, 40–80 flats, one or two collectors, 4 weeks. Society committee consent in writing.
Residents are told via a notice and the door card. Photos show bags only.

**Week 0, baseline (no feedback):** collectors scan as normal, household cards are not shared. This measures true starting contamination
without the intervention.

**Weeks 1–4, intervention:** cards shared after each scan (door card + WhatsApp), monthly report to the committee.

**Measures (from the database, no new collection):**
- % bags fully segregated per week, by declared stream. Primary outcome: week 4 vs week 0.
- Special-care items intercepted; ₹ recyclables at risk.
- Verifier abstention rate and human-correction rate (proxy for model error), checked against a weekly **blind audit**: 30 random bags
  hand-sorted by a volunteer and compared with Chaar's verdict.
- Collector time per bag (door-to-capture latency is logged).

**Honesty rules:** pilot data stays in a non-demo society (`is_demo = false`), so `/impact` reports it as real. Report all weeks, including
any where nothing improved. No synthetic data in any pilot chart.
