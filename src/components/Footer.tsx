import { ReactNode } from 'react';
import Link from 'next/link';
import logo from '../app/favicon.ico';
import Image from 'next/image';
import { Bounded } from './Bounded';

export function Footer() {
  return (
    <Bounded as="footer" className="bg-black text-gray-400">
      <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
        <div className="flex flex-col items-center md:items-start">
          <Link href="/" className="shrink-0">
            <Image src={logo} alt="logo" className="h-8 w-auto" />
            <span className="sr-only">NitsKB home</span>
          </Link>
          <p className="mt-4 text-center text-sm md:text-left">
            © {new Date().getFullYear()} NitsKB. Todos los derechos reservados.
          </p>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:justify-end">
          <FooterLink href="#">Productos</FooterLink>
          <FooterLink href="#">Acerca de</FooterLink>
          <FooterLink href="#">Soporte</FooterLink>
          <FooterLink href="#">Contacto</FooterLink>
        </nav>
      </div>
    </Bounded>
  );
}

type FooterLinkProps = {
  href: string;
  children: ReactNode;
};

function FooterLink({ href, children }: FooterLinkProps) {
  return (
    <Link
      href={href}
      className="text-sm transition-colors hover:text-white focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
    >
      {children}
    </Link>
  );
}
