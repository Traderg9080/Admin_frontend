'use client';
import {displayValue, fmt} from './shared';
import {CheckCircle2, ExternalLink} from 'lucide-react';
import type {PassportField, PassportSubmission} from '@/services/api/passport-builder.service';

function AnswerValue({field, value}: {field?: PassportField; value: unknown}) {
  if (field?.type === 'file' && typeof value === 'string' && /^https?:\/\//i.test(value)) {
    return (
      <a href={value} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-blue-700 underline break-all">
        <ExternalLink size={13}/> View uploaded file
      </a>
    );
  }
  if (typeof value === 'string' && /^https?:\/\//i.test(value)) {
    return <a href={value} target="_blank" rel="noreferrer" className="text-blue-700 underline break-all">{value}</a>;
  }
  return <>{displayValue(value)}</>;
}

export function UserPassportCard({submission,fields}:{submission:PassportSubmission;fields:PassportField[]}){
 const initials=(submission.userName||'User').split(' ').map(v=>v[0]).slice(0,2).join('').toUpperCase();
 const answers=Object.entries(submission.answers || {});
 return <div className="rounded-3xl overflow-hidden border bg-white shadow-sm">
  <div className="bg-[#20262f] text-white p-6">
   <div className="flex justify-between gap-3 items-start"><div className="text-xs tracking-[0.22em] uppercase text-gray-300">Trader Bridge</div><span className="rounded-full bg-white/15 px-3 py-1 text-[10px]">TRADER PASSPORT</span></div>
   <div className="flex gap-4 items-center mt-6"><div className="h-16 w-16 rounded-2xl bg-white/15 grid place-items-center text-xl font-bold">{initials}</div><div className="min-w-0"><h3 className="text-xl font-semibold break-words">{submission.userName}</h3><p className="text-xs text-gray-300 mt-1 break-all">{submission.email}</p><p className="text-[11px] text-gray-400 mt-2">{submission.userId}</p></div></div>
   <div className="flex flex-wrap gap-2 mt-6">{['experience','style','risk','risk_profile'].map(key=>submission.answers[key]?<span key={key} className="rounded-lg border border-white/20 px-2.5 py-1 text-[11px]">{displayValue(submission.answers[key])}</span>:null)}</div>
  </div>
  <div className="p-5"><div className="grid grid-cols-2 gap-3 mb-5"><div className="bg-gray-50 rounded-xl p-3"><div className="text-[10px] text-gray-500">Submitted</div><div className="font-semibold text-xs mt-1">{fmt(submission.submittedAt)}</div></div><div className="bg-gray-50 rounded-xl p-3"><div className="text-[10px] text-gray-500">Last updated</div><div className="font-semibold text-xs mt-1">{fmt(submission.updatedAt)}</div></div></div>
   <h4 className="text-sm font-semibold mb-3">Passport information</h4><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{fields.map(field=><div key={field.id} className="rounded-xl border p-3"><div className="text-[11px] text-gray-500">{field.label}</div><div className="font-semibold text-xs mt-2 break-words"><AnswerValue field={field} value={submission.answers[field.key]}/></div></div>)}
    {answers.filter(([key])=>!fields.some(field=>field.key===key)).map(([key,value])=><div key={key} className="rounded-xl border p-3"><div className="text-[11px] text-gray-500">{key} (archived field)</div><div className="font-semibold text-xs mt-2 break-words"><AnswerValue value={value}/></div></div>)}</div>
   <div className="flex gap-2 items-center text-[11px] text-gray-400 mt-5"><CheckCircle2 size={14}/> Passport submitted by user</div>
  </div>
 </div>;
}
