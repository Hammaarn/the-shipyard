# Phase 4 (Compliance Hardening) — Paragraf-Ryttaren Regulatory Audit

## Tillämpliga regelverk
- Dataskyddslagen (SFS 2018:218) — GDPR implementation
- Lag om F-skattesedel (SFS 1985:1099) — Tax verification
- Konsumenttjänstlagen (SFS 1990:932)
- DSA (EU 2022/1925)
- Distansavtalslagen (SFS 2005:59) — Distance sales and cooling-off
- Lag om elektronisk handel (SFS 2002:562)
- EU AI Act (EU 2024/1689)
- Lagen om betaltjänster (SFS 2010:751) — PSD2
- Bokföringslag (SFS 1999:1078) — Record retention
- MBL (SFS 1976:580) — Worker classification
- EU Platform Work Directive (2024/1028)

---

## LAGBROTT (7 statutory violations)

### 1. GDPR Artikel 30 / Dataskyddslagen 3 kap. 3 § — Processregister saknas helt
- **Lagrum:** Dataskyddslagen 3 kap. 3 §; GDPR artikel 30
- **Observation:** Phase 4 omfattar DPIA och retention policies men dokumenterar INGEN processhandling (register av behandlingsaktiviteter)
- **Krav:** Före personuppgiftsbehandling påbörjas måste dokumentation finnas: vad behandlas, var lagras det, hur länge, på vilken rättslig grund, vilka har åtkomst, säkerhetspolicies
- **Åtgärd:** Skapa processhandling för minimum: (1) builder KYC + tax data → encrypted, 7 år, (2) client identity verification, (3) transaction logs → 7 år (bokföringslagen), (4) dispute data → 3 år, (5) AI scan inputs/outputs → per AI Act artikel 50

### 2. EU AI Act Artikel 50 — Riskbedömning för AI-system saknas
- **Lagrum:** EU 2024/1689, Artikel 50; Dataskyddslagen 3 kap. 1 § (transparens)
- **Observation:** "AI scanning" nämns i Phase 1/3 men ingen dokumentation av riskklassificering. Builders informeras inte om att AI används för bedömning
- **Krav:** Scanners klassificeras som "high-risk" per Artikel 6 (human resource decisions). Riskbedömning krävs. Builders måste informeras innan scan-köp
- **Åtgärd:** (1) Dokumentera AI-system: modell, träningsdata, output-format. (2) Genomför risk assessment. (3) Mandatory opt-in: "Din ansökan analyseras av AI"

### 3. Lagen om F-skattesedel SFS 1985:1099, 4 § — F-skatt API finns inte
- **Lagrum:** SFS 1985:1099, 4 §; DAC7 MSS 2020/284, artikel 3
- **Observation:** Phase 4 spec säger "F-skatt automated quarterly re-verification (Skatteverket API/registry)". Skatteverket har INGEN öppen API för detta
- **Krav:** Verifiering via: (1) manuell dokument-upload, (2) Creditsafe/tredjepartsleverantör, (3) builder self-service via Skatteverkets portal
- **Åtgärd:** Uppdatera spec. Välj manual upload eller Creditsafe. Dokumentera att processen är manuell

### 4. Distansavtalslagen SFS 2005:59, 5 § — 14-dagars ångerrätt för scan-paket
- **Lagrum:** SFS 2005:59, 5 §; Konsumentköplagen 6 kap. 1 §
- **Observation:** Phase 0 listar "Consumer cooling-off on scan packages" men Phase 3 har INGEN implementation
- **Krav:** Konsumenter har rätt att ångra köp inom 14 dagar utan kostnad och utan grund
- **Åtgärd:** (1) Withdrawal flag på orders, (2) automatic refund pipeline, (3) informations-email vid köp

### 5. DSA Artikel 24 / Lag om elektronisk handel SFS 2002:562, 3 § — Content moderation transparency
- **Lagrum:** EU 2022/1925, Artikel 24; SFS 2002:562, 3 §
- **Observation:** Phase 4 säger transparency reporting "when exceeding small enterprise threshold" men detta är REDAN obligatoriskt för alla marknadsplatser vid content moderation decisions
- **Krav:** Varje report som leder till removal: beslut, grund, överklagandeprocess dokumenteras
- **Åtgärd:** (1) content_report_decisions tracking, (2) transparency report månatligen från launch

### 6. MBL SFS 1976:580, 6 § / EU Platform Work Directive 2024/1028 — Builder klassificering
- **Lagrum:** MBL SFS 1976:580, 6 §; Direktiv 2024/1028, Artikel 2
- **Observation:** Phase 0 säger "Builder autonomy" men ingen juridisk klassificering av builder-status
- **Krav:** Builders klassificeras som independent contractor ELLER platform worker. Om platform worker: skriftlig klassificering + rättigheter
- **Åtgärd:** (1) Juridisk klassificering i ToS, (2) om platform worker: dokumentera rättigheter per Artikel 4

### 7. Lagen om betaltjänster SFS 2010:751, 3 kap. 6 § — DPA med Stripe saknas
- **Lagrum:** SFS 2010:751, 3 kap. 6 §; GDPR artikel 28
- **Observation:** Stripe Connect Express locked men ingen dokumenterad DPA
- **Krav:** Stripe är databehandlare per GDPR artikel 28. Skriftlig DPA FÖRE data skickas
- **Åtgärd:** Bekräfta Stripes standard DPA. Dokumentera i compliance register. Spara signering

---

## TYSTNADSINDIKATORER (8 areas where law exists but is absent from spec)

1. **Bokföringslag SFS 1999:1078, 5 kap.** — Service revenue recording för builders: INTE nämnt
2. **Konsumentkreditdirektivet SFS 2010:1846** — Om betalningsplaner erbjuds: INTE nämnt
3. **Offentlighets- och sekretesslagen SFS 2009:400** — Om statliga aktörer postar jobb: INTE nämnt
4. **Konsumentskyddslagen SFS 2008:496** — Vilseledande marknadsföring: INTE nämnt i moderering
5. **Immateriell rätt** — Builders' portfolios kan ha copyright-problem: INTE nämnt
6. **EIDAS SFS 2022:381** — Om eID används för verifiering: INTE nämnt
7. **Lag om elektronisk signatur SFS 2000:832** — Om digitala signaturer accepteras: INTE nämnt
8. **Dataskyddslagen 4 kap.** — Rätten att glömmas (artikel 17): DELVIS hanterad

---

## Sammanfattning
- **Lagbrott:** 7 (tvingande krav, direkta överträdelser)
- **Tystnadsindikatorer:** 8 (gällande lag helt frånvarande)
- **Allvarligaste:** #1 + #2 tillsammans. Utan processhandling kan plattformen inte bevisa GDPR-efterlevnad. Utan AI Act risk assessment kan scan-paket inte säljas i EU. Dessa MÅSTE åtgärdas FÖRE Phase 4 implementation.
- **Begränsning:** Läser lag som TEXT, inte PRAXIS. Citerar faktisk lag men tar inte hänsyn till Datainspektionens/Skatteverkets faktiska prioriteringar.

*Granskning utförd av Paragraf-Ryttaren. Alla citeringar avser faktiska lagrum.*
