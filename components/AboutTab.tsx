import { type DictionaryStats, type PosCount, posFull } from '../lib/dictionary-core';
import { SourceAttribution } from './SourceAttribution';

type AboutTabProps = {
  active: boolean;
  stats: DictionaryStats;
  posCounts: PosCount[];
};

export function AboutTab({ active, stats, posCounts }: AboutTabProps) {
  return (
    <section id="pane-tentang" role="tabpanel" className="tab-pane pane-pad" hidden={!active}>
      <div className="wrap">
        <div className="pane-head">
          <h2>Tentang kamus ini</h2>
          <p>
            Latar belakang data, konvensi penulisan entri, dan daftar singkatan kelas kata
            yang digunakan di seluruh leksikon Kamus Samawa–Indonesia.
          </p>
        </div>

        <div className="about-tab-grid">
          <div className="about-panel">
            <h3>Korpus &amp; cakupan data</h3>
            <p>
              Data kamus ini berasal dari ekstraksi <em>Kamus Samawa–Indonesia</em>{' '}
              terbitan Kantor Bahasa —{' '}
              <strong>{stats.entries.toLocaleString('id-ID')} lema</strong> dari
              huruf A sampai Y, masing-masing dilengkapi suku kata, kelas kata, definisi,
              contoh pemakaian dalam bahasa Samawa beserta terjemahannya, dan kata turunan
              (sublema) bila ada.
            </p>
            <p>
              Tanda <strong>--</strong> di dalam contoh kalimat adalah penanda posisi kata
              yang sedang dibahas, persis seperti di kamus cetaknya. Varian dialek ditulis
              apa adanya mengikuti sumber, misalnya bentuk lain suatu kata di dialek
              tertentu.
            </p>

            <div className="about-stats">
              <span className="stat">
                <b>{stats.entries.toLocaleString('id-ID')}</b> lema
              </span>
              <span className="stat">
                <b>{stats.sublemmas.toLocaleString('id-ID')}</b> sublema
              </span>
              <span className="stat">
                <b>{stats.withExample.toLocaleString('id-ID')}</b> bercontoh
                kalimat
              </span>
              <span className="stat">
                <b>{stats.withDialect.toLocaleString('id-ID')}</b> bervarian
                dialek
              </span>
            </div>

            <div className="about-mobile-source">
              <SourceAttribution creditClassName="about-credit" />
            </div>
          </div>

          <div className="about-panel">
            <h3>Kelas kata</h3>
            <div className="legend">
              {posCounts.map(({ pos, count }) => (
                <div key={pos}>
                  <code>{pos}</code>
                  <span>
                    {posFull(pos)} — {count.toLocaleString('id-ID')} kata
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
