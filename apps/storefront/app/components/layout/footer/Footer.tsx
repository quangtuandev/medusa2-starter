import { LogoStoreName } from '@app/components/LogoStoreName/LogoStoreName';
import { Container } from '@app/components/common/container/Container';
import { useSiteDetails } from '@app/hooks/useSiteDetails';
import { useI18n } from '@app/hooks/useI18n';
import { Link } from 'react-router';
import { SocialIcons } from './SocialIcons';

export const Footer = () => {
  const { footerNavigationItems, settings } = useSiteDetails() as any;
  const { t } = useI18n();

  return (
    <footer className="bg-black text-white font-alexandria">
      <Container className="!px-5 pt-12 sm:!px-6 md:!px-8 lg:pt-16 xl:!px-[86px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* Brand + legal entity */}
          <div className="flex flex-col gap-6">
            <LogoStoreName theme="dark" className="self-start !justify-start" />
            <address className="not-italic text-[13px] leading-[1.7] text-white/60 flex flex-col gap-1.5">
              <strong className="mb-1 text-sm font-semibold tracking-wide text-white/90">
                {t('footer.companyInfo.name')}
              </strong>
              <span>
                {t('footer.companyInfo.addressLabel')}: {t('footer.companyInfo.address')}
              </span>
              <span>{t('footer.companyInfo.businessRegistration')}</span>
              <span>{t('footer.companyInfo.legalRepresentativeLabel')}: Đỗ Vũ Thùy Dương</span>
              <span>
                {t('footer.companyInfo.emailLabel')}:{' '}
                <a
                  href="mailto:hello.kira@aryak.vn"
                  className="text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  hello.kira@aryak.vn
                </a>
              </span>
            </address>
          </div>

          {/* Navigation (static + CMS pages) */}
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {footerNavigationItems?.map((item: any) => (
                <li key={item.id}>
                  {/* t() returns the key itself if no translation found, so CMS page titles work as-is */}
                  <Link
                    to={item.url}
                    target={item.new_tab ? '_blank' : undefined}
                    className="text-sm leading-snug text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {t(item.label, item.label) as string}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom bar — centered so it isn't covered by the floating chat/cart buttons in the corners */}
        <div className="mt-12 flex flex-col items-center gap-3 border-t border-white/10 pb-8 pt-6 lg:mt-16">
          <SocialIcons siteSettings={settings} />
          <span className="text-xs tracking-wide text-white/50">© {new Date().getFullYear()} KIRA</span>
        </div>
      </Container>
    </footer>
  );
};
