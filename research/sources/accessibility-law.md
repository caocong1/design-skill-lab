# Accessibility law and standards by market (EU, US, ISO, China), as of 2026-11-30
- id: accessibility-law · url: https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf · fetched: 2026-11-30 · method: fetch + browser + json-api
- review_by: 2027-02-28 (perishable +90d) · licence note: paraphrased digest, not a mirror
> 中文导语：一张按市场排的"法律引用哪个标准、哪个版本、哪天生效"对照表：欧盟 EAA 与 EN 301 549（v4.1.1 已发布，但还没在官方公报上引用），美国 ADA Title II（期限推迟到 2027/2028），ISO/IEC 40500:2025，以及中国的《无障碍环境建设法》、GB/T 37668 和一批 2025–2026 年新出的适老化、无障碍国标，外加工信部适老化规范里的具体数字。设计目标定为 WCAG 2.2 AA；交付时写清楚面向哪个市场、对应哪条法规。2026-11-01 复核：各项日期都没变；GB/T 47523-2026 当天生效（正文仍被验证码挡住，没有读到）；EN 301 549 V4.1.1 仍未在官方公报上引用；美国司法部仍只有"考虑延期、再发 NPRM"的议程，没有新规；新增工信部 2026 年两份文件和全国人大执法检查的结论。2026-11-30 复核：GB/T 37668-2026 已发布（2027-02-01 实施）；GB/T 47523-2026 正文已读到（第 30–31 条）；EN 301 549 V4.1.1 已送交欧盟委员会，ETSI 的公报引用目标是 2027-01-22。

Re-read on 2026-11-01 (json-api + fetch): Publications Office SPARQL over cellar; the Commission's harmonised-standards index and its accessibility page; ada.gov web-rule page; Federal Register API (DOJ documents under 28 CFR 35 since 2026-06-01; document 2026-07663); reginfo.gov Unified Agenda RIN 1190-AA82 (pub 202510); access-board.gov/ict and news; openstd and std.samr.gov.cn records for GB/T 47523-2026 (plan 20231997-T-339) and GB/T 37668 (plan 20252537-T-469); SAC 公告 2026年第21号 (std.sacinfo.org.cn); MIIT 工信厅信管函〔2026〕223号 and 工信部信管函〔2026〕258号; 人民日报 2026-10-14 (gmw.cn repost); SAMR 2026-10-23 approval notice. `iso.org` returned 403. Result: no dated fact changed; facts 13, 15, 17 and 20 carry the re-check; facts 24–26 added.

Read on 2026-09-27. EU: Directive (EU) 2019/882 full text via the Publications Office cellar (`http://publications.europa.eu/resource/celex/32019L0882`,
because EUR-Lex blocks automated fetches); Implementing Decision (EU) 2021/1339 (cellar `32021D1339`); ETSI deliver directory
`/deliver/etsi_en/301500_301599/301549/` and the EN 301 549 V4.1.1 PDF (browser; pdftotext). US: Federal Register API documents 2024-07758 and
2026-07663 (full text); access-board.gov/ict (Revised 508 Standards). ISO: iso.org/standard/91029.html (browser); W3C WAI news 2025-10-21 and the W3C
press release. China: npc.gov.cn law text; std.samr.gov.cn national-standard search and detail pages (browser); miit.gov.cn notice
工信厅信管函〔2021〕67号 with its three annexes (browser).

## Key facts
EU: European Accessibility Act (Directive (EU) 2019/882)
1. Member States had to transpose by **2022-06-28** and **apply from 2025-06-28** (Art. 31(1)–(2)). Answering 112 emergency calls may apply from
   2027-06-28 at the latest (Art. 31(3)).
2. Scope (Art. 2): products placed on the market after 2025-06-28 (consumer computers and their OS, payment terminals, ATMs, ticketing and check-in
   machines, interactive information kiosks, phones and other consumer terminals for e-communications and AV media, e-readers). Services provided
   to consumers after that date: electronic communications, access to AV media, the **websites, mobile apps, e-tickets and real-time information of
   air, bus, rail and water passenger transport** (urban, suburban and regional transport: only their self-service terminals),
   **consumer banking**, **e-books and dedicated software**, **e-commerce**.
