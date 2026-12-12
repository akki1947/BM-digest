'use client';
import React, { useState, useMemo } from 'react';
import { Search, X, Plus, Leaf, Menu } from 'lucide-react';
import HomeView from './HomeView';
import DirectoryView from './DirectoryView';
import SoftwareView from './SoftwareView';
import LearningView from './LearningView';
import ProjectsView from './ProjectsView';
import GlobalSocietiesView from './GlobalSocietiesView';
import PolicyView from './PolicyView';
import GlobalClock from './GlobalClock';
const h = React.createElement;
const NAV_ITEMS = [
{ id: 'home', label: 'Home' },
{ id: 'directory', label: 'Directory' },
{ id: 'software', label: 'Software' },
{ id: 'learning', label: 'Learning' },
{ id: 'projects', label: 'Projects' },
{ id: 'societies', label: 'Societies' },
{ id: 'policy', label: 'Policy' }
];
export default function PortalWorkspace({
initialNews = [],
directoryItems = [],
softwareItems = [],
projectsItems = [],
societies = [],
learningItems = []
}) {
const [activeNav, setActiveNav] = useState('home');
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const homeItems = useMemo(
() => [...initialNews, ...directoryItems],
[initialNews, directoryItems]
);
const handleNavSelect = (navKey) => {
setMobileMenuOpen(false);
setActiveNav(navKey);
window.scrollTo({ top: 0, behavior: 'smooth' });
};
const handleSearchFocus = () => {
if (activeNav === 'policy' || activeNav === 'learning') {
handleNavSelect('home');
return;
}
const inputId =
activeNav === 'projects'
? 'projects-search-input'
: activeNav === 'software'
? 'software-search-input'
: activeNav === 'societies'
? 'societies-search-input'
: activeNav === 'directory'
? 'directory-search-input'
: 'global-search-input';
const input = document.getElementById(inputId);
if (input) {
input.scrollIntoView({ behavior: 'smooth', block: 'center' });
input.focus();
}
};
return h(
'div',
{ className: 'flex-1 flex flex-col' },
h(
'header',
{
className: 'sticky top-0 z-30 kliniko-gradient text-white shadow-md border-b border-white/10'
},
h(
'div',
{
className:
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3'
},
h(
'button',
{
type: 'button',
onClick: () => handleNavSelect('home'),
className: 'flex items-center gap-2.5 min-w-0 text-left cursor-pointer shrink-0'
},
h(
'div',
{ className: 'relative h-9 w-9 flex items-center justify-center shrink-0' },
h(Plus, { className: 'h-8 w-8 text-[#1E98B0]', strokeWidth: 3 }),
h(Leaf, {
className:
'h-3.5 w-3.5 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0.5 right-0.5'
})
),
h(
'div',
{ className: 'truncate' },
h(
'div',
{ className: 'text-lg sm:text-xl font-extrabold tracking-tight leading-none' },
h('span', { className: 'text-white' }, 'Biomedical '),
h('span', { className: 'text-[#1E98B0]' }, 'In'),
h('span', { className: 'text-white' }, 'tel')
),
h(
'p',
{ className: 'hidden sm:block text-[10px] text-slate-200 mt-1 truncate' },
'One Platform. Global Knowledge.'
)
)
),
h(
'nav',
{ className: 'hidden md:flex items-stretch h-full text-xs lg:text-sm font-semibold' },
...NAV_ITEMS.map((nav) => {
const isActive = activeNav === nav.id;
return h(
'button',
{
key: nav.id,
type: 'button',
onClick: () => handleNavSelect(nav.id),
className:
'relative px-3 lg:px-4 flex items-center whitespace-nowrap transition-all duration-300 ease-out cursor-pointer ' +
(isActive
? 'bg-[#0B1E45] text-white'
: 'text-white/85 hover:text-white hover:bg-white/10')
},
h('span', null, nav.label),
h('span', {
className:
'absolute bottom-0 left-0 right-0 h-1 bg-[#4FD1E8] transition-all duration-300 ' +
(isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0')
})
);
})
),
h(
'div',
{ className: 'flex items-center gap-2.5 shrink-0' },
h(GlobalClock),
h(
'button',
{
type: 'button',
onClick: handleSearchFocus,
'aria-label': 'Focus search',
className:
'h-9 w-9 rounded-full bg-[#0C234B] hover:bg-[#1E98B0] hover:text-white flex items-center justify-center text-[#1E98B0] transition-colors duration-200 cursor-pointer'
},
h(Search, { className: 'h-4 w-4' })
),
h(
'button',
{
type: 'button',
onClick: () => setMobileMenuOpen(!mobileMenuOpen),
'aria-label': 'Toggle menu',
className:
'md:hidden h-9 w-9 rounded-full bg-[#0C234B] hover:bg-[#0B1E45] flex items-center justify-center text-white transition-colors duration-200'
},
mobileMenuOpen ? h(X, { className: 'h-5 w-5' }) : h(Menu, { className: 'h-5 w-5' })
)
)
),
mobileMenuOpen
? h(
'div',
{
className:
'md:hidden bg-[#0B1E45] border-t border-white/10 px-4 py-3 space-y-1 text-sm font-semibold'
},
...NAV_ITEMS.map((nav) => {
const isActive = activeNav === nav.id;
return h(
'button',
{
key: nav.id,
type: 'button',
onClick: () => handleNavSelect(nav.id),
className:
'block w-full text-left py-2.5 px-3.5 rounded-xl transition-colors duration-200 ' +
(isActive
? 'bg-[#1E98B0] text-white'
: 'text-slate-200 hover:bg-white/10 hover:text-white')
},
nav.label
);
})
)
: null
),
activeNav === 'directory'
? h(DirectoryView, {
directoryItems: directoryItems,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'software'
? h(SoftwareView, {
items: softwareItems,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'learning'
? h(LearningView, {
items: learningItems,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'projects'
? h(ProjectsView, {
items: projectsItems,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'societies'
? h(GlobalSocietiesView, {
societies: societies,
onBackHome: () => handleNavSelect('home')
})
: activeNav === 'policy'
? h(PolicyView, {
onBackHome: () => handleNavSelect('home')
})
: h(HomeView, {
items: homeItems,
onBackHome: () => handleNavSelect('home')
})
);
}