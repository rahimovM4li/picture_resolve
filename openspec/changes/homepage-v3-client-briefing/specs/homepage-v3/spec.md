## Purpose

Give visitors a complete, accessible German homepage based on the client briefing and allow authenticated editors to maintain it safely.

## ADDED Requirements

### Requirement: Hero
The homepage SHALL display section 1 in dark theme with the supplied German website text from page 3.

#### Scenario: Visitor views Hero
- **WHEN** the visitor reaches section 1
- **THEN** The opening camera composition, one semantic H1, both service terms and two working CTAs are present in HTML.

### Requirement: Kundenlogos
The homepage SHALL display section 2 in light theme with the supplied German website text from page 3.

#### Scenario: Visitor views Kundenlogos
- **WHEN** the visitor reaches section 2
- **THEN** Only permitted client marks appear directly below the hero, with names and accessible alternatives.

### Requirement: Wettbewerb
The homepage SHALL display section 3 in light theme with the supplied German website text from page 4.

#### Scenario: Visitor views Wettbewerb
- **WHEN** the visitor reaches section 3
- **THEN** Both audience perspectives and the full central slogan are visible, with the specified red title accent.

### Requirement: Leistungen
The homepage SHALL display section 4 in dark theme with the supplied German website text from page 5.

#### Scenario: Visitor views Leistungen
- **WHEN** the visitor reaches section 4
- **THEN** Two existing large film cards contain their full descriptions and resolve both short service URLs.

### Requirement: Projekte
The homepage SHALL display section 5 in dark theme with the supplied German website text from page 6.

#### Scenario: Visitor views Projekte
- **WHEN** the visitor reaches section 5
- **THEN** Only approved real cases may be promoted as client projects. Selected records preserve CMS order and link to details.

### Requirement: Bewertungen
The homepage SHALL display section 6 in dark theme with the supplied German website text from page 6.

#### Scenario: Visitor views Bewertungen
- **WHEN** the visitor reaches section 6
- **THEN** Published quotations have the original wording, source, permission, date and verified rating if supplied.

### Requirement: Marketingvergleich
The homepage SHALL display section 7 in light theme with the supplied German website text from page 7–8.

#### Scenario: Visitor views Marketingvergleich
- **WHEN** the visitor reaches section 7
- **THEN** Two company profiles, a labelled symbolic two-line illustration and the same ring in a box and capsule form one section. The argument and its limits are visible without motion.

### Requirement: Unterschied
The homepage SHALL display section 8 in dark theme with the supplied German website text from page 9.

#### Scenario: Visitor views Unterschied
- **WHEN** the visitor reaches section 8
- **THEN** The four original questions are grouped into three readable animated moments with a working inquiry CTA.

### Requirement: Investition
The homepage SHALL display section 9 in light theme with the supplied German website text from page 10.

#### Scenario: Visitor views Investition
- **WHEN** the visitor reaches section 9
- **THEN** Both verified consumer survey figures retain their correct context, a direct source and the original closing question.

### Requirement: Person und Ablauf
The homepage SHALL display section 10 in dark theme with the supplied German website text from page 11.

#### Scenario: Visitor views Person und Ablauf
- **WHEN** the visitor reaches section 10
- **THEN** Unverified identity and portrait are gated. Exactly four process stages work in natural mobile scroll.

### Requirement: FAQ
The homepage SHALL display section 11 in light theme with the supplied German website text from page 12.

#### Scenario: Visitor views FAQ
- **WHEN** the visitor reaches section 11
- **THEN** The six full source answers are server rendered and expand with a keyboard.

### Requirement: Kontakt
The homepage SHALL display section 12 in dark theme with the supplied German website text from page 13.

#### Scenario: Visitor views Kontakt
- **WHEN** the visitor reaches section 12
- **THEN** The inquiry form validates name, company, email, project goal and consent. Optional fields and service choices use the existing server delivery flow.

### Requirement: Editorial revisions and SEO
The existing editorial system SHALL support all sections and SEO including preview, revision persistence and authenticated publication.

#### Scenario: Publish an approved change
- **WHEN** an authorized editor saves and publishes the V3 page
- **THEN** the public route reflects the published revision and existing page records and media survive initialization.

### Requirement: Responsive and accessible delivery
The page SHALL render its text server-side, preserve canonical metadata, respect reduced motion, keep previews noindex and avoid eager loading offscreen media.

#### Scenario: Read on a narrow device
- **WHEN** a mobile visitor requests reduced motion
- **THEN** the full story is readable without forced scrolling or horizontal overflow, the FAQ accepts keyboard input and working subpages remain reachable.
