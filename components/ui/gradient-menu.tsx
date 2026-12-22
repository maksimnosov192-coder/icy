import type { CSSProperties } from 'react';
import { IoHomeOutline, IoVideocamOutline, IoCameraOutline, IoShareSocialOutline, IoHeartOutline } from 'react-icons/io5';

const menuItems = [
  { title: 'Home', icon: <IoHomeOutline />, gradientFrom: '#a955ff', gradientTo: '#ea51ff' },
  { title: 'Video', icon: <IoVideocamOutline />, gradientFrom: '#56CCF2', gradientTo: '#2F80ED' },
  { title: 'Photo', icon: <IoCameraOutline />, gradientFrom: '#FF9966', gradientTo: '#FF5E62' },
  { title: 'Share', icon: <IoShareSocialOutline />, gradientFrom: '#80FF72', gradientTo: '#7EE8FA' },
  { title: 'Tym', icon: <IoHeartOutline />, gradientFrom: '#ffa9c6', gradientTo: '#f434e2' }
];

export default function GradientMenu() {
  return (
    <div className="flex w-full justify-center items-center min-h-screen bg-dark">
      <ul className="flex isolate gap-2 sm:gap-6 justify-center max-w-[96vw]">
        {menuItems.map(({ title, icon, gradientFrom, gradientTo }) => (
          <li
            key={title}
            tabIndex={0}
            style={{ '--gradient-from': gradientFrom, '--gradient-to': gradientTo } as CSSProperties}
            className="relative w-11 h-11 sm:w-[60px] sm:h-[60px] bg-white shadow-lg rounded-full flex items-center justify-center transition-all duration-500 hover:w-24 focus:w-24 sm:hover:w-[180px] sm:focus:w-[180px] hover:shadow-none focus:shadow-none group cursor-pointer focus-visible:outline-2 outline-offset-4 outline-white"
          >
            <span className="absolute inset-0 rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus:opacity-100" />
            <span className="absolute top-[10px] inset-x-0 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] blur-[15px] opacity-0 -z-10 transition-all duration-500 group-hover:opacity-50 group-focus:opacity-50" />
            <span aria-hidden className="relative z-10 transition-all duration-500 group-hover:scale-0 group-focus:scale-0 delay-0">
              <span className="text-2xl text-gray-500">{icon}</span>
            </span>
            <span className="absolute text-white uppercase tracking-wide text-sm font-semibold drop-shadow-md transition-all duration-500 scale-0 group-hover:scale-100 group-focus:scale-100 delay-150">
              {title}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