3. Excluded content of websites and apps (Art. 2(4)): pre-recorded time-based media and office files **published before 2025-06-28**; online maps
   (if the essential information for navigation is accessible in another digital form); third-party content not funded, developed or controlled by
   the operator; archives not updated after 2025-06-28.
4. Websites and apps must be accessible "in a consistent and adequate way by making them **perceivable, operable, understandable and robust**"
   (Annex I, Section III, point (c), the general requirements for all services; Section IV adds sector-specific ones such as POUR identification
   and payment for banking and e-commerce). The Directive names no WCAG version itself.
5. **Microenterprises providing services are exempt** (Art. 4(5)). Microenterprise = **fewer than 10 persons** and turnover or balance sheet
   **≤ EUR 2 million** (Art. 3(23)). Operators may rely on fundamental alteration or disproportionate burden only after an assessment that is
   **documented and kept for 5 years** (Art. 14(2)–(3); microenterprises dealing with products need not document it, and service providers renew
   it at least every five years, Art. 14(4)–(5)).
6. Transition (Art. 32): services may keep using products they lawfully used before 2025-06-28 **until 2030-06-28**. Service contracts agreed before
   2025-06-28 continue unchanged until they expire, but no longer than five years from that date. Member States may allow **self-service terminals**
   in use before that date to stay until the end of their economic life, **max 20 years** after entry into use.
7. Presumption of conformity comes only from harmonised standards **whose references are published in the OJEU** (Art. 15(1)).

EU: EN 301 549
8. **V3.2.1 (2021-03)** is the version cited in the OJEU, by Implementing Decision (EU) 2021/1339, under the **Web Accessibility Directive
   (EU) 2016/2102** (public-sector websites and apps). It maps to WCAG 2.1 AA.
9. **V4.1.1 (2026-09)** was published in the ETSI deliver directory on **2026-09-02** (draft V4.1.0 for enquiry 2025-11-12, vote draft 2026-06-24).
   Its foreword: prepared under standardisation request **C(2022) 6456 (M/587)** for the EAA. It confers presumption of conformity with 2019/882
   **"once… cited in the Official Journal"**. National transposition dates: adopted **2026-08-24**; doa **2026-11-30**; dop/e **2027-05-31**;
   dow **2028-05-31**.
10. V4.1.1 changes: clauses 9 (web), 10 (documents) and 11 (software) aligned to **WCAG 2.2**; new **Annex ZB** (mapping to EAA requirements) and
    **clause A.2** (EAA conformance tables); Annex ZA updated for 2016/2102; RTT/total conversation extended. 4.1.1 Parsing is dropped: clause 9.4.1.1 is now
    "Void", with a note explaining why (the document and software clauses carry the same note). Clause 9.0: WCAG 2.2 AA equals clauses 9.1–9.4 plus 9.6. WCAG 2.1 AA equals the same minus 9.2.4.11, 9.2.5.7, 9.2.5.8, 9.3.2.6,
    9.3.3.7 and 9.3.3.8.
11. New **user-preference clauses**. **9.7**: a web page shall not block the user agent's preference modes or explicitly override documented
    platform accessibility settings unless essential. Note 4 names CSS `forced-color-adjust` as an override to use only where essential. **11.7**:
    non-web software shall follow platform accessibility preferences. Note 6 lists colour filters, contrast, text size, pointer size and text cursor.
12. Native apps are covered by clause 11 with WCAG wording adapted. **11.2.5.8** applies the 24 x 24 CSS px target-size criterion to non-web
    software. Clause 4.2.2 (usage with limited vision), note 4: best practice is smallest text with an **x-height ≥ 8 CSS px** (1.2 mm at 400 mm
    viewing distance), a floor and not a body size. Clause 5.1.4: ICT whose functionality is closed to text enlargement (kiosks) must offer a mode
    with text **x-height ≥ 16 CSS px**.
