'use client';

import headerStyles from './Header.module.css';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ChevronDownIcon } from '@/components/ui/ChevronDownIcon';
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp';
import { HeaderBrandLinks } from '@/components/layout/HeaderBrandLinks';
import { ButtonLink } from '@/components/ui/Button';
import { site } from '@/lib/site';

type Variant = 'desktop' | 'mobile';

type NavLink = { type: 'link'; label: string; href: string; detail?: string; mobileOnly?: boolean };
type NavGroup = { type: 'group'; id: string; label: string; children: readonly NavLink[] };
type NavDropdown = { type: 'dropdown'; id: string; label: string; children: readonly (NavLink | NavGroup)[] };
type NavItem = NavLink | NavDropdown;

const navigation: readonly NavItem[] = [
  { type: 'link', label: 'Inicio', href: '/' },
  {
    type: 'dropdown', id: 'services', label: 'Servicios', children: [
      { type: 'link', label: 'Coaching personal', href: '/coaching-personal-online/', detail: 'Decisiones y cambios personales' },
      { type: 'group', id: 'professional', label: 'Coaching profesional', children: [
        { type: 'link', label: 'Coaching profesional', href: '/coaching-profesional/', detail: 'Cambio, bloqueo y decisiones' },
        { type: 'link', label: 'Cambio profesional', href: '/cambio-profesional/', detail: 'Cuando algo ha cambiado en tu trabajo' },
        { type: 'link', label: 'Liderazgo para nuevos managers', href: '/liderazgo-nuevos-managers/', detail: 'Empiezas a liderar' },
        { type: 'link', label: 'Coaching ejecutivo', href: '/coaching-ejecutivo/', detail: 'Decisiones con responsabilidad' },
      ] },
    ],
  },
  { type: 'link', label: 'Sobre mí', href: '/sobre-mi/' },

  { type: 'link', label: 'Preguntas frecuentes', href: '/preguntas-frecuentes/', mobileOnly: true },
  { type: 'link', label: 'Contacto', href: '/contacto/' },
];

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';
const isRouteActive = (pathname: string, href: string) => {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  return current === target || (target !== '/' && current.startsWith(`${target}/`));
};
const isNavigationItemActive = (item: NavItem, pathname: string) => item.type === 'dropdown'
  ? item.children.some(child => child.type === 'link' ? isRouteActive(pathname, child.href) : child.children.some(link => isRouteActive(pathname, link.href)))
  : isRouteActive(pathname, item.href);

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!dropdownRefs.current[openDropdown]?.contains(event.target as Node)) setOpenDropdown(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        triggerRefs.current[openDropdown]?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openDropdown]);

  useEffect(() => {
    const onPopState = () => {
      setOpenDropdown(null);
      setMobileOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!mobileOpen || openDropdown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, openDropdown]);

  const closeNavigation = () => {
    setOpenDropdown(null);
    setMobileOpen(false);
  };

  const renderNavigation = (variant: Variant) => navigation
    .filter(item => variant === 'mobile' || item.type === 'dropdown' || !item.mobileOnly)
    .map(item => {
      if (item.type === 'link') {
        const exact = normalizePath(pathname) === normalizePath(item.href);
        return <Link
          key={`${variant}-${item.href}`}
          href={item.href}
          className={variant === 'desktop' ? `nav-link ${headerStyles['nav-link']}` : `mobile-nav-link ${headerStyles['mobile-nav-link']}`}
          aria-current={exact ? 'page' : undefined}
          data-active={isRouteActive(pathname, item.href)}
          onClick={closeNavigation}
        >{item.label}</Link>;
      }

      const key = `${variant}-${item.id}`;
      const isOpen = openDropdown === key;
      const isActive = isNavigationItemActive(item, pathname);
      const selectedChild = item.children.flatMap(child => child.type === 'link' ? [child] : child.children).find(child => isRouteActive(pathname, child.href));
      return <div
        key={key}
        ref={node => { dropdownRefs.current[key] = node; }}
        className={variant === 'desktop' ? `nav-dropdown ${headerStyles['nav-dropdown']}` : `mobile-services ${headerStyles['mobile-services']}`}
        data-nav-dropdown={key}
      >
        <button
          ref={node => { triggerRefs.current[key] = node; }}
          type="button"
          className={variant === 'desktop' ? `nav-link nav-dropdown-trigger ${headerStyles['nav-link']} ${headerStyles['nav-dropdown-trigger']}` : `mobile-nav-link mobile-services-trigger ${headerStyles['mobile-nav-link']} ${headerStyles['mobile-services-trigger']}`}
          aria-expanded={isOpen}
          aria-controls={`nav-${key}`}
          data-active={isActive}
          onClick={() => setOpenDropdown(current => current === key ? null : key)}
        >
          <span>{selectedChild?.label ?? item.label}</span>
          <ChevronDownIcon />
        </button>
        <div
          id={`nav-${key}`}
          className={variant === 'desktop' ? `nav-dropdown-panel ${headerStyles['nav-dropdown-panel']}` : `mobile-service-choices ${headerStyles['mobile-service-choices']}`}
          hidden={!isOpen}
        >
          {item.children.map(child => {
            if (child.type === 'group') {
              const groupKey = `${key}-${child.id}`;
              const groupOpen = openDropdown === groupKey;
              return <div key={groupKey} className={headerStyles['nav-submenu']}><button type="button" className={variant === 'desktop' ? headerStyles['nav-submenu-trigger'] : `${headerStyles['mobile-nav-link']} ${headerStyles['mobile-services-trigger']}`} aria-expanded={groupOpen} aria-controls={`nav-${groupKey}`} onClick={() => setOpenDropdown(current => current === groupKey ? key : groupKey)}><span>{child.label}</span><ChevronDownIcon /></button><div id={`nav-${groupKey}`} className={variant === 'desktop' ? headerStyles['nav-submenu-panel'] : headerStyles['mobile-service-choices']} hidden={!groupOpen}>{child.children.map(link => <Link key={link.href} href={link.href} className={variant === 'desktop' ? headerStyles['nav-dropdown-link'] : `${headerStyles['mobile-nav-link']} ${headerStyles['mobile-service-link']}`} aria-current={normalizePath(pathname) === normalizePath(link.href) ? 'page' : undefined} data-active={isRouteActive(pathname, link.href)} onClick={closeNavigation}><span>{link.label}</span>{link.detail && <small>{link.detail}</small>}</Link>)}</div></div>;
            }
            const exact = normalizePath(pathname) === normalizePath(child.href);
            return <Link
              key={child.href}
              href={child.href}
              className={variant === 'desktop' ? `nav-dropdown-link ${headerStyles['nav-dropdown-link']}` : `mobile-nav-link mobile-service-link ${headerStyles['mobile-nav-link']} ${headerStyles['mobile-service-link']}`}
              aria-current={exact ? 'page' : undefined}
              data-active={isRouteActive(pathname, child.href)}
              onClick={closeNavigation}
            >
              <span>{child.label}</span>
              {child.detail && <small>{child.detail}</small>}
            </Link>;
          })}
        </div>
      </div>;
    });

  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${headerStyles['site-header']}`}>
    <div className={headerStyles.infoBar}><div className={`container-site ${headerStyles.infoInner}`}><span><span className={headerStyles.infoDot} aria-hidden="true" />Un espacio para parar, pensar y avanzar</span><span>Sesiones online <span aria-hidden="true">·</span> 60 minutos</span></div></div>
    <div className={`container-site header-inner ${headerStyles['header-inner']}`}>
      <Link href="/" className={`brand ${headerStyles['brand']}`} aria-label="Diana Loscos, ir al inicio" onClick={closeNavigation}>
        <Image className={`brand-mark ${headerStyles['brand-mark']}`} src="/logo_diana_loscos.webp" alt="" unoptimized width={116} height={75} />
      </Link>
      <nav className={`desktop-nav ${headerStyles['desktop-nav']}`} aria-label="Navegación principal">{renderNavigation('desktop')}</nav>
      <ButtonLink href={site.bookingUrl} external event="cta_booking_click" label="header" className={headerStyles.desktopBooking}>Reservar sesión</ButtonLink>
      <HeaderBrandLinks />
      <button
        ref={mobileToggleRef}
        type="button"
        className={`menu-toggle ${headerStyles['menu-toggle']}`}
        aria-expanded={mobileOpen}
        aria-controls="mobile-navigation"
        aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => { setMobileOpen(value => !value); setOpenDropdown(null); }}
      ><span /><span /></button>
    </div>
    <nav id="mobile-navigation" className={`mobile-nav ${mobileOpen ? 'is-open' : ''} ${headerStyles['mobile-nav']}`} aria-label="Navegación móvil" inert={!mobileOpen}>
      <div className={`container-site mobile-nav-inner ${headerStyles['mobile-nav-inner']}`}>
        {renderNavigation('mobile')}
        <ButtonLink href={site.bookingUrl} external event="cta_booking_click" label="header" className={headerStyles.mobileBooking}>Reservar sesión</ButtonLink>
      </div>
    </nav>
    <FloatingWhatsApp />
  </header>;
}
