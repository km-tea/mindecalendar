import {redirect} from 'next/navigation';import {getSession} from '@/lib/session';import TeacherDashboard from './ui';
export default async function Teacher(){const u=await getSession();if(!u)redirect('/login');if(u.role!=='teacher')redirect('/student');return <TeacherDashboard teacherName={u.name}/>}
