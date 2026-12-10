import type { PlanId } from "./types";
export interface Plan { id: PlanId; name: string; tagline: string; price: { monthly: number; yearly: number }; limit: number; features: string[]; cta: string; recommended?: boolean; }
export const PLANS: Plan[] = [
 {id:"starter",name:"Starter",tagline:"A simple way to get started.",price:{monthly:0,yearly:0},limit:25,features:["25 generations each month","Access to all six tools","Generation history"],cta:"Get started"},
 {id:"professional",name:"Professional",tagline:"For businesses ready to grow.",price:{monthly:19,yearly:16},limit:500,features:["500 generations each month","Access to all six tools","Save and manage results","Priority support"],cta:"Choose Professional",recommended:true},
 {id:"business",name:"Business",tagline:"More capacity for busy teams.",price:{monthly:49,yearly:41},limit:2000,features:["2,000 generations each month","Access to all six tools","Save and manage results","Advanced support"],cta:"Choose Business"},
];
export const PLAN_RANK: Record<PlanId,number> = {starter:0,professional:1,business:2};
export const YEARLY_DISCOUNT_LABEL = "Save 17%";
export function getPlan(id: PlanId | string): Plan { return PLANS.find(p=>p.id===id) ?? PLANS[0]!; }
export function isFreePlan(plan: Plan | PlanId | string): boolean { return (typeof plan==="string"?plan:plan.id)==="starter"; }
