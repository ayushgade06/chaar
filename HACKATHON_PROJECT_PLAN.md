# HACKATHON_PROJECT_PLAN.md: Arbiter Hacks V1

> **Prepared:** 2026-12-10 · **Builder:** solo student developer (PICT Pune, IT, 2028) · **Planning assumption:** 30 calendar days of development (as instructed)
>
> **Labels used throughout:** **[V]** verified from an official or primary source (URL given) · **[S]** secondary source or news, not independently confirmed · **[H]** hypothesis or strategic judgement · **[E]** estimate

---

## ⚠️ Read first: two time-sensitive facts

1. **The real deadline is 11 days away.** Submissions close **Dec 21, 2026, 10:30 AM IST** **[V]** (https://arbiter-hacks-v1.devpost.com/details/dates). As instructed, this plan assumes 30 days of development. If the real deadline governs, use **Appendix A (11-day compressed cut)**, which keeps the same product and the same signature demo but drops the P1 and P2 scope.
2. **Two rules are unresolved.** The official rules are silent on pre-existing work and on AI coding tools. Participants have asked on the forum and no organizer has answered **[V]** (https://arbiter-hacks-v1.devpost.com/forum_topics/45746-question-pre-event-work-and-ai-coding-tools). Mitigation: start a **fresh public repo now**, keep an honest commit history, and disclose AI-assisted development in the README.

---

## Table of contents
1. Hackathon summary
2. Eligibility verification
3. Research findings (organizer, sponsors, prizes, rubric)
4. Previous-edition analysis
5. Comparable-hackathon analysis
6. Judge intelligence
7. Country-specific opportunity analysis (India / Pune)
8. Reverse engineering what wins
9. Memorability and judge-engagement strategy
10. Opportunity spaces
11. Generated project ideas (11)
12. Weighted idea scoring and sensitivity analysis
13. Top-3 shortlist
14. Final selected project: **Chaar**
15. Winning strategy
16. Product requirements
17. Technical architecture
18. Feature specifications
19. Database and API design
20. UI/UX direction
21. 30-day implementation milestones
22. Testing and acceptance criteria (consolidated)
23. Final submission checklist
24. References
- Appendix A: 11-day compressed cut
- Appendix B: Demo video script
- Appendix C: Devpost write-up skeleton

---

## 1. Hackathon summary

| Item | Detail |
|---|---|
| Name | Arbiter Hacks V1 (Devpost) **[V]** |
| Format | Online, public **[V]** |
| Registrants | ~2,090 **[V]** (Devpost API) |
| Submission window | Oct 20, 2026, 9:30 PM IST → **Dec 21, 2026, 10:30 AM IST** **[V]** |
| Judging | Dec 21 → Dec 31, 2026; winners announced Dec 31, 10:30 PM IST **[V]** |
| Tracks | **General** (anything) and **Theme: Rethinking Waste** (reduce, sort or recycle waste). One submission per team, one track only, and you can switch before the deadline **[V]** |
| Cash | 1st General $2,100 · 1st Theme $2,100 · 2nd General $1,550 · 2nd Theme $1,550 · Participation $500 **[V]** |
| Credits | 1st: $1000 Adaption + $1000 Deployxa · 2nd: $1000 Adaption + $500 Deployxa · Participation: $500 Adaption **[V]** |
| Extra categories (rules page, all "TBD") | General: Most Social Impact, Best Pitch · Theme: **Best ML Usage**, Best Pitch **[V]** |
| Required submission | Public repo · 2–3 min demo video on YouTube or Vimeo · write-up (what it does, how you built it, what's next) · **Theme only:** one paragraph on the specific waste problem and how you'd measure success **[V]** |
| Disqualifiers | Missing the repo or the video · late submission · Theme projects where waste is "bolted on" (counted as General) **[V]** |

**Judging rubrics [V]:**

| General (100) | | Theme: Rethinking Waste (100) | |
|---|---:|---|---:|
| Technical execution | 35 | **Impact on the waste problem** | **35** |
| Innovation and originality | 25 | Technical execution | 25 |
| Completeness and polish | 25 | **Feasibility (could it actually be deployed?)** | **20** |
| Presentation and demo clarity | 15 | Presentation and demo clarity | 20 |

---

## 2. Eligibility verification

| Requirement | Status | Evidence / explanation |
|---|---|---|
| Solo participation | ✅ **Eligible** | "Team size: [1 to 4]. [Solo entries allowed.]" (/rules) and "Form a team of [1 to 4] or go solo" (overview) **[V]** |
| Online participation | ✅ **Eligible** | Listed as "Online". No live or in-person judging found; judging is on the video and write-up **[V]** |
| Country (India) | ✅ **Eligible** | "All countries/territories, excluding standard exceptions". Devpost's standard exceptions are Brazil, Quebec, Cuba, Iran, North Korea, Crimea, Russia and other OFAC-designated countries. India is not on the list **[V]** (https://help.devpost.com/article/144-what-are-the-standard-exceptions-for-global-eligibility) |
| Age (20) | ✅ **Eligible** | "Ages 13+ only" **[V]** |
| Student (PICT, 2028) | ✅ **Eligible** | "Students only" and "Companies/professional organizations excluded" **[V]**. Keep your PICT ID in case you're asked to verify |
| Pre-existing projects | ⚠️ **Unspecified** | No rule found. Forum question unanswered **[V]**. Build a fresh repo inside the window (the window opened Oct 20, so a new build now is clearly compliant) |
| AI tools / AI-generated code | ⚠️ **Unspecified** | No rule found **[V]**. Disclose AI assistance in the README; using a cloud LLM API in the product itself is normal practice |
| Open source / IP | ⚠️ **Unspecified** | Only a "public code repository" is required. Use the MIT licence for code, CC BY 4.0 for the dataset, and note the AGPL-3.0 detector library (§17.6) |
| Other | ℹ️ | The Devpost session in your Chrome already shows "You're registered for this hackathon" **[V]**. Choose the **Theme track** in the submission form |

**Decision: ELIGIBLE. Proceed.** Confidence is high on the hard gates (solo, online, India, age, student). The only open items are the two unanswered rules, and the mitigation above covers them.

---

## 3. Research findings

### 3.1 Organizer
- Devpost lists the organization as **"Arbiter"**. No earlier Arbiter hackathons were found **[V]**.
- The contact email belongs to **Aaryav Lal**, who is also listed as a judge from **AXEIS**. AXEIS is "a student-led, adult-advised 501(c)(3) nonprofit" in San Diego (https://www.axeis.org/) **[V]**. Aaryav is a high-school student in San Diego who built the AXEIS ESP32 robotics IDE **[S]**.
- Other logos on the page: AXEIS, Open Coding Society, SBZ Technology, Core Minds, Adaption Labs, Deployxa **[V]**.
- Discord "Arbiter Hacks" has about 164 members **[V]**, so the community is small even though registrations are about 2,090.
- An earlier listing showed different dates and a $300 pool, so the event was scaled up mid-way **[S]** (startupgrantsindia.com).
- **Interpretation [H]:** this is a student-run event with a professional, volunteer judge panel. The organizers want "potential impact and usability" (the tagline: *"Open innovation for all, submit projects that have potential impact and usability!"*). The Theme track exists to reward projects where waste is the point. The phrase "a working solution beats a clever one that can't ship" signals the judges will check whether something actually works and could be used.

### 3.2 Sponsors
| Sponsor | What it is | Implication |
|---|---|---|
| **Adaption Labs** (adaptionlabs.ai) | "Full stack platform for custom model training, data optimization, and continuous learning at inference" **[V]** | No integration prize. Thematically aligned with a model that learns continuously from field corrections, which is part of our design (§17.5). Mention the fit; don't depend on their API |
| **Deployxa** (deployxa.com) | "The AI-native cloud provider": web apps, APIs, CLI, MCP; free tier **[V]** | No integration prize. Optional P2 mirror deployment |

**Decision:** sponsor integration carries no scoring weight here. Don't spend core time on it.

### 3.3 What the rubric really rewards (Theme) [H]
- **Impact (35):** a *specific* waste problem with a *measurable* outcome. The required "how you'd measure whether it worked" paragraph shows judges look for metrics.
- **Feasibility (20):** cheap to run, works on real phones and in real conditions, fits an existing workflow, has an obvious deployer.
- **Technical (25):** visible depth (real trained model, evaluation numbers), not an API wrapper.
- **Presentation (20):** worth almost as much as feasibility. A tight 2–3 minute video is a scoring weapon.

---

## 4. Previous-edition analysis

**This is V1. No previous edition and no past winners exist [V]**, and the project gallery is not yet published **[V]**. Sections 5 and 8 use comparable hackathons instead.

**One live competitor is visible.** **SortStream AI** (https://github.com/diusazzad/sortstream-ai) is a public Arbiter Hacks V1 Theme submission **[V]**:
- an industrial conveyor console with a tripwire tracker and EPA WARM CO2e estimates (FastAPI, React, Render);
- its README admits it runs on a **synthetic conveyor with no trained weights**.

The judge-research pass also found at least 10 public Theme-track repos, several of them CV bin-sorters **[S]**: WasteSight AI, Which Bin?, Bin Guide, CurbCheck, PILAH, SortBD, Off The Bin, Fix It Don't Bin It, TrayLine, ShelfShift. **Takeaway:** a generic "photo → which bin" app will look like the field. Real data, a real model, a real context and real measurement will not.

---

## 5. Comparable-hackathon analysis

| Project | Event / placement | Core idea | Why it plausibly won |
|---|---|---|---|
| RecycLENS | HooHacks 2025, 1st Sustainability **[V]** | Photo → recycle/compost/trash (fine-tuned classifier) | Tied to a cited cost ($300M/yr contamination). A cliché idea, but with crisp framing |
| EcoBite | TreeHacks 2025, sponsor 1st **[V]** | Food photo → weight of food wasted | Quantified impact (EPA 8% GHG figure); sponsor-tech prize |
| Waste Watcher AI | Cornell Food Hackathon, top prize **[V]** | Leftover-food vision → operator portion and menu actions | **Actionable output for an operator**, not a label |
| Spoon Share | Google Solution Challenge 2024, global top 3 **[V]** | Surplus event food → people in need, with verification | Local real-world flow, SDG framing |
| Sorty McSortface | PennApps XVI, grand prize **[V]** | Mechanical CV sorting bin | Working hardware |
| Trashé | Azure AI Hackathon 2019, 1st **[V]** | Custom Vision smart bin, reproducible | End-to-end system, published build |
| EcoLoop | Kathmandu waste hackathon 2025, 1st **[V]** | Household sorting tracker with rewards | Local municipal fit |
| Sortacle | Hack@Brown (overall win, **[S]** only) | Pi bin + YOLO-World open-vocabulary detection, <200ms | **Explained the ML choice** and showed latency |
| MaterialOps | "Play with Purpose" (Best Overall, **[S]**) | Stadium waste → recovery batches and routes; on-device TFLite | Named real venue, operational logistics |

**General-track pattern 2025–26 [V]:** TreeHacks 2025 Hawkwatch (real-time CV alerts), TreeHacks 2026 Shepherd (CV smart cane), Bolt 2025 Tailored Labs (AI video editor), Agno agent winners (multi-agent systems and dev tools). The common thread is CV or agents tied to a *physical or operational action*.

**Saturated clichés [S/E]:** dozens or hundreds of Devpost projects named EcoSort, SmartBin, GreenSort and similar. Devpost adds suffixes to repeated names (`smartbin-39uvdx`, `ecosort-kaf0nv`). The usual clichés are:
1. photo-to-bin classifier;
2. Pi smart bin;
3. gamified points;
4. food-donation marketplace;
5. fill-level route optimisation;
6. recycling-centre map;
7. carbon dashboard.

---

## 6. Judge intelligence

Sources were search snippets of LinkedIn, GitHub and other Devpost judge listings. Devpost returned 403 to direct fetches, so the listing was confirmed through the logged-in browser and snippets. Confidence is per row.

| Judge | Background (verified level) | Technical expertise | Relevant interests | Potential alignment with our project |
|---|---|---|---|---|
| Suman Debnath | Director DevRel & Product, Crusoe; ex-Anyscale, ex-AWS Principal ML Dev Advocate **[V-High]** | ML infra, inference, RAG, visual document retrieval | Crusoe turns wasted energy into compute | **Strong:** a hybrid edge detector + VLM pipeline with real eval numbers |
| Nisarg Shah | Staff ML Engineer, Uber **[S-Med]** | Production ML | n/a | **Strong:** calibration, routing, latency and cost per scan |
| Maha Zainab | CS PhD researcher, Auburn; IR, ML, LLM reliability **[V-High]** | LLM reliability | Many hackathons | **Strong:** abstention ("needs human check"), calibrated confidence, honest eval |
| "Doshi" (likely Prakshal Doshi, Apple AI infra/MLOps) | **[S-Low/Med]** | MLOps | Serial judge | Model versioning and the retrain loop |
| Anudeep Bonagiri | CEO Cruze (fuel-saving truck convoys); UTSA **[V-High]** | Logistics software, RAG research | Measurable efficiency impact | **Strong:** before/after pilot metrics |
| Gayathri Chilukala | SWE Microsoft (now AI/ML Eng GEICO per LinkedIn); 14+ judged events **[V-High]** | LLM deployment, RAG; image-input apps | n/a | CV + LLM product polish |
| Sharath Chandra Kampili | Staff Enterprise Architect, Cockroach Labs; ex-AWS DB SA **[V-High]** | Databases, distributed SQL, pgvector | n/a | Clean data model and auditability |
| Tanya Kapoor | Sheladia Associates (civil/transportation/environmental consulting); title unknown **[Low]** | Unknown | Firm does environmental studies | Possible civic/infrastructure realism (unverified) |
| Fenil Shah | Senior SWE, Amazon; very prolific judge **[V-High]** | Backend/distributed | n/a | Polish and working end-to-end flow |
| Ravi S. Thadishetti | Senior SWE, PayPal; serial judge **[V-High]** | SWE, DL cert | n/a | General execution |
| Andrei Tcarevskii | Senior SWE, AWS; patents; ClickHouse contributor **[S-Med]** | Cloud infra | n/a | General execution |
| Aditya Shrivastava | SWE, Barclays; serial judge **[S-Med]** | Fintech SWE | n/a | General |
| Nikhil Singh | Lead SWE, U.S. Bank **[S-Med]** | Payments | n/a | General |
| Sudheer Kumar Pratap | U.S. Bank (listing only) **[Low]** | n/a | n/a | n/a |
| Sindhu B. Dinesh | SDE2, Goldman Sachs **[S-Med]** | SWE | n/a | General |
| Bhargav K Korrapati | Sr SWE, Gateway Solutions **[S-Med]** | SWE, cloud | n/a | General |
| Aishwarya K. Putlumbath | Business Analyst, AMD **[S-Med]** | Data analysis | n/a | Dashboard and metrics clarity |
| Allan Dabre | Risk & Compliance, PwC **[S-Med]** | IT controls, AI compliance | n/a | **Good:** the regulatory-compliance angle (SWM Rules 2026 reporting) |
| Prabhas Kumar | Consultant, BCG **[S-Med]** | Strategy | n/a | **Good:** feasibility, who pays, deployment path |
| Umar Akhtar | Web & AI/ML dev, WeblyPro **[S-Med]** | AI/ML, web | Explainable AI (NutriGuard) | Explanations of each decision |
| Ayesha Andleeb | Section Leader, Stanford Code in Place **[V-High]** | Python, teaching | Serial judge | Clarity of the demo |
| Vibhuti Bhutalia | Founder, Intellia **[S-Med]** | AI product | n/a | Product polish |
| Aaryav Lal | AXEIS; likely organizer **[S-Med]** | Robotics, web | n/a | Impact + usability (the event tagline) |
| Zubair Jamil, M. Rumman Aslam, Fahad Mehfooz, Sachin Gurjar | AI-related titles; details not found **[Low]** | n/a | n/a | n/a |

**Panel profile [H, evidence-based]:** most judges are software and ML engineers at large tech and finance companies, plus consultants and student founders. Many are serial Devpost judges, likely skimming many entries quickly. None is a verified waste or environmental specialist. **Implications:**
1. The first 20 seconds of the video and the first screenshot matter enormously.
2. Visible ML rigour (eval table, calibration, latency) will be recognised.
3. The waste problem must be explained from zero. Don't assume they know India's 2026 rules.

Many panellists appear to be South Asian-origin, so an India-context problem will likely be *understood* quickly, but this is **not** a reason to choose it. We choose it because the problem is real and newly mandated (§7).

---

## 7. Country-specific opportunity analysis

### 7.1 Geography
- **Organizer:** San Diego, USA (student nonprofit link) **[S]**. **Judges:** mostly US-based **[S]**. **Scope:** global and online.
- **Builder:** Pune, India. Local relevance is therefore an **access advantage**, not a judge-pleasing tactic: real streets, real households, a real waste-picker cooperative, and real rules to build against.

### 7.2 The opening: India's waste law changed in April 2026
- **The rules:** Solid Waste Management Rules 2026, S.O. 388(E), notified Jan 27, 2026, **in force from Apr 1, 2026**, replacing the 2016 Rules **[V]** (PIB; newsonair).
- **Four streams:** segregation at source into **wet, dry, sanitary and *special care*** waste **[V]**. Special care covers paint and pesticide containers, CFLs, batteries, expired medicines, thermometers and syringes.
- **Bulk waste generators:** buildings over 20,000 m² of floor area, using 40,000 L/day of water, or producing 100 kg/day of waste. This **includes residential societies** **[S]**. They must process wet waste on-site or obtain **EBWGR** certificates, and register and report on a **centralised CPCB portal** **[S]** (Down To Earth, 16 Mar 2026).
- **Enforcement:** environmental compensation; spot fines by local bodies; byelaws due by March 2027 **[S]**.
- **The measurement gap:** national "segregation" figures count *wards*, not households. Door-to-door collection is claimed in about 97% of wards **[S]**, but **no measured household segregation rate exists** **[V: not found in any official source]**.

### 7.3 Pune specifics
- PMC generates about 2,800 TPD, of which about 1,100 TPD is wet, and processing capacity falls short **[S]**.
- **SWaCH**, a waste-picker cooperative of about 3,900 members, collects door to door from more than 40 lakh residents. The PMC contract runs to Jan 2029 **[S]**.
- PMC's last published segregation figure is about 50% (old). In July 2025, 15–20% of night-collected waste was mixed **[S]**.
- Pune fell to **12th** in Swachh Survekshan 2025-26 (10-lakh+ category) **[S]**. Indore uses six-stream segregation and Navi Mumbai ranked 1st **[S]**.
- **Dry-waste value is lost to contamination.** Multilayer packaging is about 70% of food packaging **[S]**. Scrap rates near Pune: newspaper ₹14–16/kg, cardboard about ₹8/kg, PET ₹15–25/kg, aluminium ₹149–165/kg **[S, aggregator]**. Wet or sanitary waste mixed into dry ruins those rupees for the waste picker, whose income depends on clean dry waste.
- **No open image dataset of Indian waste labelled by the four 2026 streams exists [V: not found].** The closest is a 234-image Indian dataset on IEEE DataPort.

### 7.4 Localized opportunities (evaluated)

| # | Local problem | Who feels it | Existing solutions | Gap | Solo in 30 days? | Scales internationally? |
|---|---|---|---|---|---|---|
| L1 | No household-level proof of four-stream segregation | Waste pickers (income), societies (compliance), PMC (enforcement) | Ward-level self-reporting; Swachhata app complaints | No measurement at the moment of handover | ✅ | ✅ any city with source-segregation rules (EU bio-waste mandates, Korea, US organics laws) |
| L2 | Societies don't know how to comply as bulk generators (EBWGR) | Society secretaries | Consultants; CPCB portal | Paperwork-heavy | ✅ | ⚠️ India-specific |
| L3 | Scrap price opacity | Households, kabadiwalas | ScrapUncle (NCR only), Recykal (B2B) | Pune household-facing gap | ✅ | ⚠️ |
| L4 | Fake complaint closures for dumping spots | Citizens, PMC | PMC Care 2.0 (about 15k pending) | Unverifiable closures | ✅ | ✅ |
| L5 | Dry-waste contamination at sorting sheds (DWCCs) | SWaCH sorters | Greyparrot (industrial, expensive) | Low-cost phone analytics | ⚠️ data access | ✅ |

### 7.5 Geographic strategy decision
**Local-first, globally scalable.** Build for Pune's April 2026 four-stream rule with real local items (milk pouches, puja flowers, newspaper-wrapped sanitary waste), and keep the stream definitions in a **rules-pack data table** so any city's rules plug in (e.g. a "San Diego 3-cart" pack as a P2 proof). This turns local specificity into a demo of generality, not a limitation.

---

## 8. Reverse engineering what wins

**Confirmed criteria (Theme rubric) [V]:** Impact 35 > Technical 25 > Feasibility 20 = Presentation 20.

**Ranked winning characteristics** (strategic synthesis of §5 and the rubric) **[H]:**

| Rank | Characteristic | Evidence |
|---|---|---|
| 1 | **Specific problem + measurable impact metric** | Rubric (35%) plus the mandatory "how you'd measure" paragraph; RecycLENS and EcoBite cited figures |
| 2 | **Actionable output for a real operator** (not a label) | Waste Watcher AI, MaterialOps |
| 3 | **It really works, on real data** | Rubric "working solution beats clever"; SortStream's synthetic weakness |
| 4 | **Visible technical depth with reasoning** | Sortacle explained its model choice and latency |
| 5 | **Real-world context and deployment path** | Spoon Share, WE app pilot, Oscar Sort's campus training |
| 6 | **A crisp 2–3 minute demo** | 20% of the rubric; serial judges |
| 7 | Hardware | Wins big in-person events; optional and risky online |

---

## 9. Memorability and judge-engagement strategy

- **10-second hook:** *"Since April 2026, Indian law requires every home to split its trash four ways. Nobody can check whether they do. Chaar checks, with one photo, at the doorstep, offline, in Marathi."*
- **Visual identity:** a bold four-colour system mapped to the four streams (green wet, blue dry, red sanitary, black-and-yellow special care) carried through the app, the QR door cards and the video.
- **Signature moment:** a waste picker scans a door QR and photographs a "dry" bag. Boxes snap onto items on-device in under a second, and the screen shows:
  - 🟥 *"Sanitary pad in dry bag"*
  - ⬛ *"AA battery: special care"*
  - *"Score 40/100 · ₹23 of recyclables at risk"*

  Then the household's phone opens a Marathi report card explaining exactly what to do. Finally, the dashboard shows a real 2-week pilot where segregation went from X% to Y%.
- **Memorable name:** **Chaar** (चार, "four"), with the tagline **"Four streams. One photo. Proof at every doorstep."**

**What makes it distinct from the field:** existing projects tell a *citizen* which bin to use. Chaar **measures compliance for the people who handle the waste**, against **a specific new law**, with a **published model and dataset**, and produces **numbers a city can act on**.

---

## 10. Opportunity spaces

| Space | Problem | Why now | Differentiation | Why it could win |
|---|---|---|---|---|
| A. Segregation measurement at handover | No household-level data; the 2026 rules require four streams | New law, compliance windows running | Measurement plus operator workflow, not citizen guidance | Impact metric is built in |
| B. Regulatory compliance for bulk generators | EBWGR, portal reporting | New law | Agentic paperwork | Niche; weak demo |
| C. Informal-sector economics | Price opacity, contamination loss | Scrap markets | Rupee-denominated impact | Emotional; marketplaces are cliché |
| D. Civic accountability | Fake complaint closures | PMC Care backlog | Photo-verified closure | Clear, but waste is secondary (the dumping) |
| E. Sorting-shed analytics | Phone-video material composition | Greyparrot too expensive | Low-cost composition analytics | Hard data access |
| F. Food waste in institutional kitchens | Hostel mess plate waste | Evergreen | Already done (Waste Watcher AI) | Less novel |
| G. General track: agent developer tooling | Debugging LLM agents | Agent boom | Crowded general pool | Fits builder skills |

---

## 11. Generated project ideas

Each card lists the pitch, users, solution and core functionality, innovation, stack, sponsor fit, differentiation, judge appeal, demo, signature feature, local relevance, risks and solo feasibility.

### Idea 1: **Chaar**, a doorstep four-stream segregation audit (Theme)
- **Pitch:** Turn a waste picker's 2-second photo into household-level proof of four-stream segregation, as India's SWM Rules 2026 require.
- **Problem:** No one measures whether homes segregate; contamination destroys dry-waste value; societies must keep compliance records.
- **Users:** waste pickers or collectors (SWaCH), housing-society managers, households; later, municipal officers.
- **Solution:** door QR → photo of bag → on-device detector boxes items → a cloud VLM verifies uncertain crops and catches missed hazards → rules engine gives a score, misplaced items and rupees at risk → multilingual household report card → society dashboard and monthly compliance report.
- **Innovation:** hybrid edge-and-cloud vision with calibrated abstention; first open four-stream Indian waste dataset; corrections feed retraining.
- **Stack:** Next.js PWA, ONNX Runtime Web, Ultralytics YOLO (trained on Kaggle or Colab), Claude vision (Haiku-class), Neon Postgres, Vercel Blob.
- **Sponsor fit:** the continuous-learning loop echoes Adaption's thesis; no direct integration.
- **Differentiation:** measures compliance for operators rather than guiding citizens; law-specific; real dataset.
- **Judge appeal:** ML depth (Suman, Nisarg, Maha), measurable impact (Anudeep), compliance (Allan), feasibility (Prabhas).
- **Demo:** live bag scan → instant boxes → Marathi report → pilot trend chart.
- **Signature:** "₹ at risk" plus the instant four-colour boxes.
- **Local relevance:** very high and evidence-based (§7).
- **Risks:** dataset effort; small-object recall (batteries); privacy of household photos.
- **Solo feasibility:** good, with a tight scope.

### Idea 2: **Society Compliance Copilot** (Theme)
- **Pitch:** An agent that walks a housing society through SWM 2026 bulk-generator duties and produces reports.
- **Users:** society secretaries.
- **Innovation:** RAG over rules plus form generation.
- **Demo:** chat → generated checklist and report.
- **Risks:** waste impact is indirect; generic "RAG + agent" look; weak visual demo.
- **Solo feasibility:** high.

### Idea 3: **KabadiRate** (Theme)
- **Pitch:** Photo of your scrap → rupee valuation and pickup by a nearby kabadiwala at transparent rates.
- **Innovation:** vision weight and material estimate. **Risks:** marketplace cold start; existing players (ScrapUncle, Recykal); hard to price accurately. **Solo feasibility:** medium.

### Idea 4: **Proof-of-Clean** (Theme or General)
- **Pitch:** Geo-verified before/after image matching so dumping-spot complaints can't be fake-closed.
- **Innovation:** image similarity, EXIF and geofence verification. **Risks:** waste is arguably secondary (governance); needs municipal adoption. **Solo feasibility:** high.

### Idea 5: **Thali Tracker** (Theme)
- **Pitch:** A camera over the hostel mess return counter measures plate waste by dish and suggests portion changes.
- **Risks:** close to Waste Watcher AI (a past winner); needs mess access. **Solo feasibility:** medium-high.

### Idea 6: **DWCC Lens** (Theme)
- **Pitch:** A phone video of a sorting-shed table → material composition, purity and value. Greyparrot for ₹0.
- **Innovation:** video tracking plus counting. **Risks:** needs shed access and data; overlaps SortStream's conveyor framing. **Solo feasibility:** medium-low.

### Idea 7: **Special Care Finder** (Theme)
- **Pitch:** Recognise batteries, medicines, CFLs and e-waste and route them to authorised drop points.
- **Risks:** data on drop points is sparse; small scope. **Solo feasibility:** high.

### Idea 8: **"Kya Phenku?"** multilingual voice assistant (Theme)
- **Pitch:** WhatsApp voice note in Marathi or Hindi → which of the four streams.
- **Risks:** citizen-guidance cliché; WhatsApp Business API friction. **Solo feasibility:** high.

### Idea 9: **Packaging Graveyard** (Theme)
- **Pitch:** Crowd-scanned barcodes of non-recyclable multilayer packaging → a public brand leaderboard and EPR pressure.
- **Risks:** impact is indirect; needs data volume. **Solo feasibility:** medium.

### Idea 10: **AgentReplay** (General)
- **Pitch:** A time-travel debugger for LLM agents: record, replay, fork and diff tool-call trajectories.
- **Risks:** crowded general pool; existing tools (LangSmith, Langfuse, AgentOps); waste-agnostic. **Solo feasibility:** high, and it fits the builder's skills.

### Idea 11: **SchemaShift** (General)
- **Pitch:** LLM-assisted Postgres-to-distributed-SQL migration with a verified-equivalence test harness.
- **Judge fit:** Sharath (Cockroach). **Risks:** narrow audience, dry demo. **Solo feasibility:** medium.

---

## 12. Weighted idea scoring

Scale 1–10. Weighted score = Σ(score × weight) × 10 → /100. Sponsor integration is scored low for all ideas because no sponsor prize exists **[V]**.

| # | Idea | Align 15 | Innov 15 | Tech 10 | Impact 10 | Feas 10 | Rubric 10 | Demo 10 | Sponsor 5 | Diff 5 | Judge 5 | Market 5 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Chaar** | 10 | 9 | 8 | 9 | 7 | 9 | 9 | 4 | 9 | 8 | 8 | **85.0** |
| 6 | DWCC Lens | 9 | 8 | 9 | 8 | 5 | 8 | 7 | 4 | 6 | 8 | 7 | 75.0 |
| 10 | AgentReplay (General) | 7 | 8 | 9 | 6 | 7 | 8 | 8 | 4 | 6 | 7 | 8 | 73.0 |
| 4 | Proof-of-Clean | 7 | 8 | 7 | 7 | 8 | 7 | 8 | 4 | 8 | 7 | 7 | 72.5 |
| 5 | Thali Tracker | 9 | 6 | 7 | 8 | 7 | 8 | 8 | 4 | 5 | 7 | 7 | 72.0 |
| 9 | Packaging Graveyard | 8 | 8 | 7 | 7 | 6 | 7 | 7 | 4 | 8 | 6 | 7 | 70.5 |
| 2 | Society Compliance Copilot | 8 | 7 | 7 | 7 | 8 | 7 | 5 | 4 | 8 | 6 | 8 | 69.5 |
| 3 | KabadiRate | 9 | 6 | 6 | 8 | 7 | 7 | 7 | 4 | 6 | 5 | 8 | 69.0 |
| 11 | SchemaShift (General) | 7 | 7 | 9 | 6 | 6 | 8 | 6 | 4 | 7 | 8 | 7 | 69.0 |
| 8 | "Kya Phenku?" voice bot | 8 | 6 | 6 | 7 | 9 | 6 | 7 | 4 | 5 | 6 | 7 | 67.0 |
| 7 | Special Care Finder | 8 | 6 | 6 | 7 | 8 | 7 | 6 | 4 | 6 | 6 | 6 | 66.0 |

**Score justifications (key ones):**
- **Chaar.** Align 10: waste is the whole product, and it maps to the rubric's "sort" and "reduce contamination". Innov 9: no compliance-measurement tool against the 2026 four-stream rule was found, and no four-stream dataset exists. Feas 7: dataset labelling is the main risk, and offline PWA and on-device inference carry moderate risk. Demo 9: the instant visual result plus rupee framing.
- **DWCC Lens.** Strong tech, but feasibility 5 because sorting-shed footage access is uncertain and the conveyor framing collides with SortStream.
- **AgentReplay.** High tech, but the General pool is larger and harder, existing tools are mature, and "impact" is weak.
- **Thali Tracker.** Penalised on differentiation (a past winner already did it).

### 12.1 Sensitivity analysis
| Weighting scheme | Chaar | Runner-up |
|---|---|---|
| Base (above) | **85.0** | DWCC 75.0 |
| Shift 5 points from innovation to feasibility | **84.0** | DWCC 73.5 / AgentReplay 72.5 |
| Pure official Theme rubric (Impact 35, Tech 25, Feas 20, Demo 20) | **83.5** | Thali 75.5 / DWCC 74.5 / Proof-of-Clean 74.0 |
| Pure official General rubric (Tech 35, Innov 25, Completeness≈Feas 25, Demo 15) | 81.5 | AgentReplay 81.0 |

**Conclusion:** Chaar leads under every reasonable weighting, by 8–10 points on Theme-style weights. It ties AgentReplay only under the General rubric, and the General pool is likely larger and more ambitious **[H]**. **Choose Chaar, Theme track.**

---

## 13. Top-3 shortlist

| | **Chaar** | **DWCC Lens** | **AgentReplay** |
|---|---|---|---|
| Strengths | New-law relevance, built-in impact metric, real dataset, strong visual demo | Deep CV, B2B value | Fits builder's skills, high technical ceiling |
| Weaknesses | Labelling effort; a photo classifier *at first glance* | Data access; conveyor overlap with SortStream | Not waste; mature competitors |
| Main risks | Small-object recall; pilot recruitment; privacy | No footage → fake demo | Judged against unbounded General entries |
| Competitive advantage | Only entry measuring compliance against SWM 2026, with a published dataset and pilot numbers | Low-cost Greyparrot | Fork and diff of agent runs |
| Memorability | High (four colours, ₹ at risk, Marathi card) | Medium | Medium |
| Country advantage | Strong and genuine | Medium | None |
| Could win because | Scores high on all four Theme criteria simultaneously | Technical wow | Technical wow |
| Could lose because | Judges glance and file it under "another bin classifier" → **mitigated by positioning (§15)** | Unconvincing data | Stronger General entries |

---

## 14. Final selected project: Chaar

**Project name:** **Chaar** (चार, "four")

**Tagline:** *Four streams. One photo. Proof at every doorstep.*

**One-sentence pitch:** Chaar lets a waste collector photograph a household's bag at the door and instantly see, on-device and offline, whether it follows India's new four-stream segregation law, what is misplaced, and how many rupees of recyclables are at risk. Every scan becomes household-level compliance data for the society and the city.

**Elevator pitch:** India's Solid Waste Management Rules 2026 (in force since April 1) require every household to separate waste into wet, dry, sanitary and special-care streams, and make housing societies accountable as bulk generators. But segregation is "measured" by counting wards, not bags, so nobody knows who complies. The people who *do* see every bag are waste pickers, like Pune's 3,900 SWaCH members, whose income depends on clean dry waste. Chaar gives them a 2-second check. A door QR identifies the flat, a photo of the bag runs through an on-device detector trained on Indian household waste, and a cloud vision-language model double-checks uncertain items and catches hazards like batteries. A rules engine then scores the bag, prices the recyclables put at risk, and sends the household a report card in Marathi, Hindi or English. Societies get a live dashboard and a monthly compliance report. We trained on **the first open dataset of Indian household waste labelled to the 2026 four streams**, and ran a 2-week pilot to measure whether feedback improves segregation.

**Problem statement:** source segregation is the foundation of every downstream recycling outcome, but in India it is now legally mandatory and still unmeasured at the household level. Contaminated dry waste loses value; special-care waste (batteries, medicines) leaks into landfills; and societies face compliance duties with no evidence trail.

**Target audience:**
1. *Primary operator:* door-to-door waste collectors (e.g. SWaCH members).
2. *Buyer:* housing societies (bulk waste generators) and their managers.
3. *Recipient:* households.
4. *Future:* ULB sanitary inspectors and NGOs.

**Solution:** a PWA with three surfaces:
- **Collector Scan** (QR → photo → instant verdict);
- **Household Card** (multilingual, no app install, opened from the QR or a WhatsApp link);
- **Society Dashboard** (trends, top misplaced items, special-care interceptions, ₹ recovered, printable monthly report).

**Core innovation:**
1. A **hybrid edge-and-cloud perception pipeline**: a fast on-device detector handles the common case offline, and a VLM handles only uncertain crops plus a hazard sweep. Thresholds are calibrated on a held-out set and the system **abstains** ("needs human check") instead of guessing.
2. **Rules-as-data**: the four-stream law is a versioned rules pack, so the same model serves other cities' rules.
3. **An open dataset** (the four-stream Indian household waste dataset, CC BY 4.0).
4. **A closed loop**: collector corrections become labelled data, and a v2 retrain shows a measured gain.

**Why now:** the rules took effect Apr 1, 2026; byelaws are due by Mar 2027; compliance windows are running **[S]**. Cheap phone NPUs and WebGPU make on-device detection feasible, and VLM costs make a "cloud only when unsure" design affordable.

**Why this hackathon:** the Theme rubric weights impact (35) and feasibility (20). Chaar's impact is *measured by design*: it produces the metric the rubric asks for. Feasibility rests on running on phones collectors already own, with no hardware and no GPU servers.

**Why this can win first place [H]:** it scores high on all four Theme criteria at once:
- **impact:** a specific, mandated problem with built-in metrics and pilot data;
- **technical:** trained model, eval, hybrid routing, on-device inference;
- **feasibility:** fits an existing collector workflow, near-zero marginal cost;
- **presentation:** a visual, instantly legible demo.

It also targets the "Best ML Usage" category with a published dataset and ablation.

**Why it is better than the alternatives:** the photo-to-bin crowd guides citizens with generic classes. Chaar measures compliance for operators against a real legal taxonomy, with real Indian items, and outputs aggregated, actionable data.

**Competitive differentiation:**

| vs. | Difference |
|---|---|
| RecycLENS / EcoSort-style classifiers | Operator-side, law-specific four streams, scores and aggregation, abstention, real dataset |
| Oscar Sort | No hardware; works at the household doorstep, not a campus bin; offline |
| SortStream AI | Real trained weights and real photos versus a synthetic conveyor; source segregation versus MRF |
| Swachhata app | Measurement of every bag versus citizen complaints |

**Sponsor integration strategy:** none required. Mention in the write-up that the corrections → retrain loop is exactly the continuous-learning pattern Adaption Labs targets. Optional P2: mirror deployment on Deployxa. Do not spend P0 time on either.

**Judge alignment:** ML rigour (Suman Debnath, Nisarg Shah, Maha Zainab, Doshi); measurable impact (Anudeep Bonagiri); compliance (Allan Dabre); feasibility and business model (Prabhas Kumar); polish (the serial SWE judges). The positioning stays secondary to the actual rubric.

**Country/regional relevance:** built on Pune's real system (SWaCH, PMC, SWM Rules 2026) and India-specific items (milk pouches, puja flowers, newspaper-wrapped sanitary waste, chai leaves, multilayer snack wrappers).

**Geographical expansion potential:** any jurisdiction with source-segregation mandates. The rules pack is data, and P2 includes one non-Indian pack as proof.

**Memorable signature feature:** the four-colour instant verdict with **"₹ at risk"**, followed by the household's Marathi report card.

**10-second hook:** *"India's new law says every home must split waste four ways. Nobody checks. Chaar checks in one photo."*

**Demo wow factor:**
- real-time on-device boxes, even in airplane mode;
- the VLM catching a battery the detector missed;
- a real pilot chart showing segregation improving.

**Major technical risks and mitigations:**

| Risk | Likelihood | Mitigation |
|---|---|---|
| Dataset too small → weak mAP | Med | Combine own photos (≥1,000) with relevant TACO classes; auto-label assist; VLM fallback covers low confidence; report honest numbers |
| Small objects (batteries, blister strips) missed | High | VLM hazard sweep on every scan; image size 640–800; dedicated class examples |
| Browser inference too slow on low-end phones | Med | Nano model, WebGPU→WASM fallback, 640px input; server-side ONNX fallback endpoint |
| Pilot participation low | Med | Recruit early (Day 3); own building, family, hostel; honest small-n reporting |
| Privacy of bag photos | Med | Waste photos only, no faces; flat IDs pseudonymous; raw images auto-deleted after 30 days; consent form |
| VLM latency or cost | Low | Only uncertain crops sent; Haiku-class model; cache by label |

**Feasibility assessment:** achievable solo in 30 days **if** P0 discipline holds. The critical path is dataset (Days 2–7) → model (Days 7–10) → browser inference (Days 10–12). Every other feature is conventional web work in the builder's core skill set.

---

## 15. Winning strategy

**Prioritise:**
1. **Impact (35):** the measurement story. Every screen should produce or show a metric (segregation rate, contamination rate, ₹ at risk, special-care intercepted). Ship the pilot numbers, however small, honestly.
2. **Technical (25):** one thing done exceptionally well, the perception pipeline with a published eval (mAP, per-stream precision and recall, latency p50/p95 on a real mid-range Android, cost per 1,000 scans, ablation of detector-only vs VLM-only vs hybrid).
3. **Feasibility (20):** say who deploys it (SWaCH and societies), what it costs (₹ per month), and that it works offline on ₹8k phones.
4. **Presentation (20):** the video carries the hook in the first 10 seconds and the signature scan by 0:40.

**What judges should notice immediately:** the four-colour boxes on a real Indian waste bag, and the line *"Mandatory since April 2026. Unmeasured until now."*

**What competitors will likely build:** photo-to-bin classifiers, smart bins, food-donation apps, carbon dashboards, conveyor simulators.

**How we differentiate:**
- **Operator, not citizen.** The user is the collector, not the household.
- **Law, not vibes.** Use the four 2026 streams, not "recyclable or not".
- **Data, not demo.** Real dataset, real eval, real pilot.
- **Aggregation, not a single answer.** Household, then society, then city.

**Mistakes to avoid:**
- calling it a "recycling classifier" anywhere;
- fake pilot numbers or simulated detections;
- a slow, wordy video intro;
- an untested deployed link;
- missing the Theme measurement paragraph;
- scope creep into marketplaces, rewards or route optimisation.

**Deliberately NOT building:**
- gamification or points;
- scrap marketplace or pickups;
- route optimisation;
- native mobile apps (PWA only);
- WhatsApp Business API integration (use `wa.me` share links);
- a real CPCB portal integration (no public API; our report is an aid, not a filing);
- hardware;
- full auth (P0 uses simple PINs);
- payments;
- an LLM chatbot.

**Positioning for the ecosystem:** "local-first, globally scalable". Lead with Pune and the 2026 law for authenticity, then show the rules pack switching to another city's rules in 5 seconds (P2) to prove generality.

---

## 16. Product requirements

### 16.1 Vision
Every bag handed over is a data point. Make segregation measurable, so it can be improved, rewarded and enforced fairly.

### 16.2 Personas
- **Sunita (collector, SWaCH member, 40s):** basic Android phone, intermittent data, reads Marathi, has 300+ doors a morning. Needs: under 5 s per door, big buttons, works offline.
- **Mr. Kulkarni (society manager):** needs monthly evidence of compliance and to know which flats need help.
- **Household resident:** wants to know specifically *what* they did wrong, in their language, without installing an app.

### 16.3 Core user journey
1. The collector opens Chaar (installed PWA) and taps **Scan door** → camera reads the QR sticker on the door.
2. The collector picks the declared bag (Wet / Dry / Sanitary / Special care) and takes a photo.
3. Within ≤1.5 s, on-device boxes and a provisional verdict appear. Within ≤6 s online (or queued offline), the VLM verification finalises it.
4. The collector can tap any item to correct it (one tap from a short list), and taps **Done**.
5. The household card updates. The collector or manager can tap **Share on WhatsApp** (a `wa.me` link).
6. The society dashboard aggregates daily, and the manager prints the monthly report.

### 16.4 Functional requirements
- **FR1** Household registry with a QR token per flat, language preference and society.
- **FR2** Collector login (per-collector PIN), society assignment.
- **FR3** Capture: QR scan, declared stream, photo (camera input), client-side resize to ≤1280px JPEG.
- **FR4** On-device detection (ONNX) with boxes, labels and confidence.
- **FR5** Server-side verification: uncertain crops + a hazard sweep via VLM, structured output.
- **FR6** Rules engine: map item labels → stream via the active rules pack; compute misplaced items, score, grade, ₹ recoverable and ₹ at risk.
- **FR7** Corrections: collector or manager can relabel; corrections stored with provenance.
- **FR8** Household card (en/hi/mr): latest scans, what to fix, trend.
- **FR9** Society dashboard: segregation rate, contamination by stream, top misplaced items, special-care count, ₹ estimates, weekly trend, flats needing help.
- **FR10** Monthly compliance report (print-optimised page → PDF via browser print).
- **FR11** Offline queue: scans captured offline are stored locally and synced later.
- **FR12** Admin: create society and flats, bulk-generate printable QR door cards.
- **FR13** Public `/impact` page: aggregate pilot metrics and model card (no PII).

### 16.5 Non-functional requirements
- On-device inference p50 ≤ 800 ms on a mid-range Android (Snapdragon 6-series class) via WebGPU, ≤ 2 s via WASM.
- End-to-end verified result p95 ≤ 8 s online.
- Works offline for capture and provisional verdict.
- Lighthouse PWA installable; accessibility AA contrast; tap targets ≥ 48px.
- VLM cost ≤ $1 per 1,000 scans **[E — verify with actual token counts in M6]**.
- No faces or PII in images by design; pseudonymous flat IDs; raw images deleted after 30 days (crops kept for training only with consent).

### 16.6 Feature priority

| P0 (must ship) | P1 (important) | P2 (polish/advanced) |
|---|---|---|
| Rules pack (SWM 2026) + item catalog (en/hi/mr) | Offline queue + background sync | Second rules pack (non-Indian city) switcher |
| Dataset v1 + trained detector + eval report | Corrections → v2 retrain + measured delta | Deployxa mirror deployment |
| In-browser ONNX detection | Monthly printable compliance report | Weight estimation from bag size |
| VLM verification + hazard sweep + abstention | Public `/impact` page + model card | Marathi voice readout (Web Speech API) |
| Scoring + ₹ estimates | QR door-card bulk print | Collector earnings view (₹ recovered) |
| Collector scan flow (QR → photo → verdict) | Pilot run (2 weeks) with real data | Dataset published on Hugging Face + Roboflow Universe |
| Household card (multilingual) | WhatsApp share links | |
| Society dashboard (core charts) | | |
| Deployed prod + seeded demo society | | |

**Note:** the pilot is P1 only because it depends on other people. Treat it as **near-P0 for winning**, and start recruiting on Day 3.

**Out of scope:** see §15 "Deliberately NOT building".

---

## 17. Technical architecture

### 17.1 Overview

```mermaid
flowchart LR
  subgraph Phone["Collector phone (PWA)"]
    CAM[Camera + QR scan] --> PRE[Resize ≤1280px]
    PRE --> ORT[ONNX Runtime Web<br/>YOLO nano detector]
    ORT --> PROV[Provisional verdict<br/>rules engine - shared TS]
    PRE --> Q[(IndexedDB<br/>offline queue)]
    PROV --> Q
  end
  Q -- sync when online --> API
  subgraph Cloud["Next.js on Vercel (Node runtime)"]
    API[/POST /api/scans/] --> BLOB[(Vercel Blob<br/>private images/crops)]
    API --> ROUTER{Confidence router}
    ROUTER -- uncertain crops + hazard sweep --> VLM[Claude vision<br/>Haiku-class, structured output]
    ROUTER -- confident --> RULES[Rules engine]
    VLM --> RULES
    RULES --> DB[(Neon Postgres<br/>Drizzle ORM)]
    DB --> DASH[Society dashboard / reports]
    DB --> CARD[Household card en/hi/mr]
  end
  subgraph Offline["Training (Kaggle/Colab GPU)"]
    DS[Dataset v1/v2<br/>Label Studio or Roboflow] --> TRAIN[Ultralytics train]
    TRAIN --> EXPORT[ONNX export] --> ORT
    DB -- corrections export --> DS
  end
```

### 17.2 Stack decisions

| Layer | Choice | Why |
|---|---|---|
| Frontend + backend | **Next.js (App Router, current stable), TypeScript, Node runtime** | One deployable; PWA plus API routes; builder's strength |
| Styling | Tailwind CSS (current) + a small custom component set | Fast, distinctive tokens; no heavy UI kit needed |
| Charts | Recharts | Simple, enough for 4–5 charts |
| DB | **Neon Postgres + Drizzle ORM** (migrations via drizzle-kit) | Free tier, serverless, branchable |
| Image storage | **Vercel Blob (private)** | Native to the host; signed access |
| On-device ML | **onnxruntime-web** (WebGPU EP, WASM fallback) | Runs exported YOLO in the browser; offline |
| Detector training | **Ultralytics** (YOLO11n, or the newest nano model available at build time, e.g. YOLO26n; verify) on Kaggle or Colab free GPU | Best-documented path to ONNX; AGPL-3.0, fine for a public open-source repo (state it in the README) |
| VLM | **Anthropic Claude** vision, Haiku-class (`claude-haiku-5-5`), via the AI SDK through Vercel AI Gateway (`"anthropic/claude-haiku-5-5"`) or the Anthropic SDK directly | Cheap and fast with structured output; confirm the model ID and SDK API against installed docs at build time |
| QR scanning | Native `BarcodeDetector` API where supported, fallback `jsqr` | Ladder: native first |
| QR generation | `qrcode` npm | Door-card printing |
| Offline | Service worker (Serwist or a hand-written SW) + IndexedDB via `idb-keyval` | Minimal |
| i18n | JSON message files (en/hi/mr) + catalog columns | No framework needed for 3 locales |
| Auth | Collector PIN + manager passcode → signed HTTP-only cookie (`jose`) | P0 simplicity; documented upgrade path |
| Hosting | **Vercel** (Fluid Compute, Node 24/26) | Zero-config Next.js; optional Deployxa mirror is P2 |
| Testing | Vitest (unit), Playwright (E2E), pytest (ML eval scripts) | Standard |
| CI | GitHub Actions: lint, typecheck, unit tests, build | Standard |

**Accounts and keys needed (external setup):**
- Anthropic API key, or a Vercel AI Gateway key (paid per token);
- Neon project (free tier);
- Vercel account with a Blob store (free tier limits apply);
- Kaggle or Colab account (free GPU quotas);
- Roboflow or Label Studio (free);
- GitHub;
- YouTube account for the video.

### 17.3 Data flow: one scan

```mermaid
sequenceDiagram
  participant C as Collector PWA
  participant D as On-device detector
  participant S as /api/scans
  participant V as VLM
  participant DB as Postgres
  C->>C: Scan door QR → householdToken
  C->>C: Choose declared stream, take photo
  C->>D: image (640px letterboxed)
  D-->>C: detections [label, conf, bbox]
  C->>C: rules engine → provisional score (shown instantly)
  C->>S: multipart {image, householdToken, declaredStream, detections, modelVersion, capturedAt, clientScanId}
  S->>S: idempotency check on clientScanId
  S->>S: route: conf ≥ τ_hi accept · τ_lo ≤ conf < τ_hi → crop to VLM · conf < τ_lo drop
  S->>V: crops (uncertain) + full image hazard sweep (special-care/sanitary only)
  V-->>S: JSON {items:[{label, stream, confidence, reason}], needsHuman}
  S->>S: merge (IoU dedupe), rules engine → final score, ₹ estimates
  S->>DB: insert scan + detections (source=detector|vlm)
  S-->>C: final verdict (diff vs provisional highlighted)
```

### 17.4 Rules engine (shared TypeScript, used client and server)
- **Input:** `declaredStream`, a list of `{label, confidence, source}`, and the active `rulesPack`.
- **Lookup:** `catalog[label] → {stream, avgMassG, rateInrPerKg, recyclable}`.
- **Misplaced:** `item.stream ≠ declaredStream`.
- **Penalties (config table, a calibration knob):**

  | Item stream | Bag stream | Penalty |
  |---|---|---|
  | special_care | any other | 40 |
  | sanitary | wet or dry | 30 |
  | wet | dry | 20 |
  | dry | wet | 10 |
  | any other mismatch | | 10 |

- **Score:** `max(0, 100 − Σ penalties)`. Grade A ≥ 90, B ≥ 70, C ≥ 40, D < 40. A bag counts as **segregated** if it has zero misplaced items, and as **needs_review** if any item is unresolved (abstained).
- **₹ recoverable** (dry bag) = Σ over recyclable items of `avgMassG/1000 × rateInrPerKg`.
- **₹ at risk** = ₹ recoverable if the dry bag contains any wet or sanitary item, else 0.
- Every rupee figure is labelled "estimate" in the UI, with the rate date and source shown.
- Unknown labels are ignored in scoring but shown as "unrecognised".

### 17.5 ML design

**Taxonomy (v1, about 24 detector classes; final mapping must be checked against the SWM Rules 2026 schedule text and stored in the catalog, not hard-coded):**

| Stream | Classes |
|---|---|
| Wet | fruit_veg_peel, cooked_food, tea_coffee_grounds, eggshell, flowers_puja, bones (optional) |
| Dry | pet_bottle, milk_pouch, plastic_carry_bag, multilayer_wrapper, cardboard, paper_newspaper, glass_bottle, metal_can, tetra_pak, thermocol |
| Sanitary | sanitary_pad_diaper (incl. wrapped bundle), soiled_tissue_napkin? (verify), mask |
| Special care | battery, cfl_tubelight, medicine_strip_bottle, syringe_thermometer, paint_pesticide_container, small_e_waste (cable, charger) |

**Dataset v1 target:** ≥1,000 images, ≥3,000 boxes, and ≥60 instances per class. Built from:
- own photos: bags, heaps and items on Indian floors and bins, in varied light, across 15+ households and hostel rooms;
- remapped TACO classes where they fit;
- the IEEE DataPort Indian waste images, if the licence permits.

Split by **source household** (no leakage) into 70/15/15. Label in Roboflow or Label Studio. Use auto-label assist (e.g. Grounding DINO / OWLv2 pre-labels, or Roboflow auto-label), with **every box human-reviewed**.

**Ethics:** never photograph people; sanitary items only in wrapped or packaged form, or via stand-ins (unused, new products in packaging), which is noted in the dataset card.

**Training:**
- nano model, imgsz 640, about 100 epochs with early stopping;
- default augmentation plus HSV and blur;
- pick the checkpoint with the best val mAP50-95;
- export to ONNX (opset per Ultralytics default), with dynamic=false and simplify=true;
- record a model card (data, metrics, limits).

**Calibration and routing:**
- On the val split, sweep τ_lo and τ_hi.
- Choose τ_hi so detector-accepted precision is ≥ 0.95, and τ_lo so recall loss below it is ≤ 3%.
- Store the thresholds in `model_versions`.

**VLM verification (structured output):**
- **Inputs:** crops of uncertain detections, padded 15%, plus the full image downscaled to 1024px for the hazard sweep.
- **Prompt:** includes the closed label list and stream definitions from the rules pack, and requires JSON with:
  - `label` (enum, or `"unknown"`);
  - `confidence` ∈ {high, medium, low};
  - `reason` (≤ 15 words);
  - `bbox_hint` (sweep only).
- **Abstention:** `low` confidence or `unknown` → `needs_human`. The collector resolves it with one tap, or it is left unresolved and flagged.
- **Safety:** temperature 0. Reject any output not matching the schema and retry once, then fall back to detector-only with `vlm_status='failed'`. **Never invent a VLM result.**

**Evaluation (published in `ml/EVAL.md` and the `/impact` page) on the held-out test split:**
- detector mAP50 and mAP50-95, plus per-class AP;
- **bag-level** metrics: stream-misplacement detection precision and recall; score MAE vs human-labelled scores on 100 test bags;
- an ablation: (a) detector-only, (b) VLM-only full image, (c) hybrid. Report bag-level F1, p50/p95 latency and cost per 1,000 scans;
- on-device latency measured on a named real phone (WebGPU and WASM).

**Learning loop:** export corrections plus their crops → add to the dataset as v2 → retrain → report the delta on the **same** test split. The test set never includes correction images from pilot households used in training; keep a pilot-household holdout.

### 17.6 Licensing
- **Code:** MIT. **Dataset:** CC BY 4.0, with a dataset card.
- **Ultralytics is AGPL-3.0.** Acceptable because the repo is public and open source; state it in the README. If you'd rather avoid AGPL, swap to an Apache-licensed detector (e.g. RT-DETR via Hugging Face Transformers, or YOLOX), at the cost of extra effort.
- TACO: check the dataset licence (CC BY 4.0 per the TACO repo; verify).

### 17.7 Security, privacy, errors, observability
- **Auth:**
  - collector PIN (bcrypt-hashed), manager passcode;
  - JWT in an HTTP-only, SameSite=Lax, Secure cookie;
  - role checks on every API route;
  - household card URLs use unguessable 128-bit tokens and show only that flat's data.
- **Validation:** Zod schemas on every request; image MIME check plus a ≤4 MB limit (under Vercel's 4.5 MB body limit); per-collector rate limit (simple DB counter or in-memory LRU, noted as a ponytail ceiling).
- **Privacy:**
  - images go to the private Blob store and are served via signed short-TTL URLs;
  - raw-image deletion after 30 days via a Vercel schedule (P1);
  - no names stored, only flat numbers;
  - a pilot consent page and form.
- **Errors:**
  - VLM timeout of 10 s → detector-only verdict with a badge "Verified on device only";
  - Blob or DB failure → the client keeps the scan in the queue and retries with backoff;
  - user-facing error copy in the user's language.
- **Logging and monitoring:** structured `console.log` JSON per scan (latency stages, VLM tokens, route counts); a `scan_events` timing column; Vercel Observability. Optionally add `metric()` custom metrics if on a plan that supports them (P2).

---

## 18. Feature specifications

### F1: Rules pack and item catalog
- **What and why:** a single source of truth for the stream taxonomy, penalties, rupee rates and multilingual explanations. Makes the law explicit and swappable.
- **How:** a `rules_packs` row (id `IN-SWM-2026`, version, effective date, source URL) plus `catalog_items` rows. Seeded from `db/seed/catalog.csv`.
- **FE:** a `/rules` page listing the four streams with examples (also useful in the video).
- **BE:** a `getActiveRulesPack(societyId)` loader, cached in memory.
- **Acceptance:**
  - every detector class has exactly one catalog row with stream, `explain_en/hi/mr` and a `fix_en/hi/mr` tip;
  - Hindi and Marathi strings are reviewed by a native speaker (self or family) and marked reviewed;
  - the source URL is cited.
- **Tests:** a unit test that every model class maps to a catalog row; a snapshot test of the rules engine on 10 fixture bags.

### F2: Collector scan flow
- **What:** QR → declared stream → photo → provisional verdict → final verdict → corrections → done.
- **FE components:**
  - `ScanScreen` (stage machine: qr → stream → capture → result);
  - `QrReader` (BarcodeDetector, falling back to jsqr);
  - `StreamPicker` (four huge colour buttons with icons and labels in the user's language);
  - `CaptureButton` (`<input type="file" accept="image/*" capture="environment">`, which is native and reliable on Android);
  - `DetectionOverlay` (canvas boxes in stream colours);
  - `VerdictCard` (score, grade, misplaced list, ₹);
  - `CorrectionSheet` (top-5 likely labels plus search).
- **BE:** `POST /api/scans`, `POST /api/scans/:id/corrections`.
- **Acceptance:**
  - from QR to provisional verdict in ≤ 3 taps and ≤ 4 s on the test phone;
  - the final verdict replaces the provisional one with a visible change highlight;
  - works with mobile data off (provisional plus queued);
  - a duplicate submit creates no duplicate scan (idempotent `clientScanId`).
- **Tests:** Playwright E2E with a fixture image and a mocked camera input (a file upload). Mock the VLM *only in tests*, behind an explicit `VLM_MODE=fixture` flag that the UI shows as a "TEST MODE" banner.

### F3: On-device detector
- **What:** run `model.onnx` in the browser.
- **How:**
  - lazy-load onnxruntime-web; try the `webgpu` execution provider, then `wasm`;
  - letterbox to 640, normalise, run;
  - decode YOLO output → NMS (IoU 0.45, written in TS) → map back to original coordinates;
  - cache the model via the service worker.
- **Acceptance:**
  - output matches Python ONNX Runtime on 20 fixture images: same top-1 labels, boxes within IoU ≥ 0.9;
  - model is cached after the first load;
  - p50 latency logged.
- **Tests:** a Node-side parity test using `onnxruntime-node` and the same TS decode code against Python-generated golden JSON.

### F4: Hybrid verification service
- **What:** server-side routing, VLM calls, merging.
- **How:** see §17.5. Merge by IoU ≥ 0.5 with label priority: human > VLM(high) > detector(≥τ_hi) > VLM(medium). The hazard sweep's new items are added with source `vlm_sweep` and `bbox_hint`.
- **Acceptance:**
  - the schema-invalid VLM output path is tested;
  - a timeout fallback is shown in the UI;
  - token usage is stored per scan;
  - the hybrid beats detector-only on bag-level F1 in the eval report (if not, report honestly and keep the better config as default).
- **Tests:** unit tests for the router and merge with fixtures; an integration test hitting the real VLM on 3 images (skipped in CI without a key).

### F5: Scoring and rupee estimates
- Implemented in `packages/rules` (shared). **Acceptance:** 10 fixture bags with hand-computed expected outputs pass; `rateSourceDate` is shown in the UI.

### F6: Household card
- **What:** `/h/[token]` public page in the household's language (with a toggle):
  - latest verdict with item crops;
  - the "how to fix" tip per misplaced item;
  - an 8-week streak/trend sparkline;
  - a "what goes where" mini-guide.
- **Share:** `wa.me/?text=` with the localised message and link.
- **Acceptance:** loads in < 2 s on 4G; no data from other flats; Marathi renders correctly (Noto Sans Devanagari).

### F7: Society dashboard
- **What:** `/s/[id]` for the manager:
  - KPIs: % bags segregated (7d/30d), contamination rate by stream, special-care items intercepted, ₹ recoverable, ₹ at risk;
  - weekly trend chart;
  - top 5 misplaced items;
  - a "flats needing help" list (lowest 10 by 30-day average);
  - collector coverage (bags per day).
- **Acceptance:** the numbers equal SQL ground truth on seeded data (a test); every chart has empty and loading states.

### F8: Monthly compliance report
- **What:** `/s/[id]/report?month=YYYY-MM`, a print-CSS page saved to PDF via the browser's print dialog. Contents:
  - KPIs and the method;
  - rules pack citation;
  - a disclaimer: "Supports record-keeping under SWM Rules 2026; not an official CPCB filing".
- **Acceptance:** prints to two A4 pages with no clipped charts.

### F9: Offline queue and PWA
- **What:** an installable manifest; a service worker caching the app shell and model; scans queued in IndexedDB; sync on `online` events and app open. A visible queue badge shows "3 scans waiting".
- **Acceptance:** capture 5 scans in airplane mode, reconnect → all 5 appear in the DB exactly once.

### F10: Admin and QR door cards
- **What:** `/admin` (manager passcode): create a society, bulk-add flats (e.g. "A-101..A-410"), set language, print a QR card sheet (A4, 8 per page, four-colour branding, flat number, Marathi/Hindi/English "scan me" text).

### F11: Pilot and impact page
- **What:** `/impact` shows public aggregate pilot metrics, the model card, the eval table and the dataset link. The pilot protocol is in §21 M10.

---

## 19. Database and API design

### 19.1 Entities

```mermaid
erDiagram
  societies ||--o{ households : has
  societies ||--o{ collectors : employs
  rules_packs ||--o{ catalog_items : defines
  rules_packs ||--o{ societies : applies_to
  households ||--o{ scans : receives
  collectors ||--o{ scans : performs
  model_versions ||--o{ scans : produced
  scans ||--o{ detections : contains
  detections ||--o{ corrections : corrected_by
```

| Table | Key fields | Indexes / notes |
|---|---|---|
| `rules_packs` | id (text PK, e.g. `IN-SWM-2026`), name, version, effective_from, source_url, penalties jsonb | |
| `catalog_items` | id, rules_pack_id FK, label (text), stream enum(wet,dry,sanitary,special_care), recyclable bool, avg_mass_g int, rate_inr_per_kg numeric, rate_source, rate_date, explain_en/hi/mr, fix_en/hi/mr | unique(rules_pack_id, label) |
| `societies` | id uuid, name, city, rules_pack_id, manager_passcode_hash, created_at | |
| `households` | id uuid, society_id FK, flat_label, token (text, 22-char base64url, unique), language enum(en,hi,mr), consent_at, created_at | unique(token); index(society_id) |
| `collectors` | id uuid, society_id FK, display_name, pin_hash, language, active | |
| `model_versions` | id text (e.g. `chaar-det-v1`), onnx_url, tau_lo, tau_hi, metrics jsonb, created_at | |
| `scans` | id uuid, client_scan_id uuid unique, household_id FK, collector_id FK, declared_stream, image_blob_path, captured_at, received_at, model_version_id, provisional_score, final_score, grade, segregated bool, needs_review bool, inr_recoverable, inr_at_risk, vlm_status enum(ok,skipped,failed,timeout), vlm_input_tokens, vlm_output_tokens, latency_ms jsonb | index(household_id, captured_at desc); index(collector_id, captured_at); index on households.society_id via join |
| `detections` | id uuid, scan_id FK, label, stream, confidence real, bbox real[4] (normalised xywh), source enum(detector,vlm_verify,vlm_sweep,human), vlm_confidence enum(high,medium,low), reason text, misplaced bool, crop_blob_path | index(scan_id) |
| `corrections` | id, detection_id FK nullable, scan_id FK, old_label, new_label, by_role, by_id, created_at | for retraining export |

Dashboard aggregates are plain SQL over `scans` with date filters. Add a materialised view only if a query exceeds 300 ms (unlikely at pilot scale).

### 19.2 API endpoints

All JSON unless noted. Errors use `{ error: { code, message } }` with codes `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `VALIDATION` (422), `PAYLOAD_TOO_LARGE` (413), `RATE_LIMITED` (429), `UPSTREAM` (502).

| Method and path | Auth | Request | Response |
|---|---|---|---|
| `POST /api/auth/collector` | none | `{societyId, collectorId, pin}` | sets cookie; `{collector}` |
| `POST /api/auth/manager` | none | `{societyId, passcode}` | sets cookie |
| `POST /api/auth/logout` | any | n/a | 204 |
| `GET /api/households/resolve?token=` | collector | n/a | `{householdId, flatLabel, language}` (must belong to the collector's society) |
| `POST /api/scans` | collector | multipart: `image` (jpeg ≤4MB), `meta` JSON `{clientScanId, householdToken, declaredStream, capturedAt, modelVersion, detections:[{label,confidence,bbox}], provisionalScore}` | `201 {scanId, finalScore, grade, segregated, needsReview, inrRecoverable, inrAtRisk, items:[{detectionId,label,stream,confidence,source,misplaced,reason,bbox}], vlmStatus}`; `200` with the existing result if `clientScanId` was already seen |
| `POST /api/scans/:id/corrections` | collector or manager | `{detectionId?, newLabel, bbox?}` | updated scan result (rescored) |
| `GET /api/societies/:id/dashboard?range=7d\|30d` | manager | n/a | `{kpis, trend[], topMisplaced[], flatsNeedingHelp[], coverage[]}` |
| `GET /api/societies/:id/report?month=YYYY-MM` | manager | n/a | report data (the page renders it) |
| `GET /api/h/:token` | public (token) | n/a | `{flatLabel, language, latest[], trend[], tips[]}` |
| `POST /api/admin/societies` / `POST /api/admin/societies/:id/households:bulk` | manager or super-admin env passcode | `{name, city}` / `{pattern:"A-101..A-410", language}` | created rows |
| `GET /api/admin/societies/:id/qr-sheet` | manager | n/a | data for a printable page |
| `GET /api/impact` | public | n/a | aggregate metrics + model card (no PII) |
| `GET /api/export/corrections` | super-admin | n/a | NDJSON of crops and labels for retraining |

Validation uses Zod per route. Each scan's `declaredStream` must be one of the four enums, and labels must exist in the active catalog or be `"unknown"`.

---

## 20. UI/UX direction

- **Visual identity, "civic bold":**
  - off-white paper background (`#F7F5EF`), deep ink text (`#14161A`);
  - the four stream colours are the brand: **Wet `#2E9E5B`**, **Dry `#2F6FDB`**, **Sanitary `#D64545`**, **Special care `#F2C230` on `#14161A`** (hazard-stripe motif);
  - typography: **Inter** for UI plus **Noto Sans Devanagari** for hi/mr; large numerals for scores;
  - the logo is a "4" built from four coloured quarter-segments;
  - this avoids the generic AI-SaaS gradient look and feels like public-infrastructure signage.
- **Layout:**
  - **Collector app:** mobile-first, single-column, bottom primary action, giant buttons, icons on every option (supports low-literacy use).
  - **Dashboard:** responsive two-column on desktop; KPI tiles on top, trend and top-misplaced below.
  - **Household card:** single scroll, the verdict first.
- **Navigation:** Collector has Scan · Queue · History. Manager has Dashboard · Flats · Report · Admin. Public pages are `/h/:token`, `/impact` and `/rules`.
- **Key interactions:**
  - boxes animate in, 150 ms each, coloured by the item's *true* stream;
  - misplaced items pulse once;
  - tap a box to correct it;
  - after the final verdict arrives, items that changed get a small "✓ verified" or "↺ corrected by AI" chip.
- **Loading states:** skeletons on the dashboard; on scan, "Checking on device…" then "Double-checking 2 items…" with a progress pill.
- **Empty states:** "No scans yet. Print door cards to get started" with a link to admin; the household card shows "Your first check will appear here".
- **Error states:**
  - offline: "Saved. Will sync when online" (queue badge);
  - VLM failure: a "Verified on device only" badge;
  - camera denied: guidance with a file-upload fallback.
- **Accessibility:**
  - colour is never the only signal (icons and text labels on each stream);
  - AA contrast;
  - 48px targets;
  - `lang` attributes for Devanagari;
  - screen-reader labels for boxes (a list view alternative).
- **Responsive:** 360px phones up to 1440px desktop; the report page uses print CSS.

---

## 21. 30-day implementation milestones

### 21.0 Agent execution instructions (read before coding)
1. Read this entire document before starting. Follow milestones **in order**. Respect all stack and architecture decisions in §17.
2. Do not skip acceptance criteria. Verify each milestone and record it in `PROGRESS.md`, covering:
   - date and milestone;
   - what was done;
   - decisions;
   - known issues;
   - metric outputs.
3. **No fake functionality:**
   - never fabricate VLM responses, detections, pilot data or metrics;
   - test fixtures are allowed only behind `VLM_MODE=fixture`, which shows a visible "TEST MODE" banner, and never in production;
   - demo seed data must be labelled "Demo society (synthetic)" in the UI, and real pilot data kept separate.
4. If an external service is unavailable, implement a documented fallback (e.g. detector-only) and say so in the UI and README.
5. Keep the app working after every milestone (main branch always builds and deploys).
6. Avoid unnecessary dependencies; prefer native web APIs (BarcodeDetector, the camera file input, `window.print`).
7. Write the tests listed in each milestone. Out-of-scope features need a written justification in `PROGRESS.md`.
8. Confirm library APIs against installed package docs, not memory (Next.js ships docs in `node_modules/next/dist/docs/`; check the AI SDK, onnxruntime-web and Ultralytics docs). Confirm the Claude model ID at build time.
9. Commit small and often with meaningful messages. The public repo history is part of eligibility evidence.

### 21.1 Timeline overview

```mermaid
gantt
  dateFormat  D
  axisFormat  D%d
  title Chaar - 30-day plan (Day 1..30)
  section Foundation
  M1 Repo, infra, CI                  :m1, 1, 1d
  M2 Rules pack, catalog, design shell:m2, 2, 2d
  section Data & ML
  M3 Dataset v1 capture + labelling   :m3, 2, 6d
  M5 Detector train, eval, ONNX       :m5, 7, 3d
  section Core product
  M4 Data model, API, scan flow (no ML):m4, 4, 3d
  M6 In-browser inference + overlay   :m6, 10, 3d
  M7 VLM verify, routing, calibration :m7, 12, 3d
  M8 Scoring, household card, share   :m8, 15, 2d
  M9 Dashboard + compliance report    :m9, 17, 2d
  M10 Offline PWA + corrections       :m10, 19, 2d
  section Validation
  M11 Field pilot (2 wks incl. setup) :m11, 12, 13d
  M12 Retrain v2 + eval report        :m12, 21, 3d
  M13 Hardening, tests, security      :m13, 22, 3d
  section Ship
  M14 Polish, deploy, seed, impact pg :m14, 25, 2d
  M15 Demo video + submission         :m15, 27, 4d
```

As a solo builder, "parallel" bars mean interleaving: dataset photography and pilot activity happen in mornings and evenings while code work runs during the day. Buffer: Days 29–30 are deliberately light. **Submit on Day 29, not Day 30.**

---

### Milestone 1: Foundation and repository
**Day allocation:** Day 1

**Objective:** a deployable skeleton with infrastructure wired.

**Why it matters:** every later milestone ships onto it; early deployment de-risks the end.

**Scope and tasks:**
- **Repo:** create a public GitHub repo `chaar` with the MIT licence. Layout:
  - `app/` — the Next.js app;
  - `packages/rules/` — the shared TS rules engine (a plain folder with a TS path alias, no monorepo tooling needed);
  - `ml/` — Python: training, eval, export;
  - `db/` — Drizzle schema, migrations, seed;
  - `docs/`;
  - plus `PROGRESS.md`, `README.md` and `.env.example`.
- **Frontend:** scaffold Next.js (TypeScript, App Router, Tailwind, ESLint) non-interactively; add a placeholder home and a health page.
- **Backend:** `GET /api/health` returns the DB ping and version.
- **Database:** create a Neon project and add `DATABASE_URL`; set up Drizzle with an empty migration run.
- **Infra:**
  - create a Vercel project linked to the repo;
  - add a Blob store (private);
  - set environment variables: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `ANTHROPIC_API_KEY` or `AI_GATEWAY_API_KEY`, `SESSION_SECRET`, `SUPERADMIN_PASSCODE`, `VLM_MODE=live`.
- **CI:** GitHub Actions running lint, typecheck, Vitest and build.
- **Python:** `ml/requirements.txt` (ultralytics, onnx, onnxruntime, pycocotools, pandas) and an `ml/README.md`.

**Dependencies:** none.

**Acceptance criteria:**
- the production URL serves the home page;
- `/api/health` returns `{db:"ok"}`;
- CI is green;
- `.env.example` lists every variable with a comment.

**Testing:** a Vitest smoke test; manual check of the production URL.

**Definition of done:** deployed and green CI; `PROGRESS.md` entry recorded.

---

### Milestone 2: Rules pack, item catalog, design system shell
**Day allocation:** Days 2–3

**Objective:** encode the law and the brand.

**Why it matters:** the rules pack is the "law, not vibes" differentiator, and every UI uses the four-colour system.

**Frontend tasks:**
- Tailwind theme tokens (§20 colours, fonts via `next/font`: Inter and Noto Sans Devanagari);
- components: `StreamBadge`, `StreamButton`, `KpiTile`, `Card`, `Sheet`, `Toast`, `LangToggle`;
- app shell layouts for collector (mobile) and manager (desktop);
- a `/rules` page rendering the four streams with catalog examples in en/hi/mr.

**Backend tasks:** a cached `getActiveRulesPack()` loader.

**Database tasks:**
- tables `rules_packs` and `catalog_items`;
- `db/seed/catalog.csv` with about 24 classes (§17.5);
- seed `IN-SWM-2026` with source URLs (PIB, newsonair), penalties JSON, rates with `rate_source=scraprates.in (Maharashtra)` and `rate_date`.

**AI/integration tasks:** none.

**Technical specifications:**
- i18n via `messages/{en,hi,mr}.json` plus catalog columns;
- `lang` attribute set per locale;
- copy is short, imperative and icon-supported.

**Dependencies:** M1.

**Acceptance criteria:**
- `/rules` renders all three languages;
- every catalog row has non-empty explain and fix text in all three languages;
- the item-to-stream mappings are checked against the SWM Rules 2026 text, with the checked sources recorded in `docs/rules-sources.md`.

**Testing:** unit test for catalog completeness; visual check at 360px and 1440px.

**Definition of done:** brand tokens are used everywhere and no hard-coded colours remain outside the theme.

---

### Milestone 3: Dataset v1 (capture and labelling)
**Day allocation:** Days 2–7 (interleaved, about 2–3 h per day)

**Objective:** build the first open four-stream Indian household waste dataset.

**Why it matters:** this is the core of technical credibility and the "Best ML Usage" story.

**Scope:**
1. Write `ml/DATA_PROTOCOL.md`:
   - classes;
   - capture rules: varied lighting, backgrounds (steel dustbin, floor, plastic bag, newspaper), single items and mixed heaps, 15+ households or rooms;
   - **no people or faces, no addresses**;
   - sanitary waste represented by wrapped bundles or new packaged stand-ins;
   - **consent** from each household that contributes images.
2. Capture ≥1,000 images with phone cameras.
3. Pull relevant TACO images and remap their classes (`ml/scripts/taco_remap.py`).
4. Label in Roboflow or Label Studio. Use auto-label assist for pre-boxes, and **review every box manually**.
5. Export YOLO format. Split by `source_id` (household or room) 70/15/15. Store the split manifest.
6. Write `ml/DATASET_CARD.md` (composition, class counts, licence CC BY 4.0, known biases).

**AI/integration tasks:** the auto-label tool runs only as a pre-label step.

**Dependencies:** M2 (class list).

**Acceptance criteria:**
- ≥1,000 images, ≥3,000 boxes, ≥60 instances per class (merge classes that can't reach 60 and update the catalog);
- no source household appears in two splits (script check);
- `class_counts.csv` is committed (images themselves go in an external storage or release asset if large).

**Testing:** `ml/tests/test_splits.py` (no leakage, every label in the catalog).

**Definition of done:** dataset v1 is frozen and tagged `data-v1`.

---

### Milestone 4: Data model, API and collector scan flow (without ML)
**Day allocation:** Days 4–6

**Objective:** the end-to-end scan loop working with a stub detector that returns **zero detections**. Not fake detections: the UI says "detector not loaded".

**Why it matters:** de-risks plumbing before ML arrives.

**Frontend tasks:**
- collector login (society, collector, PIN);
- `ScanScreen` stage machine;
- `QrReader` (BarcodeDetector → jsqr fallback; manual flat entry as a last resort);
- `StreamPicker`, `CaptureButton`;
- client resize to ≤1280px JPEG at quality 0.85 via canvas;
- result screen skeleton.

**Backend tasks:**
- auth routes with a JWT cookie;
- `GET /api/households/resolve`;
- `POST /api/scans`: multipart parse, Zod validation, idempotency, Blob upload (private), DB insert, scoring via `packages/rules`.

**Database tasks:** migrations for societies, households, collectors, model_versions, scans, detections, corrections; seed one **"Demo society (synthetic)"** with 40 flats and 2 collectors.

**Technical specifications:**
- `packages/rules` exports `scoreBag(declared, items, pack)` and is pure, with no I/O;
- the image size limit is 4 MB, checked on both client and server.

**Dependencies:** M1, M2.

**Acceptance criteria:**
- a QR from the seed sheet resolves to the right flat;
- a scan is stored with its image in Blob;
- repeating the same `clientScanId` returns the same scan;
- an unauthorised call returns 401;
- a cross-society token returns 403.

**Testing:**
- Vitest for `scoreBag` (10 fixture bags with hand-computed scores) and the Zod schemas;
- a route integration test against a Neon branch DB;
- a Playwright happy path with file upload.

**Definition of done:** the scan flow works on a real Android phone against production.

---

### Milestone 5: Detector training, evaluation, ONNX export
**Day allocation:** Days 7–9

**Objective:** a trained nano detector with an honest evaluation.

**AI tasks:**
- `ml/train.py`: Ultralytics nano, imgsz 640, about 100 epochs with patience 20, seed fixed, run on a Kaggle or Colab GPU;
- log mAP50 and mAP50-95 plus per-class AP;
- `ml/export.py`: export ONNX (simplify) and also `onnxruntime` CPU inference to generate `golden/*.json` for 20 test images;
- `ml/calibrate.py`: sweep τ_lo and τ_hi on val (§17.5) → `model_v1.json`;
- `ml/eval_bags.py`:
  - hand-label 100 test *bags* with a declared stream and true items;
  - compute bag-level misplacement precision and recall, plus score MAE using `packages/rules` logic (port to Python, or call the TS engine via a small Node CLI; prefer the Node CLI so there is **one** rules implementation).

**Backend/DB tasks:** insert a `model_versions` row `chaar-det-v1` with metrics and thresholds; upload the ONNX to Blob (public read, since the model is not sensitive) or `/public/models/`.

**Dependencies:** M3.

**Acceptance criteria:**
- `ml/EVAL.md` has the metric tables and a confusion matrix image;
- ONNX size ≤ 15 MB;
- golden outputs are committed.

**Target, not a gate:** mAP50 ≥ 0.6 overall. If it's lower, record it honestly and rely more on the VLM route.

**Testing:** `pytest ml/tests` (export parity, no NaNs, class order matches the catalog).

**Definition of done:** model v1 is published with its model card section.

---

### Milestone 6: In-browser inference and detection overlay
**Day allocation:** Days 10–12

**Objective:** instant on-device boxes.

**Frontend tasks:**
- `lib/detector.ts`:
  - lazy-import onnxruntime-web;
  - session with `executionProviders: ['webgpu','wasm']`;
  - letterbox preprocessing, YOLO output decoding and TS NMS;
  - returns `{label, confidence, bbox}` in normalised coordinates;
- `DetectionOverlay` canvas with stream colours, labels and animation;
- provisional verdict from `scoreBag`;
- latency logged;
- a model download progress indicator on the first load.

**Backend tasks:** a fallback `POST /api/detect` using onnxruntime-node, called only when the browser runtime fails to initialise. It must be labelled "server detection" in the UI.

**Dependencies:** M4, M5.

**Acceptance criteria:**
- parity with golden JSON (same labels, IoU ≥ 0.9) in a Node test using the same decode code;
- on the reference phone, p50 ≤ 800 ms (WebGPU) or ≤ 2 s (WASM). Record the phone model and the numbers in `PROGRESS.md`.

**Testing:** a parity test; a Playwright test confirming boxes render for a fixture image (Chromium).

**Definition of done:** a real bag on a real phone shows correct boxes in airplane mode once the model is cached.

---

### Milestone 7: VLM verification, routing, calibration, abstention
**Day allocation:** Days 12–14

**Objective:** the hybrid pipeline, the main technical showcase.

**AI/integration tasks:**
- `lib/vlm.ts`: Claude vision call with structured JSON output (schema via Zod), temperature 0, a 10 s timeout and one retry on schema failure;
- the prompt is built from the active rules pack (closed label list, stream definitions, India context such as milk pouches and wrapped sanitary waste);
- two modes: `verifyCrops(crops[])` (batched in one request with numbered images) and `hazardSweep(fullImage)` (looks only for special-care and sanitary items, returning `bbox_hint`).

**Backend tasks:**
- the router in `POST /api/scans`: crop server-side with `sharp` (justified: server-side image cropping);
- merge per §F4 → rescore;
- store `vlm_status` and token counts;
- per-scan latency breakdown.

**Frontend tasks:**
- "Double-checking N items…" state;
- a diff highlight between provisional and final;
- "needs your check" items prompt a one-tap `CorrectionSheet`.

**Database tasks:** none new (fields already exist).

**Dependencies:** M6.

**Acceptance criteria:**
- the ablation script `ml/ablation.ts` (or Python calling the API) runs three configs on 100 test bags and writes a table into `ml/EVAL.md` with bag-level F1, latency p50/p95 and cost per 1,000 scans computed from **actual** token usage;
- the hazard sweep catches at least one small item the detector missed in a documented example (screenshot saved for the video), if such a case exists in the test set — if it doesn't, don't stage one;
- the timeout path produces the "Verified on device only" badge.

**Testing:** unit tests for the router and merge (fixtures); live integration tests on 3 images (skipped without a key); a schema-failure test.

**Definition of done:** the default config is the best performer by bag-level F1, and the decision is recorded.

---

### Milestone 8: Scoring UX, household card, WhatsApp share
**Day allocation:** Days 15–16

**Frontend tasks:**
- `VerdictCard`: big score, grade, segregated or not, misplaced items with crops and fix tips, ₹ recoverable and ₹ at risk (labelled estimate, with rate date);
- `/h/[token]` household card (F6): language from the household preference with a toggle, latest 5 scans, 8-week sparkline, mini-guide;
- share button → `https://wa.me/?text=<localised message + card URL>`.

**Backend tasks:** `GET /api/h/:token` (only that household; signed short-TTL crop URLs).

**Dependencies:** M7.

**Acceptance criteria:**
- the Marathi card is reviewed by a native reader;
- the card leaks no other household's data (test);
- the share opens WhatsApp with correct text on Android.

**Testing:** route test for data isolation; Playwright check that the card renders in each language.

**Definition of done:** a household can understand what they did wrong without any explanation from you (test with 2 real people and note their feedback).

---

### Milestone 9: Society dashboard and compliance report
**Day allocation:** Days 17–18

**Frontend tasks:**
- `/s/[id]` with KPI tiles, a weekly trend (Recharts line), a top-misplaced bar chart, a special-care count, a flats-needing-help table and collector coverage;
- 7d/30d toggle;
- `/s/[id]/report?month=` print page (A4 CSS, `@page` margins, method and disclaimer, rules pack citation).

**Backend tasks:** dashboard SQL (one function per KPI, all parameterised); target ≤ 300 ms on 10k scans (test with a generated load-test dataset clearly marked synthetic).

**Dependencies:** M8.

**Acceptance criteria:**
- KPI values match hand-computed SQL on seed data;
- the report prints cleanly to two pages;
- every chart has empty, loading and error states.

**Testing:** SQL integration tests with fixed seed; a Playwright screenshot of the dashboard.

**Definition of done:** the manager journey is demoable end to end.

---

### Milestone 10: Offline PWA and corrections loop
**Day allocation:** Days 19–20

**Frontend tasks:**
- web app manifest (icons, theme colour, standalone);
- service worker: precache the app shell, runtime-cache the ONNX model and fonts;
- IndexedDB queue (`idb-keyval`) holding `{clientScanId, image blob, meta}`;
- sync on `online` events, app start and manual "Sync now", with exponential backoff;
- queue badge and History tab;
- `CorrectionSheet` final polish.

**Backend tasks:**
- `POST /api/scans/:id/corrections` → rescore and store;
- `GET /api/export/corrections` (super-admin) producing NDJSON plus crop URLs for retraining.

**Dependencies:** M7–M9.

**Acceptance criteria:**
- 5 scans in airplane mode → reconnect → exactly 5 in the DB with the right households;
- the app is installable (Lighthouse PWA check passes);
- corrections rescore immediately.

**Testing:** a Playwright offline test (context.setOffline); unit tests for the queue retry logic.

**Definition of done:** the field-ready build is deployed and tagged `v0.9-pilot`.

---

### Milestone 11: Field pilot
**Day allocation:** Days 12–24 (recruit on Days 3–11; baseline on Days 13–17; feedback on Days 18–24)

**Objective:** real-world evidence for the impact and feasibility criteria.

**Protocol (`docs/PILOT.md`):**
- **Site:** your own housing society, hostel or a cluster of 10–25 consenting households (family, neighbours). If possible, approach a local SWaCH collector or the society's housekeeping staff. **Only claim a partnership if one actually exists.**
- **Consent:** a written or WhatsApp consent form explaining that photos are of waste only, data is pseudonymous, deletion happens after 30 days, and they can opt out.
- **Phase A (baseline, about 5 days):** scan bags daily but share **no feedback**. Measures baseline segregation rate.
- **Phase B (feedback, about 5–7 days):** the same scanning, plus household cards shared via WhatsApp after each scan.
- **Metrics:**
  - % bags fully segregated;
  - mean score;
  - contamination rate in dry bags;
  - special-care items intercepted;
  - ₹ at risk per dry bag;
  - collector seconds per door.
  - Also collect qualitative quotes, with permission.
- Honest reporting: n households, n scans, no causal overclaim ("early signal, small n, no control group").

**Dependencies:** M10 for Phase B. Phase A may start on the M7/M8 build if it is stable, with corrections done later.

**Acceptance criteria:**
- ≥10 households and ≥100 scans total;
- metrics exported by script to `docs/PILOT_RESULTS.md`;
- 3–5 short screen recordings and photos for the video (no faces or addresses).

**Definition of done:** pilot results are written up and the `/impact` page shows them.

---

### Milestone 12: Retrain v2 and final evaluation
**Day allocation:** Days 21–23

**AI tasks:**
- export corrections plus pilot crops (consented) → add to the train split only;
- keep a **pilot-household holdout** in test;
- retrain → `chaar-det-v2`;
- re-run M5 and M7 evals on the same test split plus the pilot holdout;
- update `ml/EVAL.md` with a v1 → v2 delta table.

**Dependencies:** M10, M11 (partial data is fine).

**Acceptance criteria:**
- v2 is deployed only if it beats v1 on bag-level F1; otherwise keep v1 and report the result;
- the dataset v2 card is updated;
- publish the dataset (Hugging Face or Roboflow Universe) with CC BY 4.0, consent permitting.

**Definition of done:** the model card shows both versions; the production model is set via the `model_versions` row.

---

### Milestone 13: Hardening, testing, security
**Day allocation:** Days 22–24

**Tasks:**
- complete the test suites (§22);
- add security checks:
  - auth on every route;
  - token entropy;
  - Zod on all input;
  - rate limit on `/api/scans` and the auth routes;
  - signed URLs for private Blob objects;
  - no secrets in the client bundle (grep the build);
- add privacy:
  - a raw-image deletion job (Vercel Schedule, daily, deleting raw images older than 30 days, keeping consented crops);
  - a privacy page;
- error boundaries on every page; localised error copy;
- performance:
  - Lighthouse mobile ≥ 85 on the collector and card pages;
  - model cached;
  - images lazy-loaded;
- run `npm audit` and fix high-severity issues.

**Acceptance criteria:**
- all tests green in CI;
- zero known critical bugs;
- a security checklist in `docs/SECURITY.md`, ticked.

**Definition of done:** tagged `v1.0-rc`.

---

### Milestone 14: Polish, production deployment, demo data, impact page
**Day allocation:** Days 25–26

**Tasks:**
- UI polish pass at 360px, 768px and 1440px: microcopy, empty states, transitions, and the QR door-card sheet design;
- `/impact` page: pilot metrics, eval table, model card, dataset link and method;
- the landing page `/`: hook line, 3-step explanation, a link to the live demo society and a "Try a sample bag" (runs the real detector on bundled sample photos);
- **demo account:** a "Demo society (synthetic)" for judges with a visible synthetic label, plus a read-only pilot society view if consent allows;
- README:
  - hero GIF;
  - problem, solution and architecture diagram;
  - setup steps;
  - eval summary;
  - licences (MIT, CC BY 4.0, AGPL note);
  - AI-assistance disclosure;
  - demo credentials;
- **(P2) optional:** a Deployxa mirror; a second rules pack plus a switcher.

**Acceptance criteria:**
- a fresh clone runs following the README in ≤ 15 min;
- production smoke test passes on 2 phones and 1 desktop;
- the judge path works without explanation: landing → sample bag → dashboard → household card.

**Definition of done:** feature freeze.

---

### Milestone 15: Demo video, write-up and submission
**Day allocation:** Days 27–30 (submit on Day 29)

**Tasks:**
1. Record the video per **Appendix B** (2:30–2:50, never over 3:00), using real phone screen recordings and real bags, with captions on. Upload to YouTube as unlisted or public, and test playback logged out.
2. Write the Devpost entry per **Appendix C**, including the **Theme measurement paragraph**.
3. Add screenshots (5–8): scan verdict, household card in Marathi, dashboard, report page, eval table, architecture diagram.
4. Submission form: Theme track selected; repo link; video link; live demo link with credentials; built-with tags.
5. Final run through §23.

**Definition of done:** submitted at least 24 h before the deadline; confirmation screenshot saved.

---

## 22. Testing and acceptance criteria (consolidated)

| Layer | What | Tool | Gate |
|---|---|---|---|
| Rules engine | 10+ fixture bags, penalties, ₹ maths, unknown labels | Vitest | 100% pass, ≥ 90% line coverage of `packages/rules` |
| Catalog | every model class ↔ catalog row; 3 languages non-empty | Vitest + pytest | pass |
| Detector | ONNX export parity (Python ↔ Node/TS decode) on 20 golden images | pytest + Vitest | same labels, IoU ≥ 0.9 |
| VLM | schema validation, retry, timeout fallback, merge logic | Vitest (fixtures), live test (key-gated) | pass |
| API | auth, 401/403/413/422, idempotency, data isolation | Vitest + Neon branch | pass |
| E2E | collector happy path, offline sync, correction, household card, dashboard | Playwright | pass on Chromium mobile emulation |
| ML eval | mAP, per-class AP, bag-level P/R/F1, ablation, latency, cost, v1→v2 | scripts → `ml/EVAL.md` | published, honest |
| Field | ≥10 households, ≥100 scans, real phone latency | `docs/PILOT_RESULTS.md` | published |
| Non-functional | Lighthouse ≥ 85 mobile, PWA installable, AA contrast | Lighthouse | pass |

---

## 23. Final submission checklist

**Product**
- [ ] Production URL works on 2 Android phones + desktop; demo credentials work
- [ ] Core flow: QR → photo → on-device boxes → verified verdict → household card → dashboard
- [ ] Offline capture and sync verified
- [ ] VLM integration live (not fixture); fallback badge verified
- [ ] No critical bugs; error states localised
- [ ] Synthetic demo data clearly labelled; pilot data real and consented

**Evidence**
- [ ] `ml/EVAL.md`: mAP, bag-level F1, ablation, latency (named phone), cost per 1,000 scans
- [ ] `docs/PILOT_RESULTS.md` with honest limitations
- [ ] Dataset card + public dataset link (if consent allows)
- [ ] `/impact` page live

**Repository**
- [ ] Public; README with hero GIF, architecture diagram, setup, licences, AI-assistance disclosure
- [ ] CI green; tests documented; `.env.example` complete; no secrets committed

**Devpost**
- [ ] **Theme track** selected
- [ ] Video 2:30–2:59 on YouTube or Vimeo, publicly playable, captions on
- [ ] Write-up: what it does / how built / what's next
- [ ] **Theme paragraph: specific problem + how we'd measure success**
- [ ] Screenshots, built-with tags, links
- [ ] Submitted ≥ 24 h before **Dec 21, 2026, 10:30 AM IST** (or the Day-30 equivalent); confirmation saved

**Narrative**
- [ ] The first 10 seconds state the law, the gap and the hook
- [ ] "Operator, not citizen · Law, not vibes · Data, not demo" appears in the write-up
- [ ] Never called a "recycling classifier"

---

## 24. References

**Official event pages [V]**
- Overview: https://arbiter-hacks-v1.devpost.com/
- Rules: https://arbiter-hacks-v1.devpost.com/rules
- Dates: https://arbiter-hacks-v1.devpost.com/details/dates
- Forum (unanswered rules questions): https://arbiter-hacks-v1.devpost.com/forum_topics/45746-question-pre-event-work-and-ai-coding-tools
- Devpost standard exceptions: https://help.devpost.com/article/144-what-are-the-standard-exceptions-for-global-eligibility
- AXEIS: https://www.axeis.org/ · Adaption Labs: https://adaptionlabs.ai/ · Deployxa: https://deployxa.com/
- Competitor: SortStream AI, https://github.com/diusazzad/sortstream-ai

**India and Pune waste context**
- SWM Rules 2026 (PIB): https://www.pib.gov.in/PressReleasePage.aspx?PRID=2246814
- newsonair: https://www.newsonair.gov.in/government-notifies-solid-waste-management-rules-2026
- Down To Earth (digital traceability, CPCB portal): https://www.downtoearth.org.in/waste/navigating-indias-waste-management-transition-new-rules-move-towards-digital-traceability-and-stronger-compliance-systems
- Drishti IAS (SWM 2026): https://www.drishtiias.com/daily-updates/daily-news-analysis/solid-waste-management-swm-rules-2026
- Legal500 (SWM 2026): https://www.legal500.com/intelligence/india/environment/what%27s-new-under-the-solid-waste-management-rules-2026
- CPCB MSW Annual Report 2021-22: https://cpcb.nic.in/uploads/MSW/MSW_AnnualReport_2021-22.pdf
- Vikaspedia (CPCB 2023-24 figures): https://en.vikaspedia.in/viewcontent/energy/environment/waste-management/solid-waste-management-rules-2026?lgn=en
- MoHUA SBM-U doc (Sept 2025): https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/sep/doc2025925646301.pdf
- 97% door-to-door (ThePrint): https://theprint.in/india/97-pc-urban-wards-across-country-now-covered-by-door-to-door-waste-collection-centre/2936989/
- Pune wet-waste capacity: https://www.thebridgechronicle.com/amp/story/pune/punes-wet-waste-crisis-deepens-as-processing-capacity-falls-short-agn97
- SWaCH (YourStory): https://yourstory.com/socialstory/2025/02/pune-swach-waste-pickers-dignity-hope
- Swachhta Peth pilot: https://www.freepressjournal.in/pune/pmcswach-launch-swachhta-peth-zero-waste-pilot-in-kasbabhavani-peth
- PMC Care backlog: https://www.punekarnews.in/?p=243635 · Fursungi depot: https://www.punekarnews.in/?p=242015
- Swachh Survekshan 2025-26: https://www.punekarnews.in/?p=248882 · https://www.drishtiias.com/state-pcs-current-affairs/navi-mumbai-tops-swachh-survekshan-2025-26
- Indore model: https://theprint.in/india/effective-waste-management-system-helps-indore-make-clean-sweep-once-again/1919738
- Informal sector (Down To Earth): https://www.downtoearth.org.in/waste/indias-waste-economy-runs-on-invisible-workers-climate-policy-keeps-forgetting-them
- Scrap rates (aggregator, unverified): https://scraprates.in/state/maharashtra
- Multilayer packaging (Outlook Business): https://www.outlookbusiness.com/planet/circularity/plastic-waste-india-material-recovery-facilities
- GFC star rating protocol: https://sbmurban.org/storage/app/media/pdf/protocol_for_star_rating_of_garbage_free_cities.pdf
- Pune ward-wise SWM data: https://data.opencity.in/dataset/pune-solid-waste-management-data
- Indian Waste Image Dataset: https://ieee-dataport.org/documents/indian-waste-image-dataset-multi-class-object-detection-and-instance-segmentation
- E-waste data: https://data.gov.in/resource/year-wise-details-volume-e-waste-generation-and-recycled-under-e-waste-management-rules
- Plastic EPR (Rajya Sabha): https://rsdebate.nic.in/bitstream/123456789/759350/1/PQ_267_20032025_U2297_p310_p312.pdf

**Comparable hackathons and products**
- RecycLENS: https://www.fm.virginia.edu/employees/employeenews/2025/recycling-app-wins-prize.html
- EcoBite: https://news.dukekunshan.edu.cn/campus-news/dku-student-wins-first-place-at-stanford-hackathon-with-app-to-fight-food-waste/
- Waste Watcher AI: https://as.cornell.edu/news/food-waste-solution-wins-top-prize-hackathon
- Spoon Share: https://blog.google/technology/developers/meet-the-students-that-are-changing-the-world-through-technology/
- Sorty McSortface: https://www.engineering.upenn.edu/stories/smart-recycling-bin-wins-pennapps-xvi-92651fa32f8a/
- Trashé: https://azure.microsoft.com/en-us/blog/microsoft-azure-ai-hackathon-s-winning-projects/
- EcoLoop: https://kathmandupost.com/money/2025/06/09/ecoloop-triumphs-at-waste-hackathon-bin-there-hacked-that
- Sortacle: https://devpost.com/software/sortacle
- Oscar Sort at ASU: https://news.asu.edu/20250829-environment-and-sustainability-asus-new-aipowered-oscar-sort-devices-help-recycling
- AMP Robotics: https://www.therobotreport.com/amp-robotics-raises-91m-accelerate-deployment-recycling-systems/
- Greyparrot: https://www.wastedive.com/news/greyparrot-27m-funding-round-scales-ai-recycling-analytics/826339/
- ZeroWaste dataset: https://arxiv.org/pdf/2106.02740v3
- TreeHacks 2025: https://stanforddaily.com/2025/02/18/treehacks-awards-200000-in-prizes-to-students-from-around-the-world/ · TreeHacks 2026: https://stanforddaily.com/2026/02/15/12th-annual-treehacks/

**Judges:** see the source notes in §6 (Suman Debnath: https://ai.engineer/speakers/suman-debnath; Gayathri Chilukala: https://github.com/GayathriChilukala/hackathon-judge-portfolio; others from Devpost judge listings and LinkedIn/GitHub snippets).

**Unresolved or unverified:**
- rules on pre-existing work and AI tools;
- exact SWM 2026 compensation amounts and the item-level schedule text (verify in M2);
- current PMC segregation rate;
- whether the "Best ML Usage" and "Best Pitch" categories will be awarded (listed as TBD).

---

## Appendix A: 11-day compressed cut (if the real Dec 21 deadline governs)

Same product, same hook, smaller evidence base. Days are counted from Dec 10.

| Day | Work |
|---|---|
| D1 (Dec 10) | M1 + M2 combined (catalog of about 16 classes, merging rare ones); start photos and recruit 8–10 households |
| D2–D3 | M3-lite: ≥400 own images + TACO remap, auto-label + review. M4 in parallel (scan flow, DB, Blob) |
| D4 | M5: train v1, export, calibrate, minimal eval |
| D5 | M6: browser inference + overlay |
| D6 | M7: VLM verify + hazard sweep + fallback; ablation on 50 bags |
| D7 | M8 + M9-lite: verdict, household card (en/mr), dashboard KPIs + trend (skip the print report) |
| D5–D9 | Mini-pilot: 3 days baseline + 3 days feedback (≥8 households, ≥60 scans), reported honestly as an early signal |
| D8 | M10-lite: offline queue (skip install polish); corrections stored (no retrain) |
| D9 | M13-lite: tests for rules, auth and idempotency; deploy; seed demo society |
| D10 (Dec 19) | Video + write-up; submit by the evening of Dec 20 IST at the latest |
| D11 (Dec 20–21) | Buffer only, before 10:30 AM Dec 21 |

**Dropped in the compressed cut:** v2 retrain, print report, QR sheet design polish, `/impact` page (put its content in the README), Hindi (keep en + mr), second rules pack, Deployxa.

---

## Appendix B: Demo video script (target 2:40)

| Time | Visual | Voiceover / caption |
|---|---|---|
| 0:00–0:10 | Four bins, four colours; then a Pune doorstep | "Since April 2026, Indian law requires every home to split waste four ways. Nobody can check if they do." |
| 0:10–0:25 | Stats overlay with sources | "Segregation is counted by ward, not by bag. Pune's 3,900 SWaCH waste pickers see every bag. Their income depends on clean dry waste." |
| 0:25–0:55 | **Signature scan** (real phone recording): QR → "Dry" → photo → boxes snap in, airplane mode visible | "Chaar: scan the door, snap the bag. On-device, offline, under a second. Sanitary pad in the dry bag. Battery, special care. Score 40. ₹23 of recyclables at risk." |
| 0:55–1:10 | Final verdict arriving; the "verified by AI" chip; a hazard caught (only if real) | "When the detector is unsure, a vision-language model double-checks, and says 'not sure' rather than guess." |
| 1:10–1:25 | Household's phone: Marathi card via WhatsApp | "The household gets a card in Marathi, Hindi or English: exactly what to fix. No app to install." |
| 1:25–1:45 | Society dashboard + compliance report | "Societies, now accountable as bulk generators, get live compliance data and a monthly report." |
| 1:45–2:10 | Eval table + ablation + latency; dataset card | "We built the first open dataset of Indian household waste labelled to the 2026 four streams. Hybrid beats detector-only by X F1 at ₹Y per 1,000 scans." |
| 2:10–2:30 | Pilot chart (real) | "In a 2-week pilot with N households, fully segregated bags went from A% to B%. Small sample, early signal." |
| 2:30–2:40 | Logo + tagline + links | "Chaar. Four streams. One photo. Proof at every doorstep." |

Fill X, Y, N, A and B **only with real measured numbers**.

---

## Appendix C: Devpost write-up skeleton

- **Inspiration:** the April 2026 rules; the ward-vs-bag measurement gap; SWaCH waste pickers.
- **What it does:** the three surfaces; the signature flow.
- **How we built it:**
  - dataset (counts) and model (mAP);
  - hybrid routing with calibration and abstention (thresholds);
  - on-device ONNX (latency on a named phone);
  - rules-as-data;
  - stack.
- **Challenges:** small objects; low-end phones; honest abstention; privacy by design.
- **Accomplishments:** the open dataset; the pilot numbers; the offline capability.
- **What we learned.**
- **What's next:**
  - a partnership pilot with a SWaCH ward;
  - a weight-estimation model;
  - Hindi and Marathi voice;
  - more rules packs;
  - ULB inspector view;
  - continuous learning from corrections at scale.
- **Theme paragraph (required):**

  > *Problem:* India's SWM Rules 2026 mandate four-stream source segregation, but compliance is measured by ward coverage rather than by the contents of household bags, so contamination of dry waste (which destroys recyclate value for waste pickers) and leakage of hazardous special-care items go unmeasured and unaddressed. *Measurement:* Chaar measures success with (1) the share of bags fully segregated per household and society over time, (2) the contamination rate of dry bags, (3) special-care items intercepted before landfill, and (4) the rupee value of recyclables recovered versus at risk. Success means a sustained rise in segregated bags and recovered value after feedback begins. We measured this in a baseline-then-feedback pilot (N households, M scans) and would validate it at ward scale against PMC dry-waste-centre purity and the recovered tonnage.
- **Built with:** Next.js, TypeScript, Tailwind, ONNX Runtime Web, Ultralytics YOLO, Claude, Neon Postgres, Drizzle, Vercel, Vercel Blob.
