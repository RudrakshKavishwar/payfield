## India Stage 7B - 2026-12-17

All six India files are pending review. See [India methodology](data/in/README.md) and each record's references. These records are additional to the 59 US files below.

- income-tax.json assessmentYear is null by design under the new tax-year system. Recheck the Finance Act and rules before publication.
- employment.json epfInterest remains null. Require a manual projection rate until EPFO declares a 2026-27 rate. Do not reuse the historical rate. Check the continuing gratuity notification, contribution class and pension eligibility.
- professional-tax.json otherAnnual remains null. Gujarat, Maharashtra and Telangana have salary schedules. Require explicit annual tax elsewhere, including explicit zero only when applicable. Recheck state exemptions and monthly wage definitions. Final null row limits mean open ended.
- Check hra.json locations, GST selections against the latest classification amendments and ppf.json against the applicable quarter. Review projection assumptions before release. Salary, EPF and PPF calculators and guides, plus every salary comparison, carry estimate notices and noindex. Keep them out of the sitemap until their dependencies have been resolved and reviewed. All six records appear in VERIFY.md and /data-status.

# 2026 data review queue

All 59 envelopes are pending owner review. Retrieved 2026-12-15 and 2026-12-16. Source links for each file live in its JSON. Consult the additional DOR references below for base definitions, exemptions or deductions. Keep verified false until the owner completes a line-by-line check.

## Phase 6 launch review

All 59 files remain unverified. See [VERIFY.md](VERIFY.md) and run pnpm verify:report for every null path. State data.confidence describes wage calculation coverage independently of owner verification. AZ, AR, ID, MD, OH and VT are estimates with public worksheet or statutory methods. Their pages remain noindex and outside the sitemap. A missing required amount without a supported estimate calls for manual treatment. Other states are complete for the modeled scope only. Retain limitations listed below. Rebuild after a confidence change.

