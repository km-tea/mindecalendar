import {redirect} from 'next/navigation';import {getSession} from '@/lib/session';import StudentApp from './ui';
export default async function Student(){const u=await getSession();if(!u)redirect('/login');if(u.role!=='student')redirect('/teacher');return <StudentApp studentName={u.name}/>}