13. No Commission implementing decision citing V4.1.1 was found as of 2026-09-27 (a Publications Office SPARQL title search for 2026 acts naming
    Directive 2019/882 returned only a court case and procurement documents; see "Not verified"). Until one is published, V4.1.1
    gives no formal presumption under the EAA, and V3.2.1 stays the cited version under 2016/2102. Re-checked 2026-11-01: still none (cellar SPARQL over English titles since 2026-06-01 naming 301 549, "accessibility requirements for products and services" or 2019/882 returns only the Public Procurement Act proposal and its staff documents; the Commission's harmonised-standards index lists under "Accessibility" only the 2016/2102 decision pages, naming no standard version). Secondary sources forecast the citation around 2026-11-30 or 2026-12-16; not verified.

US
14. **ADA Title II** final rule (DOJ, 89 FR 31320, published 2024-04-24, effective 2024-06-24): web content and mobile apps of state and local
    governments must meet **WCAG 2.1 Level AA** (the static 2018 version, 28 CFR 35.200–35.205).
15. Interim final rule **91 FR 20902 (2026-04-20, effective that day)** moved compliance dates: population **≥ 50,000: 2026-04-24 → 2027-04-26**.
    Population **< 50,000 and special district governments: 2027-04-26 → 2028-04-26**. Comments closed 2026-06-22. DOJ says it "plans to engage in
    future rulemaking" on the rule's substance and may issue an NPRM. If none is issued and nothing suggests further delay, it "fully anticipates
    implementing the regulation at the new deadline". Re-checked 2026-11-01: ada.gov still shows 2027-04-26 / 2028-04-26 and WCAG 2.1 AA; no DOJ document under 28 CFR part 35 has appeared in the Federal Register since 2026-06-01; the Unified Agenda entry RIN 1190-AA82 (pub 202510) reads "Final Rule Stage", "Economically Significant", "EO 14192 Designation: Deregulatory", timetable "Interim Final Rule 07/00/2026" and "NPRM To Be Determined", abstract: "considering whether to extend the deadlines … then publish a Notice of Proposed Rulemaking (NPRM) to reconsider whether some of the regulatory provisions … could be made less burdensome." A National Federation of the Blind suit against the extension (filed 2026-05-27, summary-judgment motion 2026-09-28, no decision) is reported by secondary trackers only.
16. **Section 508** (federal agencies; Revised 508 Standards E205.4): electronic content conforms to **WCAG 2.0 Level A and AA**.

ISO
17. **ISO/IEC 40500:2025** "W3C Web Content Accessibility Guidelines (WCAG) 2.2", edition 2, ISO lists publication **2025-09**, 72 pages, free (CHF 0).
    W3C announced the approval on **2025-10-21**, processed through JTC 1 as a PAS. W3C: it is "the **October 2023 version** of WCAG 2.2" (not the
    2024-12-12 errata edition), and W3C is working to update ISO/IEC 40500 and EN 301 549 to the latest 2.2 text. The ISO page shows stage 90.92
    "to be revised" with **ISO/IEC DIS 40500** under development. Re-checked 2026-11-01: `iso.org` unreachable (403); the WAI "WCAG 2 Overview" (updated 2026-09-17) says ISO/IEC 40500:2025 "is exactly the same as the October 2023 version of WCAG 2.2" and "We expect the December 2024 version of WCAG 2.2 to be available as ISO/IEC 40500:2026 by late 2026."

China
18. **《中华人民共和国无障碍环境建设法》**: adopted 2023-06-28 (14th NPC Standing Committee, 3rd session), **in force 2023-09-01** (Art. 72). Art. 32:
    websites, service platforms and **mobile apps built with public funds "应当逐步符合"** the accessible-website design standards and national
    information-accessibility standards. The State **encourages** news, social, shopping, health, finance, education and transport sites and apps to
    comply gradually, and encourages map apps to add accessible-route navigation. Art. 33: terminal makers should gradually provide voice and large-font
    functions; self-service terminals in banks, hospitals, metro stations, airports, bus and ferry stations and large scenic areas **must** provide
    voice, large font and braille. Art. 29: emergency information in voice, large type, braille and sign language where conditions allow. Art. 51:
    local standards may not be lower than national ones.
19. **GB/T 37668-2019** 《信息技术 互联网内容无障碍可访问性技术要求与测试方法》: recommended national standard (推荐性), issued 2019-08-30, in force
    **2020-03-01**, TC28/SC35. Reviewed 2025-07-01 with the conclusion **修订**. The revision (plan **20252537-T-469**, same title) is "正在批准"
    (in approval): a 12-month project issued 2025-07-01 that adopts **ISO/IEC 40500:2025 (WCAG 2.2) non-equivalently (非等效)**. This contradicts
    the audit note that "no newer national standard" exists (research-knowledge.md §5).
20. Newer national standards found on std.samr.gov.cn (all 推荐性 except GB/Z 41284, a 指导性技术文件; contents not read): **GB/T 45395-2025** 小程序应用无障碍技术要求 (issued and in force
    2025-03-28); **GB/T 46070-2025** 移动智能终端信息无障碍通用规范 (issued 2025-08-29, in force 2026-03-01); **GB/T 47523-2026** 移动互联网应用程序适老化
    技术规范 (issued 2026-04-30, **in force 2026-11-01**; MIIT/TC485; drafted by CAICT with China Mobile, Douyin, Alibaba, Ant, vivo, Xiaomi, 上海寻梦,
    拉扎斯, Ping An Bank; confirmed in force on 2026-11-01: SAC 公告 2026年第21号 item 328 of 384 standards dated 2026-04-30, openstd status 现行, CCS M21, ICS 33.030, plan 20231997-T-339 "发布后6个月正式实施"; the openstd preview and download are gated by a verification code, so the text and its numbers remain unread, and the plan record's scope text is generic 无障碍 wording that must not be quoted as the standard); **GB/T 47797-2026** 政务服务平台适老化服务建设指南 (issued 2026-07-02, in force 2026-11-01); **GB/T 45445-2025** 电子商务平台适老化通用要求
    (2025-02-28); **GB/Z 41284-2022** 信息无障碍 网站设计无障碍评级测试方法 (reviewed 2026-01-08, kept); **GB/T 18978.171-2024** 软件无障碍设计指南 (in force
    2025-07-01); **GB/T 44382-2024** 与年龄相关的色光亮度对比度规范; **GB/T 44808.2-2024** age-related colour-vision colour combinations; **GB/T 44808.4-2024**
    minimum legible character size by age; **GB/T 32632-2026** ICT terminal accessibility design principles (in force 2027-03-01).
21. **MIIT notice 工信厅信管函〔2021〕67号** (dated 2021-04-06, published 2021-04-12), implementing 工信部信管〔2020〕200号. Websites follow Annex 1 +
    GB/T 37668-2019 + YD/T 1822-2008 (guided by the Internet Society of China). Apps follow Annex 2 + GB/T 37668-2019 (guided by CAICT). Evaluation:
    user satisfaction 40 %, technical 40 %, self-assessment 20 %, pass at **≥ 60/100**. The badge is valid **2 years**, with spot checks.
22. **Annex 2, 《移动互联网应用（APP）适老化通用设计规范》** (numbers a designer needs):
    - Type: sans-serif recommended; size adjustable (follow the system or an in-app setting). Main functions and main screens must reach a **largest
      size ≥ 30 dp/pt**. In the elder-mode UI (适老版界面) or a standalone elder app, main text **≥ 18 dp/pt**.
    - Line spacing **≥ 1.3x**; paragraph spacing **≥ 1.3x the line spacing**.
    - Contrast **≥ 4.5:1** for text, text images and icons; **≥ 3:1** for text **larger than 18 dp/pt**. Colour is never the only cue.
    - Touch targets: elder-mode UI main components **≥ 60 x 60 dp/pt**, other pages **≥ 44 x 44**. Standalone elder app home screen **≥ 48 x 48**,
      other pages ≥ 44 x 44.
    - Gestures give feedback; no gesture needing **3 or more fingers**. Enough time: where a time limit is not essential and involves no legal
      commitment or financial transaction, the UI does not change before the user finishes.
    - Pop-ups: an easy close button, **only at top-left, top-right or bottom-centre**, hit area **≥ 44 x 44 dp/pt**.
    - Entry: a prominent switch to elder mode on the home screen or a first-launch prompt, plus a **"长辈版"** entry in Settings. In-app search must find
      "长辈版", with aliases 亲情版 / 关爱版 / 关怀版.
    - Puzzle or image-selection CAPTCHAs need a form for another sense (text or voice). Screen readers must not be blocked, and every functional
      component must work with them.
    - **No ads or ad plug-ins** (and no random ad pop-ups) in elder mode or elder apps; **no induced download or payment buttons** anywhere in the app;
      personal data kept to the minimum necessary.
23. **Annex 1, 《互联网网站适老化通用设计规范》**: flat layout (avoid shadows, perspective, textures) or a separate simplified large-block version;
    regions told apart by colour. Desktop sites offer zoom and a large-text screen independent of the OS and browser. **Mobile web offers at least one
    font size ≥ 18 dp/pt.** Obvious focus states. Voice reading for components and text, at least on article pages, with an on/off switch. Visual
    CAPTCHAs need **≥ 2x magnification (including drag CAPTCHAs) and a non-visual alternative such as voice (both required)**. Codes that expire in
    **≤ 3 min** must announce the time limit by voice and allow extension to **≥ 2x**. Legal or financial submissions are reversible **within 10 min**
    (undo, or edit and resubmit; flash sales excepted). No ads or induced buttons in elder pages. Promotional floating windows come with page load and
    offer a permanent close. Avoid jargon and internet slang; keep common names and icons; offer "undo last step". Desktop: full keyboard operation and
    an extra-large cursor. Provide a desktop shortcut or client straight into the elder service.

China, 2026 instruments (added 2026-11-01)
24. **MIIT 2026.** 工信厅信管函〔2026〕223号 (成文 2026-05-15, 发布 2026-05-22) "关于开展2026年'数字适老中国行'活动的通知": theme "数字适老 智享生活", May–December 2026, "1+3+N" (one brand, three series, N regional events); phases 准备 May (plans due 5月30日前) / 实施 June–November / 总结 December, run with 基础电信企业, 中国信息通信研究院 and 中国互联网协会; "以标提质": "标准化、规模化推进互联网应用适老化及无障碍改造", exploring 纯语音打车, "一键免验证" for low-risk operations and 移动支付"老年专享" with unified technical specifications; e-commerce platforms encouraged to optimise "适老版". No mandatory duties, no GB/T numbers, no "长辈模式" wording; legal hook "落实《中华人民共和国无障碍环境建设法》要求". 工信部信管函〔2026〕258号 (2026-08-13, Q2 telecom service-quality 通告): "指导3161家与老年人、残疾人生活密切相关的网站、APP、小程序等完成适老化及无障碍改造"; app enforcement context: 27 batches of APP technical spot checks, 983 ordered to rectify, 122 publicly named, 28 removed.
25. **NPC Standing Committee 执法检查 of the 无障碍环境建设法** (June–July 2026; Beijing, Inner Mongolia, Shanghai, Hunan, Chongqing, Gansu), as reported by 人民日报 on 2026-10-14 (the formal report was not located on npc.gov.cn): "部分网站和应用程序的'长辈模式'仍存在广告内容和诱导性按键，农村地区'数字鸿沟'尤为明显"; the group recommends "加快建立健全信息无障碍领域强制性标准，增强标准的约束力"; built facilities "有而难用"; drug package inserts flagged for small print (Hunan public-interest litigation covered 27 pharma companies and 156 products). State-media report of the inspection, not the report itself.
26. **GB/T 37668 revision and the 2026-11-01 batch.** Plan 20252537-T-469 still "正在批准" on 2026-11-01, "拟实施日期：发布后3个月正式实施", "非等效采用 ISO/IEC 40500:2025"; GB/T 37668-2019 stays 现行 (复审 2025-07-01 "修订"). SAMR's 2026-10-23 approval batch (515 standards: 10 强制性, 466 推荐性, 39 指导性) names none as accessibility-specific. Secondhand (新华/央视 via chinanews, 2026-10-31): 54 强制性 and 465 推荐性 standards plus one 指导性技术文件 take effect 2026-11-01, naming 《移动互联网应用程序适老化技术规范》 and 《政务服务平台适老化服务建设指南》.

Re-checked 2026-11-16 (standards verifier: cellar SPARQL title searches, Federal Register API, reginfo.gov, ada.gov, access-board.gov; CN verifier: openstd.samr.gov.cn and std.samr.gov.cn record pages and a 光明网 repost). ETSI and iso.org answered 403 and were not read.
27. **No change in force dates.** No Commission implementing decision citing EN 301 549 V4.1.1 in the Official Journal yet (the forecasts are for 2026-11-30 or 2026-12-16); ISO/IEC 40500:2026 still "expected by late 2026" per W3C; ADA Title II dates unchanged (2027-04-26 and 2028-04-26), no NPRM; no Section 508 change. Not in this digest before: an HHS interim final rule of 2026-05-11 (Federal Register 2026-09266) moves the Section 504 web and app accessibility date for HHS recipients with 15 or more employees from 2026-05-11 to 2027-05-11.
28. **GB/T 47523-2026** is still unreadable in full (openstd: "该标准暂无全文，请等待更新" plus a captcha-gated preview). SECONDHAND (光明网 repost of the 2026-10-31 notice): it is a **recommended (推荐性)** national standard covering 可感知性、可操作性、可理解性、兼容性、安全性 requirements and their test methods. No clause or number was read, so the MIIT 2021 numbers remain the only numeric source.

Re-checked 2026-11-30 (json-api + fetch + browser): ETSI's work-item schedule (eWPM, work item 64282 = REN/HF-00301561); cellar SPARQL (English titles since 2026-11-01 naming 2019/882, 301 549 or accessibility requirements; decisions and regulations since 2026-11-20); the Federal Register API (28 CFR part 35 since 2026-04-01); ada.gov's web-rule page; the WAI WCAG 2 Overview; std.samr.gov.cn and openstd records; and GB/T 47523-2026 itself, opened with openstd's own 在线预览 button in headless Chrome (15 pages, no verification step; PDF pages 7–9, 11 and 12 read as rendered images: clauses 1–4 in full, tests 5.2.2 (results only)–5.3.4). Not re-read: the Directive, the EN 301 549 PDF, Section 508, the HHS rule, the Unified Agenda, iso.org and the MIIT annexes.
29. **EN 301 549 V4.1.1: delivered, not cited.** ETSI's schedule shows publication 2026-09-02, "Delivery to the EC" achieved **2026-10-30** (target 2026-09-23; the current status) and "Citation in the OJ" with a target of **2027-01-22**, not achieved. That is ETSI's target and the Commission decides; ETSI missed its own delivery target by five weeks, so treat it as a date to check. It replaces the secondhand forecasts in facts 13 and 27. Cellar has no implementing decision for 2019/882 (newest harmonised-standards decision indexed: 2026/2611 of 26 November, gas appliances).
30. **GB/T 37668-2026** (推荐性) was issued **2026-10-30** and takes effect **2027-02-01**. It fully replaces GB/T 37668-2019 (现行 until then), comes from plan 20252537-T-469 and is a non-equivalent adoption of ISO/IEC 40500:2025. openstd offers no online text (copyright of the adopted ISO standard), so no clause is quoted. 工信厅信管函〔2021〕67号 still names the 2019 version.
31. **GB/T 47523-2026, read.** Covers standalone elder apps and elder modes inside apps; its definition of an app includes 小程序 and 快应用 (3.1 note). Clause 4.1: except where a clause names the elder mode or elder app (4.2.1, 4.3.1, 4.4, 4.6.1), the requirements are **common to the whole app** (共性要求).
    - 4.2.1 sans-serif recommended, size adjustable; in elder mode or an elder app main text **≥ 18 dp/pt** by default (no 30 dp/pt largest size). 4.2.2 line spacing ≥ 1.3x, paragraph spacing ≥ 1.3x the line spacing. 4.2.3 text, text images **and icons** 4.5:1; text and text images at **≥ 18** dp/pt 3:1, while test 5.2.3 says **larger than** 18. 4.2.4 colour is never the only cue. 4.2.5 a non-text CAPTCHA needs an alternative for another sense.
    - 4.3.1 main components' clickable area **≥ 48 × 48** on the **home screen** of an elder app or elder mode, **≥ 44 × 44** on other pages. 4.3.2 feedback for gestures, none needing 3 or more fingers. 4.3.3 where a limit is not essential and creates no legal commitment or financial transaction, enough time and no change before the user finishes; its examples (untimed terms, **payment window ≥ 15 min, SMS and payment codes valid ≥ 5 min**) are pass/fail results in test 5.3.3. 4.3.4 a floating window (浮窗) has an easy close button, **≥ 44 × 44**, with no position rule; 3.3 defines 浮窗 as a component that floats above the page and can move within the window ("浮在页面上方,能在窗口移动的组件"), so ordinary modals and promo pop-ups are not shown to be covered.
    - 4.4 a prominent guide to elder settings and common functions when the app is installed from a store; a prominent switch on the home screen, or a first-launch prompt plus an entry under 设置 or 我的; search finds 长辈版 and the aliases 亲情版, 关爱版, 关怀版. 4.5 assistive tools are not blocked and functional components keep working (map imagery excepted). 4.6.1 in elder mode or an elder app, no ad content or plug-ins that affect normal use and no random ads or temporary ad pop-ups (not a full ad ban). 4.6.2–4.6.3 no induced download or payment components anywhere; minimum necessary data, per GB/T 35273-2020.
    - **Against MIIT Annex 2 (fact 22)**: looser on elder-mode targets (48 × 48 on the home screen and 44 × 44 elsewhere, against 60 × 60), the largest text size (none against ≥ 30 dp/pt) and ads in elder mode (only disruptive, random or temporary pop-up ads, against no ads or ad plug-ins at all). The close-button rules differ in scope and are not compared: 4.3.4 covers movable floating windows, fact 22 covers pop-ups and fixes three positions. It adds the three timing floors and the store-install guide. MIIT-only items stay labelled MIIT; where the two differ, design to the stricter.
32. **US and ISO unchanged.** ada.gov still gives 2027-04-26 and 2028-04-26; the only document under 28 CFR part 35 since 2026-04-01 is 2026-07663. WAI still expects the December 2024 version of WCAG 2.2 as an ISO standard by late 2026.

## What it changes for the skills
- 2026-11-30: skills/design-studio/references/fundamentals/accessibility.md (EU and China rows, the 适老化 section) and fundamentals/layout-and-spacing.md (the target row) follow facts 29–31.
- skills/design-studio/references/fundamentals/accessibility.md: a legal matrix, market → instrument → cited standard/version → dates (facts 1–21).
  Design target WCAG 2.2 AA everywhere; legal minimum today EU public sector EN 301 549 V3.2.1 (WCAG 2.1 AA), EU EAA V4.1.1 pending OJEU citation,
  US Title II WCAG 2.1 AA from 2027-04-26 / 2028-04-26, US federal WCAG 2.0 AA, CN GB/T 37668-2019 until 2027-01-31, then GB/T 37668-2026, plus 适老化 specs. Replace
  "WCAG 2.2 AA is … the legal reference in most places" (`color.md:59` today) with this matrix.
- skills/design-studio/templates/PRODUCT.md (Accessibility line) and process/truth-files.md: record target markets and sectors (EAA covers
  e-commerce, banking, transport, e-books, telecoms; microenterprise exemption for services), then derive the legal floor from the matrix.
- skills/design-studio/references/platforms/README.md, platforms/android.md, platforms/ios.md, platforms/harmonyos.md: for apps shipped in China,
  plan an elder mode (长辈版) as a first-class surface: entry points and search aliases, 60 x 60 dp targets in elder mode, main text ≥ 18 dp, scalable
  to ≥ 30 dp, no ads, pop-up close positions. GB/T 47523-2026 applies from 2026-11-01 (fact 31).
- skills/design-studio/references/platforms/mini-programs.md: cite GB/T 45395-2025 (mini-program accessibility) alongside the WeChat 适老化 rules.
- skills/design-studio/references/platforms/web.md: EN 301 549 9.7. Do not override user preferences; `forced-color-adjust: none` only where
  essential; respect platform text size and contrast settings.
- skills/design-studio/references/disciplines/product-ui.md: CAPTCHA alternatives (voice + 2x zoom), a 10-minute undo for legal or financial
  submissions (CN web spec), pop-up close placement and 44 x 44 hit area, no ads or induced buttons in elder flows.
- skills/design-studio/references/process/handoff.md and templates/acceptance-report.md: state the conformance target (standard, version, level)
  and the market it serves. For the EU, name EN 301 549 V4.1.1 clause A.2 / Annex ZB as the target structure.
- skills/critique-design/references/rubric.md: add a market-specific legal check (which instrument applies, and whether the design meets its cited
  version) in the Accessibility dimension.

## Not verified / open
- Correction vs the previous version (2026-11-30): facts 19, 20, 26, 27 and 28 describe the state on their own dates. The GB/T 37668 revision is no longer "in approval" (fact 30) and GB/T 47523 is no longer unread (fact 31). On 2026-11-30 "该标准暂无全文，请等待更新" appears on the openstd page only as a script string, not as its notice, so fact 28 may have misread it. Only type=download asks for a code (audit reading of the same day; the download was not attempted here). Not read: the text of GB/T 37668-2026.
- 2026-11-16: no dated fact changed; facts 27–28 add the Section 504 date and GB/T 47523's recommended status (secondhand).
- Correction vs the previous version (2026-11-01): no dated fact changed; facts 13, 15, 17 and 20 carry the re-check, facts 24–26 are new. Still pending: OJEU citation of EN 301 549 V4.1.1, a DOJ Title II NPRM, the GB/T 37668 revision, and the text of GB/T 47523-2026 (CAPTCHA-gated on openstd; no 征求意见稿 or CAICT 解读 with numbers found).
- Review trigger (perishable, +90d): OJEU citation of EN 301 549 V4.1.1 (ETSI target 2027-01-22), GB/T 37668-2026 taking effect (2027-02-01), a DOJ Title II NPRM, ISO/IEC 40500:2026.
- OJEU citation of EN 301 549 V4.1.1: no implementing decision was found (search plus secondary reports forecasting October–November 2026). The audit's
  "citation target ~2026-11-30" mixes this up with the standard's own **doa** date (2026-11-30). Superseded by fact 29.
- The audit said "the EAA's legal reference remains v3.2.1 until OJEU citation". Primary sources show V3.2.1 is cited under 2016/2102 (public sector),
  not under 2019/882. The EAA's own requirements are the functional ones in Annex I; using V3.2.1 for EAA work is common practice, not a presumption.
- No primary text was read for GB/T 37668-2019 thresholds, GB/T 37668-2026, or GB/T 45395 / 46070 (openstd previews, where offered, are images). Do not
  quote numbers from them until read.
- ADA Title III (private businesses) has no DOJ web technical standard in what was read. State laws, Canada (ACA/EN 301 549 adoption), UK, Japan
  (JIS X 8341-3) and Korea were not covered.
- EAA national transposition details (penalties, national deadlines, how member states implement Art. 32) were not read.
- Fact-check 2026-09-27 (independent re-read of the Directive via cellar XHTML, the ETSI PDF, Federal Register full texts, access-board.gov,
  iso.org in Chrome, npc.gov.cn, std.samr.gov.cn and the gov.cn/miit.gov.cn copies of 67号 incl. the Annex 3 weight table image): corrected the
  EAA website/app clause (Annex I Section III(c), not Section IV), the EN 301 549 x-height note (clause 4.2.2 note 4, not a note to 9.1.4.4),
  GB/Z 41284 (指导性技术文件, not 推荐性), and added "dedicated software" to the EAA e-book scope.