The ten worked-example states follow the [Iowa Legislative Services Agency state population table](https://www.legis.iowa.gov/docs/publications/FCTA/1529518.pdf) for 2024, accessed 2026-12-16. The selection does not change the BLS city ranking. Contribution, premium and offer changes are illustrative inputs.

## National records

- federal.json — check all bands and standard deductions against IRS Rev. Proc. 2025-32 and IR-2025-103. The single, mfj and hoh final bracket to=null means open ended.
- fica.json — compare the SSA cap and Pub 15 rates. Annual thresholds now come from the owner-approved [IRS FAQ](https://www.irs.gov/businesses/small-businesses-self-employed/questions-and-answers-for-the-additional-medicare-tax). Do not substitute the Pub 15 employer trigger.
- retirement.json — regular 2026 elective deferral maximum only. Check against the IRS notice before publication. No catch-ups, compensation or combined plan limits. Projections freeze the current cap.
- col.json — 387 metro observations from BEA MARPP_MSA_2008_2025.csv in MARPP.zip. Check the 2025 column, lines 1–5, against the release. The observation year precedes the tax year. The housing category is rents.

## State estimates as of 2026-12-16

All 51 jurisdictions have wage estimates. See the [Phase 5 audit and supplemental references](PHASE_5_AUDIT.md). Wyoming has no individual wage income tax. Idaho uses the statutory CPI formula pending publication of the [2026 annual schedule](https://tax.idaho.gov/taxes/income-tax/individual-income/individual-income-tax-rate-schedule/). Replace indexedThreshold.published only after confirming the official values.

- Arizona's final deduction remains null. Use the prior-year amounts only for the 2026 estimate because 140ES explicitly instructs this in line 15. Reconcile with final 2026 Form 140.

## Alternative department publications checked 2026-12-16

- New Mexico now uses [Taxation and Revenue Department publications](https://www.tax.newmexico.gov/forms-publications/). Under Statutes with Regulations open Income Tax Act - Personal and Fiduciary Income Tax (revised May 20, 2026). See sections 7-2-2, 7-2-5.8, 7-2-7 and 7-2-39. Cross-check [Personal Income Tax Rates](https://www.tax.newmexico.gov/all-nm-taxes/current-historic-tax-rates-overview/personal-income-tax-rates/) page 1, effective for years beginning on or after January 1, 2025. The department directory also lists the 2026 NM Tax & Rev Tax Expenditure Report under Reports > Tax Expenditure Reports. See printed pages 36-37, 170 and 277.
- NM uses the federal standard deduction already in federal taxable income. The three state deduction fields remain null to avoid duplicating that amount. Estimates assume an independent resident with wage income and no state credits. Use adjusted wages as FAGI. For eligible dependents, apply the per-person exemption after the income reduction. Assume the federal personal exemption amount is zero for the separate joint and head-of-household deduction after the first dependent. Review that condition, special exemptions and filing-table differences when 2026 PIT instructions appear. The prior-year lookup table is not used.
- Idaho's [Individual Income Tax Basics](https://tax.idaho.gov/taxes/income-tax/individual-income/online-guide/) identifies the prior tax year. The [July payroll notice](https://tax.idaho.gov/pressrelease/withholding-tables-updated-for-2026/) and [computation methods](https://tax.idaho.gov/taxes/income-tax/withholding/computing/) concern employer withholding. Do not derive a statutory zero band by subtracting deductions from payroll thresholds.
- Wyoming's [FY2026 annual report](https://revenue.wyo.gov/annual-reports) covers the fiscal year ending June 30. The report and [2026 Taxing Issues newsletters](https://excise-tax-div.wyo.gov/newsletter-taxing-issues) for March, June, September and December do not explicitly establish individual wage-tax treatment. Silence cannot establish zero liability.

## State income tax follow-up on 2026-12-16

The primary references for each calculation are in the state envelopes. All supplemental links in this section were retrieved or checked on 2026-12-16. All estimates are before state credits. Review these details before verification.

- AR uses [AR1000ES](https://www.dfa.arkansas.gov/wp-content/uploads/2026_Final_AR1000ES_2.pdf), pages 2-3. Keep the printed excess baselines to the cent and all 29 transition rows. Confirm joint filing versus separate allocation and the wording below the first taxable band.
- AZ uses [2026 140ES](https://azdor.gov/sites/default/files/document/FORMS_INDIVIDUAL_2026_140ESBooklet.pdf) and the [2025 Form 140 instructions](https://azdor.gov/sites/default/files/document/FORMS_INDIVIDUAL_2025_140Booklet.pdf). The estimate excludes voluntary charitable increases and special exemptions.
- CA adds the [540-ES section D](https://www.ftb.ca.gov/forms/2026/2026-540-es-instructions.html) surcharge to the printed X, Y or Z computation. For taxable income at or below $100,000 the estimate uses rates instead of the filing table. Reconcile table differences and exemption credits.
- DE uses the [2026 PIT-EST](https://revenuefiles.delaware.gov/2025/PITForms_Instructions/Instructions/PIT-EST_Instructions_2026-01.pdf) page 2 for all statuses including head of household. Preserve the printed base beyond $60,000 even though it differs by fifty cents from the preceding band calculation.
- HI uses the schedules effective after 2024 with the [2026 deduction and per-person exemption](https://tax.hawaii.gov/FAQ/). Review filing-table differences, disability and age adjustments.
- KY follows lines 6-8 of the [2026 estimated worksheet](https://revenue.ky.gov/Forms/740-ES%20Instructions%20%282025%29.pdf) despite the filename. A single return uses one deduction. Review separate filing on a combined form independently.
- MD uses the [2026 PV worksheet](https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/forms/worksheets/2026-pv-worksheet.pdf) pages 1-2. Use annual worksheet deductions and FAGI tiers, not the payroll guide. Confirm against the final resident return. Local taxes and age-related exemptions remain excluded.
- OH uses the [annual schedule](https://tax.ohio.gov/individual/who-must-file/whats-new) and [draft IT 1040](https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/forms/DRAFTS/2026/it1040-booklet-draft.pdf) pages 20 and 22. The annual schedule and draft agree on $332 above the zero band. The [payment worksheet](https://dam.assets.ohio.gov/image/upload/v1768492539/tax.ohio.gov/forms/ohio_individual/individual/2026/ites-instructions-fi.pdf) shows $342. Recheck the final booklet in January 2027 before verifying.
- NE confirmed the joint boundary against [chronology table 1](https://revenue.nebraska.gov/sites/default/files/doc/research/chronology/4-607table1.pdf). PA confirmed traditional retirement deferrals and qualifying health premiums in the [compensation guide](https://www.pa.gov/agencies/revenue/forms-and-publications/pa-personal-income-tax-guide/gross-compensation).
## Follow-up sources retrieved 2026-12-16

- DC [Law 26-189](https://code.dccouncil.gov/us/dc/council/laws/26-189) amends section 47-1801.04(3A). Its filing groups clarify the duplicated single label in the [OTR notice](https://otr.cfo.dc.gov/release/notice-oct-1-2026-tax-changes). Use the 2026 OTR figures of $15,000 single, $22,500 household and $30,000 joint.
- OH [5747.02(A)](https://codes.ohio.gov/ohio-revised-code/section-5747.02) confirms $332 for 2026. The $342 amount belongs to 2025. [5747.025](https://codes.ohio.gov/ohio-revised-code/section-5747.025) confirms the $500,000 exclusion and indexing. Keep the three indexed amounts labeled draft pending final instructions.
- OR [316.695](https://www.oregonlegislature.gov/bills_laws/ors/ors316.html) applies joint thresholds to heads of household. The [2026 cap](https://www.oregon.gov/dor/forms/FormsPubs/publication-or-estimate_101-026_2026.pdf) of $8,750 implies an unrounded maximum in [8750,8800). The smaller statutory bases are 4/5, 3/5, 2/5 and 1/5 of the largest. Rounding each scaled interval down to $50 yields exactly $7,000, $5,250, $3,500 and $1,750. Recompute independently for future years.
- VT [section 5811](https://legislature.vermont.gov/statutes/section/32/151/05811) covers qualifying dependents. The [department symposium](https://tax.vermont.gov/sites/tax/files/documents/2026%20Fall%20Symposium%20-%20All%20Slides%20w%20alt%20text.pdf#page=134) confirms $5,400 per exemption. Use printed base taxes from [IN-114 page 2](https://tax.vermont.gov/sites/tax/files/documents/IN-114-Instr-2026.pdf#page=2) pending final schedules.
- AZ [43-1041](https://www.azleg.gov/viewdocument/?docName=https%3A%2F%2Fwww.azleg.gov%2Fars%2F43%2F01041.htm) prescribes indexing. No confirmed 2026 dollar table located. Keep final deductions null and retain the DOR worksheet convention. Idaho's annual schedule still ends at 2025. No superseding Arkansas or Maryland final resident instructions located.

## State review conventions

For every file below, check resident wage treatment, adjustments to federal wages, phaseouts, filing thresholds, special allowances, tax credits, spouses and additional taxes. Only the modeled base schedule is included. For modified federal bases the model uses federal taxable income before state modifications. Where the model uses adjusted wages, a 0 deduction denotes an exemption-only or gross-base calculation. Missing exemptions are omitted from base estimates. Review any omitted adjustments before publication.

- Except for Wyoming localTaxes.exists, each localTaxes.exists, unemploymentOrDisabilityPayroll.exists, salesTaxStateRate and propertyTaxAvgEffectiveRate is null. Research these fields separately for Phase 3. No absence of a tax should be inferred.
- In the register, D means standardDeduction null for the listed statuses. E means personalExemption null. F means flatRate null, inapplicable except for unclassified schedules. T means type null. For all progressive records, to=null ends each schedule at infinity. Empty brackets mean no progressive schedule supplied.
- Check CT and AL at every deduction step. Statutory cliffs can decrease net after a small raise. The property test checks monotonicity within continuous bands, with separate boundary tests. Check the state income tax follow-up above. All monetary thresholds in JSON are dollars. Rates are fractions.

| File under data/states | Null fields beyond shared fields | Review scope | Earlier DOR checks, retrieved 2026-12-15 |
|---|---|---|---|
| ak.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| al.json | F | Includes the sliding deduction and subtracts modeled federal income tax after credits, assuming it is accrued and paid. Excludes dependent exemptions. | [Check 1](https://www.revenue.alabama.gov/wp-content/uploads/2026/01/whbooklet_0126.pdf) [Check 2](https://www.revenue.alabama.gov/faqs/what-personal-exemptions-am-i-entitled-to/) |
| ar.json | E / F | Uses the 2026 AR1000ES estimate before credits. A joint estimate combines wages and allows two standard deductions. The transition table assigns fixed dollar amounts, so additional income can briefly lower net pay. |  |
| az.json | D single, mfj, hoh / E | Arizona Form 140ES directs 2026 estimates to use the 2025 basic standard deduction. The final 2026 deduction remains unconfirmed. Excludes special exemptions, charitable adjustments and credits. |  |
| ca.json | E / F | Includes the Behavioral Health Services Tax. Uses marginal schedules for estimates, so lower incomes can differ from the filing tax table. Excludes exemption credits. | [Check 1](https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html) |
| co.json | D single, mfj, hoh / E | Federal taxable income before Colorado adjustments. | [Check 1](https://tax.colorado.gov/individual-income-tax-guide) |
| ct.json | F | Includes the exemption phaseout, rate add-back and tax recapture from Tables A through D. Excludes personal tax credits. | [Check 1](https://portal.ct.gov/-/media/drs/forms/2026/income/ct-1040-tcs_1226.pdf) |
| dc.json | E / F | Uses the 2026 Office of Tax and Revenue standard deductions by filing status under DC Law 26-189. Excludes credits. | [Check 1](https://otr.cfo.dc.gov/release/notice-oct-1-2026-tax-changes) |
| de.json | E / F | Uses the 2026 PIT-EST computation table before personal credits and additional age or blindness deductions. | [Check 1](https://revenue.delaware.gov/employers-guide-withholding-regulations-employers-duties/) |
| fl.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| ga.json | E | Uses the regular wage schedule before state credits. |  |
| hi.json | F | Uses Hawaii rate schedules I to III instead of tax table ranges. Counts the filer, a joint spouse and eligible dependents. Excludes special disability and age allowances and credits. |  |
| ia.json | D single, mfj, hoh / E | Uses federal taxable income before state adjustments and credits. | [Check 1](https://revenue.iowa.gov/taxes/tax-guidance/withholding-tax/impact-one-big-beautiful-bill-act-employee-withholding) |
| id.json | D single / D mfj / D hoh / E / indexedThreshold.published | Estimated using the statutory CPI-U formula before state adjustments and credits. The final 2026 Tax Commission threshold is pending. The unrounded indexed threshold is used for estimates. Joint and household filers share the higher threshold. | See Phase 5 audit. |
| il.json | None | Includes eligible dependent exemptions and the federal AGI ceiling. Excludes age and blindness adjustments. |  |
| in.json | — | Uses the regular wage schedule before state credits. | [Check 1](https://www.in.gov/dor/i-am-a/individual/low-income-taxpayers) |
| ks.json | F | Includes a basic exemption for each eligible dependent. |  |
| ky.json | E | Uses the 2026 estimated tax worksheet with one deduction per return. Separate returns on a combined form are outside this estimate. | [Check 1](https://revenue.ky.gov/News/Pages/Kentucky-DOR-Announces-2026-Standard-Deduction.aspx) |
| la.json | E | Includes the 2026 inflation-adjusted standard deduction. | [Check 1](https://dam.ldr.la.gov/lawspolicies/RIB%2026-019.pdf) |
| ma.json | F | Wages only. Includes the surtax and basic exemption. Other deductions and low-income adjustments excluded. | [Check 1](https://www.mass.gov/info-details/personal-income-tax-exemptions) |
| md.json | E (tiered) / F | Uses the 2026 estimated-tax worksheet and adjusted wages as federal AGI. Counts the filer, joint spouse and eligible dependents. Excludes local tax, credits, and special age and blindness allowances. |  |
| me.json | F | Includes the income surcharge and both allowance phaseouts. Uses the published base amounts at each band. |  |
| mi.json | — | Uses the basic personal allowance only. |  |
| mn.json | E / F | Includes the M1 income limitations on standard deductions and eligible dependent exemptions. |  |
| mo.json | D single / D mfj / D hoh / E / F | One wage earner. Includes the percentage deduction for net federal tax, using adjusted wages as Missouri income. Assumes no separate state adjustments. |  |
| ms.json | F | Uses the regular wage schedule before state credits. |  |
| mt.json | D single, mfj, hoh / E / F | Uses the regular wage schedule before state credits. | [Check 1](https://revenue.mt.gov/montana-tax-simplification-resource-hub) |
| nc.json | E | Uses the regular wage schedule before state credits. |  |
| nd.json | D single, mfj, hoh / E / F | Uses the regular wage schedule before state credits. |  |
| ne.json | E / F | Basic standard deduction only. Excludes personal credits. | [Check 1](https://revenue.nebraska.gov/sites/default/files/doc/tax-forms/2025/drafts/f_1040N-ES_Draft.pdf) |
| nh.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| nj.json | F | Includes the filing threshold and eligible dependent exemptions. Excludes additional exemptions, wage adjustments and property deductions. | [Check 1](https://www.nj.gov/treasury/taxation/njit2.shtml) |
| nm.json | D single, mfj, hoh / F | Uses the New Mexico Income Tax Act under Statutes with Regulations, sections 7-2-5.8, 7-2-7 and 7-2-39. Assumes adjusted wages equal federal AGI, the filer is independent and the federal personal exemption amount is zero. Includes the income-based exemption and qualifying dependent deduction. Uses statutory rates before credits. Filing lookup tables can differ. | See alternative publications above. |
| nv.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| ny.json | E / F | Includes high-income benefit recapture using IT-2105 worksheets with full-precision fractions. City income taxes and credits are excluded. |  |
| oh.json | E (tiered) / F | Uses the 2026 statutory tax schedule and exemption cutoff. Indexed exemption amounts remain provisional from draft IT 1040 page 20. Assumes modified AGI equals adjusted wages. Counts eligible filers and dependents. Excludes credits and local taxes. |  |
| ok.json | F | Uses the regular wage schedule before state credits. | [Check 1](https://oklahoma.gov/content/dam/ok/en/tax/documents/resources/reports/annual-reports/otc/AR-2026.pdf) |
| or.json | E / F | Federal income tax subtraction follows ORS 316.695, including joint limits for heads of household. Excludes state credits. |  |
| pa.json | D single, mfj, hoh / E | Uses wages before traditional retirement deferrals. Assumes health premiums qualify. | [Check 1](https://www.pa.gov/agencies/revenue/forms-and-publications/pa-personal-income-tax-guide/gross-compensation) |
| ri.json | F | Both standard deductions and exemptions, including eligible dependents, phase out in steps based on modified federal AGI. |  |
| sc.json | E / F | The South Carolina income-adjusted deduction falls proportionally with federal AGI until it reaches zero. |  |
| sd.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| tn.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| tx.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| ut.json | E | Before the Utah taxpayer credit. Assumes no Utah additions or subtractions. |  |
| va.json | F | Includes the filing threshold. Excludes credits and age deductions. | [Check 1](https://www.tax.virginia.gov/sites/default/files/taxforms/withholding/any/employer-withholding-tables-july-2025-december-2026-any.pdf) |
| vt.json | F | Uses the preliminary 2026 IN-114 schedule with printed base taxes. Includes one exemption per eligible filer and qualifying dependent. Assumes no filer can be claimed by another taxpayer. | [Check 1](https://tax.vermont.gov/sites/tax/files/documents/2026%20Fall%20Symposium%20-%20All%20Slides%20w%20alt%20text.pdf) |
| wa.json | D single, mfj, hoh / E / F | No state tax on wages. |  |
| wi.json | F | Includes the sliding deduction and basic personal exemption. | [Check 1](https://www.revenue.wi.gov/Tax%20Forms%202026/2026-Form1-ES-Inst.pdf) |
| wv.json | F | Uses the regular wage schedule before state credits. | [Check 1](https://tax.wv.gov/Documents/TaxExpenditureStudy/CorporationNetIncomeTaxPersonalIncomeTaxAndFiduciaryIncomeTaxExpenditures.January.2026.pdf) |
| wy.json | D single / D mfj / D hoh / E / F | Wyoming has no state individual income tax. Title 39, chapter 12 also prevents local governments from levying income or wage taxes. | See Phase 5 audit. |

## Site configuration

Set SITE_URL and CONTACT_EMAIL to the production origin and monitored mailbox. Payfield remains a working name. Calculator defaults are examples. Insurance, tax, HOA, fees and PMI start at zero and must be supplied by the reader.


## Phase 3 local coverage

All four new datasets were retrieved on 2026-12-15. Review each matching source, then manually verify. Do not carry the ranks or nearest-market links forward automatically.

- cities.json includes the lead city of each of the 50 largest May 2025 BLS employment markets among the 387 US BEA metro observations. Every population value is null by design. The owner selected employment ranking instead of Census data. A metro job count must never be presented as city residents. Recheck city, state, HUD area and BEA metro matches each year.
- labor.json and cities.json use all-industry, all-occupation [BLS OEWS](https://www.bls.gov/oes/tables.htm) estimates via the [BLS series API](https://api.bls.gov/publicAPI/v2/timeseries/data/). The series field records the source identifier. Suffix 01 is employment and suffix 04 is annual mean wage. Check state and metro codes against current definitions and confirm the annual series year.
- rent.json repeats the four HUD amounts on cities.json for consistency checks. Compare the [FY 2026 schedule](https://www.huduser.gov/portal/datasets/fmr/fmr2026/FY2026_FMR_Schedule.pdf) with the [HUD May revision](https://www.huduser.gov/portal/datasets/fmr.html), especially Los Angeles, which uses the revised figures. Rent figures apply to the named HUD area for the lead city. They do not necessarily cover the whole BLS metro.
- pairs.json is the exclusive route list. Austin to Denver is the example pair. Remaining pairs were ranked by the 2025 BEA all-items ratio from lower to higher cost, greedily limiting each market to two appearances overall. This is an editorial selection by price difference, with no traffic estimates.
- All 51 wage estimates now run automatically. Check outstanding limitations above before publishing.
