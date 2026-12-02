// import { lazy } from 'react';
// import Pricing from './Components/Pricing';
// import DeserveBetter from './Components/DeserveBetter';
// import Footer from './Components/Footer';
// import { Plus, User } from 'lucide-react';
// import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/react';

// const HowITWorks = lazy(() => import('./Components/HowITWorks'));
// const Features = lazy(() => import('./Components/Features'));

// const Home = () => {
//     return (
//         <div>

//             <nav className='top-0 z-50 border-border sticky px-14 py-4 bg-background/80 h-fit'>
//                 <div className='flex justify-between items-center backdrop-blur-md'>

//                     {/* Logo */}
//                     <a
//                         href='/'
//                         className='flex gap-2 items-center cursor-pointer'
//                     >
//                         <div className='bg-primary w-fit px-1 py-1 rounded-lg'>
//                             <Plus color='white' />
//                         </div>

//                         <h2 className='font-roboto font-bold tracking-tight text-xl font-foreground'>
//                             Clinivo
//                         </h2>
//                     </a>

//                     {/* Navigation */}
//                     <ul className='flex gap-8 text-sm font-medium text-muted-foreground font-inter'>
//                         <li>
//                             <a href='#features'>Features</a>
//                         </li>

//                         <li>
//                             <a href='#works'>How it works</a>
//                         </li>

//                         <li>
//                             <a href='#pricing'>Pricing</a>
//                         </li>

//                         <li>
//                             <a href='/admin/create-clinic'>Create Clinic</a>
//                         </li>
//                     </ul>

//                     {/* Right side */}
//                     <div className='flex gap-3 items-center'>

//                         {/* Login Dropdown */}
//                         <Menu as='div' className='relative'>

//                             <MenuButton className='p-2 rounded-full hover:bg-muted cursor-pointer'>
//                                 <User size={21} />
//                             </MenuButton>

//                             <MenuItems
//                                 anchor='bottom end'
//                                 className='w-48 mt-2 origin-top-right rounded-xl border border-border bg-background p-2 shadow-lg focus:outline-none'
//                             >
                                
//                                 <MenuItem>
//                                     <a
//                                         href='/admin'
//                                         className='block px-3 py-2 text-sm rounded-lg hover:bg-muted font-inter'
//                                     >
//                                         admin
//                                     </a>
//                                 </MenuItem>

//                                 <MenuItem>
//                                     <a
//                                         href='/doctor'
//                                         className='block px-3 py-2 text-sm rounded-lg hover:bg-muted font-inter'
//                                     >
//                                         doctor
//                                     </a>
//                                 </MenuItem>


//                                 <MenuItem>
//                                     <a
//                                         href='/receptionist'
//                                         className='block px-3 py-2 text-sm rounded-lg hover:bg-muted font-inter'
//                                     >
//                                         receptionist
//                                     </a>
//                                 </MenuItem>

//                             </MenuItems>
//                         </Menu>

//                         <button
//                             className='text-sm font-bold font-inter rounded-xl px-5 py-2.5
//                             shadow-sm bg-primary hover:opacity-90 text-white cursor-pointer'
//                         >
//                             Get started
//                         </button>

//                     </div>
//                 </div>
//             </nav>

//             <section className='flex items-center justify-center h-screen bg-foreground'>
//                 <div className='flex flex-col items-center justify-center w-[700px] gap-6'>

//                     <h1 className='font-inter font-bold text-7xl'>
//                         <p className='text-white tracking-tight'>
//                             Run your hospital
//                         </p>

//                         <span className='text-accent tracking-tight'>
//                             without the chaos
//                         </span>
//                     </h1>

//                     <p className='text-center text-white font-inter text-lg'>
//                         Clinivo connects patient intake, scheduling, billing, lab,
//                         and pharmacy into one secure, intelligent platform — so your
//                         team spends less time on software and more time on care.
//                     </p>

//                     <div>
//                         <button className='bg-accent px-8 py-4 font-bold font-inter rounded-xl hover:opacity-90 cursor-pointer'>
//                             Get Started Today
//                         </button>
//                     </div>

