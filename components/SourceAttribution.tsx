import { AUTHOR_SITE_URL, SOURCE_PDF_URL } from '../lib/dictionary-core';

type SourceAttributionProps = {
  textClassName?: string;
  creditClassName: string;
};

/**
 * Shared corpus citation and author credit block used in the desktop sticky footer
 * and the mobile "Tentang" panel.
 */
export function SourceAttribution({ textClassName, creditClassName }: SourceAttributionProps) {
  return (
    <>
      <p className={textClassName}>
        Sumber data:{' '}
        <a
          href={SOURCE_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-tip="Buka PDF Kamus Samawa–Indonesia (Kemendikdasmen)"
          data-tip-pos="top"
          data-tip-align="start"
          title="Buka PDF Kamus Samawa–Indonesia (Kemendikdasmen)"
        >
          Kamus Samawa–Indonesia (Kantor Bahasa)
        </a>
        , diekstrak dari PDF hal. 17–169. Sebagian entri hasil ekstraksi otomatis masih
        mungkin mengandung sisa kesalahan baca — gunakan sebagai bahan rujukan awal dan
        validasi.
      </p>
      <p className={creditClassName}>
        Web &amp; kurasi digital oleh{' '}
        <a
          href={AUTHOR_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-tip="Kunjungi waliyulardy.id"
          data-tip-pos="top"
          data-tip-align="end"
          title="Kunjungi waliyulardy.id"
        >
          <strong>Ardy</strong>
        </a>{' '}
      </p>
    </>
  );
}
