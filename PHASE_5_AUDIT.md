# Phase 5 calculation audit

Reviewed 2026-12-16. All 59 datasets await owner verification. [Review queue](DATA_TODO.md) and each JSON envelope identify the outstanding fields and primary sources.

## Independent checks

[Resident benchmarks](tests/calc/resident-audit.test.ts) compute expected results separately from the production tables. The 153 cases cover every state and DC for single, joint and head of household filers earning $80,000 with no pretax deductions, credits or dependents. They check paycheck and state comparison estimates. Targeted tests exercise thresholds and phaseouts. These examples cannot establish correctness for every income, credit or household. A statutory cliff can reduce net pay after a raise.

[Additional tests](tests/calc/phase5.test.ts) check mortgage and auto payments by discounting cash flows, compound interest by summing deposits, retirement by weighting contributions, salary by reversing the conversion, rent by budget ratios, both debt repayment orders and cost of living by relative price ratios across 387 markets. The price tests reuse the source observations. They do not independently authenticate BEA data. Other fixes cover invalid payoff years and negative zero in display.

## State evidence and assumptions

Supplemental sources retrieved 2026-12-16. State JSON files retain the primary citation.

- Idaho [section 63-3024](https://legislature.idaho.gov/statutesrules/idstat/title63/t63ch30/sect63-3024/) applies 5.3% above an indexed band. Multiply the statutory $2,500 single or $5,000 joint or household base by 321.943 / 163 using [BLS annual CPI-U](https://www.bls.gov/regions/northeast/data/consumerpriceindex_us_table.htm). The [2025 average](https://www.bls.gov/news.release/archives/cesan_10292026.htm) covers eleven months. Use federal taxable income before Idaho adjustments. Reconcile the unrounded estimate with the final schedule when available.
- Wyoming [legislative committee material, page 7](https://wyoleg.gov/InterimCommittee/2021/03-20210510Policy-Brief-Wyoming-Tax-Capacity-LCCC-WCBEA-1.pdf#page=7) identifies no personal income tax. [Title 39, section 39-12-101](https://wyoleg.gov/Statutes/Compress/title39.pdf#page=41) preempts local wage levies. The reservation of state authority alone does not impose a tax.
- [Alabama](https://www.revenue.alabama.gov/faqs/does-alabama-provide-for-a-federal-income-tax-deduction-2/) assumes estimated federal liability is paid. [Missouri](https://revisor.mo.gov/main/OneSection.aspx?section=143.171) applies its income tiers. [Oregon statute](https://www.oregonlegislature.gov/bills_laws/ors/ors316.html) and [estimated tax instructions](https://www.oregon.gov/dor/forms/FormsPubs/publication-or-estimate_101-026_2026.pdf) inform the subtraction. The [follow-up](DATA_TODO.md) reconciles the intermediate caps and household treatment with ORS 316.695.
- [Illinois limits](https://tax.illinois.gov/questionsandanswers/answer.851.html), [exemptions](https://tax.illinois.gov/forms/incometax/currentyear/individual/il-1040-instr/step-4---exemptions.html) and [Kansas instructions](https://www.ksrevenue.gov/incomebook26.html) cover filer and eligible dependent allowances. Check filing thresholds in [New Jersey](https://www.nj.gov/treasury/taxation/git_over.shtml) and [Virginia](https://www.tax.virginia.gov/who-must-file).
- [South Carolina](https://www.scstatehouse.gov/sess126_2025-2026/bills/4216.htm), [Rhode Island](https://tax.ri.gov/sites/g/files/xkgbur541/files/2026-01/2026%20RI-1040ES_w.pdf), [Minnesota](https://www.revenue.state.mn.us/sites/default/files/2026-11/m1-inst-26_2.pdf) and Maine [deduction](https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/26_item_stand_%20ded_phaseout_wksht_0.pdf) and [exemption](https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/26_1040es_pers_exempt_phaseout_wksht.pdf) worksheets support income-dependent reductions.
- [Connecticut tables C and D](https://portal.ct.gov/-/media/drs/forms/2026/income/ct-1040-tcs_1226.pdf) and [New York worksheets](https://www.tax.ny.gov/pdf/current_forms/it/it2105i.pdf) support addbacks and recapture. Full precision through display can differ from worksheet rounding.

## Before release

Recheck final Arizona and Idaho amounts, Ohio indexed exemptions and Vermont schedules. See DATA_TODO.md for the DC filing groups and Vermont dependent correction. Connecticut personal credits, Utah credits and local taxes can materially change results. California and Hawaii lookup tables may differ from continuous formulas. Review all state assumptions, domain and contact details before publication. No deployment was made.