//                 </div>
//             </section>

//             <Features />
//             <HowITWorks />
//             <Pricing />
//             <DeserveBetter />
//             <Footer />

//         </div>
//     );
// };

// export default Home;


import { lazy } from 'react';
import Pricing from './Components/Pricing';
import DeserveBetter from './Components/DeserveBetter';
import Footer from './Components/Footer';
import {
    Plus,
    User,
    Menu as MenuIcon,
    ArrowRight,
    ShieldCheck,
    Stethoscope,
    ClipboardList,
    Building2,
    CalendarCheck,
    Receipt,
    FlaskConical,
    Pill,
    UserPlus
} from 'lucide-react';
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/react';

const HowITWorks = lazy(() => import('./Components/HowITWorks'));
const Features = lazy(() => import('./Components/Features'));

/* -------------------------------------------------------------------------- */
/*  Display config (presentation only)                                         */
/* -------------------------------------------------------------------------- */

const NAV_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'How it works', href: '#works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Create Clinic', href: '/admin/create-clinic' },
];

const ROLE_LINKS = [
    { label: 'Admin', href: '/admin', icon: ShieldCheck },
    { label: 'Doctor', href: '/doctor', icon: Stethoscope },
    { label: 'Receptionist', href: '/receptionist', icon: ClipboardList },
];

const HERO_CHIPS = [
    { label: 'Patient intake', icon: UserPlus },
    { label: 'Scheduling', icon: CalendarCheck },
    { label: 'Billing', icon: Receipt },
    { label: 'Lab', icon: FlaskConical },
    { label: 'Pharmacy', icon: Pill },
];

