import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'마음날씨 숲마을',description:'오늘의 마음을 기록하고 마음 달력으로 만나는 우리들의 작은 숲'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
