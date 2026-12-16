import type { z } from "zod";
import type { schemas } from "./schemas";
import state_ak from "../../data/states/ak.json";
import state_fl from "../../data/states/fl.json";
import state_nv from "../../data/states/nv.json";
import state_nh from "../../data/states/nh.json";
import state_sd from "../../data/states/sd.json";
import state_tn from "../../data/states/tn.json";
import state_tx from "../../data/states/tx.json";
import state_wa from "../../data/states/wa.json";
import state_al from "../../data/states/al.json";
import state_az from "../../data/states/az.json";
import state_ca from "../../data/states/ca.json";
import state_co from "../../data/states/co.json";
import state_de from "../../data/states/de.json";
import state_dc from "../../data/states/dc.json";
import state_ga from "../../data/states/ga.json";
import state_il from "../../data/states/il.json";
import state_in from "../../data/states/in.json";
import state_ia from "../../data/states/ia.json";
import state_ks from "../../data/states/ks.json";
import state_ky from "../../data/states/ky.json";
import state_la from "../../data/states/la.json";
import state_me from "../../data/states/me.json";
import state_mi from "../../data/states/mi.json";
import state_mn from "../../data/states/mn.json";
import state_ms from "../../data/states/ms.json";
import state_mo from "../../data/states/mo.json";
import state_mt from "../../data/states/mt.json";
import state_nj from "../../data/states/nj.json";
import state_ny from "../../data/states/ny.json";
import state_nc from "../../data/states/nc.json";
import state_nd from "../../data/states/nd.json";
import state_oh from "../../data/states/oh.json";
import state_ok from "../../data/states/ok.json";
import state_or from "../../data/states/or.json";
import state_pa from "../../data/states/pa.json";
import state_ri from "../../data/states/ri.json";
import state_sc from "../../data/states/sc.json";
import state_wi from "../../data/states/wi.json";
import state_ct from "../../data/states/ct.json";
import state_ma from "../../data/states/ma.json";
import state_md from "../../data/states/md.json";
import state_va from "../../data/states/va.json";
import state_wv from "../../data/states/wv.json";
import state_ne from "../../data/states/ne.json";
import state_vt from "../../data/states/vt.json";
import state_ut from "../../data/states/ut.json";
import state_ar from "../../data/states/ar.json";
import state_hi from "../../data/states/hi.json";
import state_id from "../../data/states/id.json";
import state_nm from "../../data/states/nm.json";
import state_wy from "../../data/states/wy.json";
// Parsed by scripts/validate.ts before static generation.
export const states = [
  state_ak,
  state_fl,
  state_nv,
  state_nh,
  state_sd,
  state_tn,
  state_tx,
  state_wa,
  state_al,
  state_az,
  state_ca,
  state_co,
  state_de,
  state_dc,
  state_ga,
  state_il,
  state_in,
  state_ia,
  state_ks,
  state_ky,
  state_la,
  state_me,
  state_mi,
  state_mn,
  state_ms,
  state_mo,
  state_mt,
  state_nj,
  state_ny,
  state_nc,
  state_nd,
  state_oh,
  state_ok,
  state_or,
  state_pa,
  state_ri,
  state_sc,
  state_wi,
  state_ct,
  state_ma,
  state_md,
  state_va,
  state_wv,
  state_ne,
  state_vt,
  state_ut,
  state_ar,
  state_hi,
  state_id,
  state_nm,
  state_wy,
] as unknown as (z.infer<typeof schemas.states> & { source: string })[];