const Home = () => {
    return (
        <div className='bg-background'>

            {/* ---------- Navbar ---------- */}
            <nav className='sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md'>
                <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8'>

                    {/* Logo */}
                    <a
                        href='/'
                        className='flex cursor-pointer items-center gap-2'
                    >
                        <div className='w-fit rounded-lg bg-primary p-1'>
                            <Plus color='white' />
                        </div>

                        <h2 className='font-roboto text-xl font-bold tracking-tight text-foreground'>
                            Clinivo
                        </h2>
                    </a>

                    {/* Navigation (desktop) */}
                    <ul className='hidden items-center gap-1 font-inter text-sm font-medium text-muted-foreground md:flex'>
                        {NAV_LINKS.map((link) => (
                            <li key={link.label}>
                                <a
                                    href={link.href}
                                    className='rounded-lg px-3.5 py-2 transition hover:bg-muted hover:text-foreground'
                                >
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>

                    {/* Right side */}
                    <div className='flex items-center gap-2 sm:gap-3'>

                        {/* Login Dropdown */}
                        <Menu as='div' className='relative'>

                            <MenuButton
                                aria-label='Sign in'
                                className='flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card p-2 text-foreground shadow-sm transition hover:bg-muted sm:px-3.5'
                            >
                                <User size={18} />
                                <span className='hidden font-inter text-sm font-medium sm:inline'>Sign in</span>
                            </MenuButton>

                            <MenuItems
                                anchor='bottom end'
                                className='z-50 mt-2 w-56 origin-top-right rounded-2xl border border-border bg-background p-2 shadow-xl focus:outline-none'
                            >
                                <p className='px-3 pb-1.5 pt-2 font-inter text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                                    Sign in as
                                </p>

                                {ROLE_LINKS.map((role) => {
                                    const Icon = role.icon;
                                    return (
                                        <MenuItem key={role.label}>
                                            <a
                                                href={role.href}
                                                className='flex items-center gap-3 rounded-lg px-3 py-2.5 font-inter text-sm text-foreground transition hover:bg-muted data-[focus]:bg-muted'
                                            >
                                                <span className='rounded-md bg-primary/10 p-1.5 text-primary'>
                                                    <Icon size={15} />
                                                </span>
                                                {role.label}
                                            </a>
                                        </MenuItem>
                                    );
                                })}
                            </MenuItems>
                        </Menu>

                        <button
                            className='hidden cursor-pointer rounded-xl bg-primary px-5 py-2.5 font-inter text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.99] sm:block'
                        >
                            Get started
                        </button>

                        {/* Mobile navigation */}
                        <Menu as='div' className='relative md:hidden'>
                            <MenuButton
                                aria-label='Open menu'
                                className='cursor-pointer rounded-xl border border-border bg-card p-2 text-foreground shadow-sm transition hover:bg-muted'
                            >
                                <MenuIcon size={18} />
                            </MenuButton>

                            <MenuItems
                                anchor='bottom end'
                                className='z-50 mt-2 w-56 origin-top-right rounded-2xl border border-border bg-background p-2 shadow-xl focus:outline-none'
                            >
                                {NAV_LINKS.map((link) => (
                                    <MenuItem key={link.label}>
                                        <a
                                            href={link.href}
                                            className='block rounded-lg px-3 py-2.5 font-inter text-sm text-foreground transition hover:bg-muted data-[focus]:bg-muted'
                                        >
                                            {link.label}
                                        </a>
                                    </MenuItem>
                                ))}
                                <MenuItem>
                                    <button
                                        className='mt-1 w-full cursor-pointer rounded-lg bg-primary px-3 py-2.5 text-left font-inter text-sm font-semibold text-white transition hover:opacity-90'
                                    >
                                        Get started
                                    </button>
                                </MenuItem>
                            </MenuItems>
                        </Menu>

                    </div>
                </div>
            </nav>

            {/* ---------- Hero ---------- */}
            <section className='relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden bg-foreground px-4 py-20 sm:px-6'>

                {/* decorative glows + grid */}
                <div className='pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-primary/30 blur-3xl' />
                <div className='pointer-events-none absolute -bottom-40 -right-20 h-[26rem] w-[26rem] rounded-full bg-accent/10 blur-3xl' />
                <div
                    className='pointer-events-none absolute inset-0 opacity-[0.07]'
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
                        backgroundSize: '56px 56px',
                    }}
                />

                <div className='relative flex w-full max-w-3xl flex-col items-center gap-7 text-center'>

                    <span className='inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-inter text-xs font-medium text-white/80 backdrop-blur'>
                        <Building2 size={14} className='text-accent' />
                        Built for clinics and hospitals
                    </span>

                    <h1 className='font-inter text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl'>
                        <span className='block text-white'>
                            Run your hospital
                        </span>

                        <span className='block text-accent'>
                            without the chaos
                        </span>
                    </h1>

                    <p className='max-w-2xl font-inter text-base leading-relaxed text-white/75 sm:text-lg'>
                        Clinivo connects patient intake, scheduling, billing, lab,
                        and pharmacy into one secure, intelligent platform — so your
                        team spends less time on software and more time on care.
                    </p>

                    <div className='flex flex-col items-center gap-3 sm:flex-row'>
                        <button className='group flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-8 py-4 font-inter font-bold text-foreground shadow-lg shadow-accent/20 transition hover:opacity-90 active:scale-[0.99]'>
                            Get Started Today
                            <ArrowRight size={18} className='transition-transform duration-200 group-hover:translate-x-0.5' />
                        </button>

                        <a
                            href='#works'
                            className='rounded-xl border border-white/20 px-8 py-4 font-inter font-semibold text-white transition hover:bg-white/10'
                        >
                            See how it works
                        </a>
                    </div>

                    {/* module chips */}
                    <ul className='mt-4 flex flex-wrap items-center justify-center gap-2.5'>
                        {HERO_CHIPS.map((chip) => {
                            const Icon = chip.icon;
                            return (
                                <li
                                    key={chip.label}
                                    className='flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-inter text-xs font-medium text-white/80'
                                >
                                    <Icon size={14} className='text-accent' />
                                    {chip.label}
                                </li>
                            );
                        })}
                    </ul>

                </div>
            </section>

            <Features />
            <HowITWorks />
            <Pricing />
            <DeserveBetter />
            <Footer />

        </div>
    );
};

export default Home;