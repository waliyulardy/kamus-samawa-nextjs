import { dictionaryStats, posCounts, posFull } from '../lib/dictionary';

type AboutTabProps = {
  active: boolean;
};

export function AboutTab({ active }: AboutTabProps) {
  return (
    <section id="pane-tentang" className="tab-pane pane-pad" hidden={!active}>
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
              <strong>{dictionaryStats.entries.toLocaleString('id-ID')} lema</strong> dari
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
                <b>{dictionaryStats.entries.toLocaleString('id-ID')}</b> lema
              </span>
              <span className="stat">
                <b>{dictionaryStats.sublemmas.toLocaleString('id-ID')}</b> sublema
              </span>
              <span className="stat">
                <b>{dictionaryStats.withExample.toLocaleString('id-ID')}</b> bercontoh
                kalimat
              </span>
              <span className="stat">
                <b>{dictionaryStats.withDialect.toLocaleString('id-ID')}</b> bervarian
                dialek
              </span>
            </div>

            <div className="about-mobile-source">
              <p>
                Sumber data: Kamus Samawa–Indonesia (Kantor Bahasa), diekstrak dari PDF
                hal. 17–169. Sebagian entri hasil ekstraksi otomatis masih mungkin
                mengandung sisa kesalahan baca — gunakan sebagai bahan rujukan awal dan
                validasi.
              </p>
              <p className="about-credit">
                Web &amp; kurasi digital oleh <strong>Ardy</strong> ·{' '}
                <a href="mailto:waliyulardy@gmail.com">waliyulardy@gmail.com</a>
              </p>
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
