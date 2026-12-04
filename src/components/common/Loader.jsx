import {LoaderCircle} from 'lucide-react';
export default function Loader({label='Loading…'}){return <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-sm text-stone-500"><LoaderCircle className="animate-spin text-[#9a7041]" size={25}/><span>{label}</span></div>}
